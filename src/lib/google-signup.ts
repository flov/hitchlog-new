const KEY = "hitchlog.googleSignup";

export type GoogleSignupDraft = {
  signup_token: string;
  suggested_username: string;
  email: string;
  name: string | null;
};

const listeners = new Set<() => void>();
let snapshotRaw: string | null | undefined;
let snapshot: GoogleSignupDraft | null = null;

function parse(raw: string | null): GoogleSignupDraft | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as GoogleSignupDraft;
    if (!data.signup_token || !data.email) return null;
    return data;
  } catch {
    return null;
  }
}

function publish(raw: string | null, draft: GoogleSignupDraft | null) {
  snapshotRaw = raw;
  snapshot = draft;
  listeners.forEach((listener) => listener());
}

export function saveGoogleSignup(draft: GoogleSignupDraft) {
  const raw = JSON.stringify(draft);
  sessionStorage.setItem(KEY, raw);
  publish(raw, draft);
}

export function clearGoogleSignup() {
  sessionStorage.removeItem(KEY);
  publish(null, null);
}

export function subscribeGoogleSignup(onChange: () => void) {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** Cached so useSyncExternalStore does not loop. */
export function getGoogleSignupSnapshot(): GoogleSignupDraft | null {
  const raw = sessionStorage.getItem(KEY);
  if (raw === snapshotRaw) return snapshot;
  snapshotRaw = raw;
  snapshot = parse(raw);
  return snapshot;
}

export function getServerGoogleSignup(): GoogleSignupDraft | null {
  return null;
}
