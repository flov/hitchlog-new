import { API_URL } from "@/lib/config";

type Query = Record<string, string | number | boolean | null | undefined | object>;

export type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  query?: Query;
  /** JSON-serialised unless it is FormData. */
  body?: unknown;
  /** Passed to fetch, e.g. `{ revalidate: 3600 }`. */
  next?: { revalidate?: number | false; tags?: string[] };
};

/** An error response from the Rails API, normalised to messages and field errors. */
export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly messages: string[],
    readonly fieldErrors: Record<string, string[]> = {},
  ) {
    super(messages[0] ?? `Request failed (${status})`);
    this.name = "ApiError";
  }
}

/**
 * Rails returns errors as `{error: "..."}`, `{errors: "..."}`,
 * `{field: ["msg"]}` (model validation) or a bare array of messages.
 */
export function parseApiError(status: number, body: unknown): ApiError {
  if (Array.isArray(body)) {
    return new ApiError(status, body.map(String));
  }
  if (body && typeof body === "object") {
    const record = body as Record<string, unknown>;
    for (const key of ["error", "errors", "message"]) {
      const value = record[key];
      if (typeof value === "string") return new ApiError(status, [value]);
      if (Array.isArray(value)) return new ApiError(status, value.map(String));
    }
    const fieldErrors: Record<string, string[]> = {};
    for (const [field, value] of Object.entries(record)) {
      if (Array.isArray(value)) fieldErrors[field] = value.map(String);
      else if (typeof value === "string") fieldErrors[field] = [value];
    }
    const messages = Object.entries(fieldErrors).flatMap(([field, errors]) =>
      errors.map((error) => `${humanizeField(field)} ${error}`),
    );
    if (messages.length) return new ApiError(status, messages, fieldErrors);
  }
  return new ApiError(status, [defaultMessage(status)]);
}

function humanizeField(field: string) {
  const words = field.replace(/_/g, " ");
  return words.charAt(0).toUpperCase() + words.slice(1);
}

function defaultMessage(status: number) {
  if (status === 401) return "Please log in to continue.";
  if (status === 403) return "You are not allowed to do that.";
  if (status === 404) return "Not found.";
  if (status === 429) return "Too many requests. Please try again in a minute.";
  return "Something went wrong. Please try again.";
}

/** Builds a query string. Objects (the Ransack `q`) are sent as JSON. */
export function buildQuery(query: Query = {}): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === "" || value === false) continue;
    params.set(key, typeof value === "object" ? JSON.stringify(value) : String(value));
  }
  const string = params.toString();
  return string ? `?${string}` : "";
}

export type ApiResponse<T> = { data: T; headers: Headers };

export type Api = {
  request<T>(path: string, options?: RequestOptions): Promise<ApiResponse<T>>;
  get<T>(path: string, query?: Query, options?: Omit<RequestOptions, "query" | "method">): Promise<T>;
  post<T>(path: string, body?: unknown): Promise<T>;
  put<T>(path: string, body?: unknown): Promise<T>;
  patch<T>(path: string, body?: unknown): Promise<T>;
  delete<T = void>(path: string): Promise<T>;
};

export function createApi(token?: string | null): Api {
  async function request<T>(path: string, options: RequestOptions = {}): Promise<ApiResponse<T>> {
    const { method = "GET", query, body, next } = options;
    const headers: Record<string, string> = { Accept: "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    let payload: BodyInit | undefined;
    if (body instanceof FormData) {
      payload = body;
    } else if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      payload = JSON.stringify(body);
    }

    let response: Response;
    try {
      response = await fetch(`${API_URL}${path}${buildQuery(query)}`, {
        method,
        headers,
        body: payload,
        ...(next ? { next } : {}),
      });
    } catch (cause) {
      // Next aborts fetches of renders it cuts off; that is not an API failure.
      if (cause instanceof Error && cause.name === "AbortError") throw cause;
      throw new ApiError(0, ["Could not reach the Hitchlog API. Please try again."]);
    }

    const text = await response.text();
    let data: unknown = undefined;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = text;
      }
    }
    if (!response.ok) throw parseApiError(response.status, data);
    return { data: data as T, headers: response.headers };
  }

  return {
    request,
    get: async (path, query, options) => (await request(path, { ...options, query })).data,
    post: async (path, body) => (await request(path, { method: "POST", body })).data,
    put: async (path, body) => (await request(path, { method: "PUT", body })).data,
    patch: async (path, body) => (await request(path, { method: "PATCH", body })).data,
    delete: async (path) => (await request(path, { method: "DELETE" })).data,
  } as Api;
}
