import type { Api } from "@/lib/api/http";
import type { Tag } from "@/lib/types";

export const listTags = (api: Api, q?: string, limit?: number) => api.get<Tag[]>("/tags", { q, limit });
