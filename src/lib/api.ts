export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "https://healthcare-server-a825.onrender.com";
const ACCESS = "hc_access_token";
const REFRESH = "hc_refresh_token";
const USER = "hc_user";

export function getAccessToken() { return typeof window === "undefined" ? null : localStorage.getItem(ACCESS); }
export function getStoredUser() {
  if (typeof window === "undefined") return null;
  try { const raw = localStorage.getItem(USER); return raw ? JSON.parse(raw) : null; } catch { return null; }
}
export function storeSession(accessToken: string, refreshToken: string, user: unknown) {
  localStorage.setItem(ACCESS, accessToken);
  localStorage.setItem(REFRESH, refreshToken);
  localStorage.setItem(USER, JSON.stringify(user));
}
export function clearSession() { [ACCESS, REFRESH, USER].forEach((k) => localStorage.removeItem(k)); }

export class ApiError extends Error { status: number; constructor(status: number, message: string) { super(message); this.status = status; } }

export const WAKING_UP = "Server is waking up — please try again in a few seconds.";

/** fetch that turns network failure (cold start / offline) into a friendly error. */
async function fetchOrFriendly(url: string, init?: RequestInit): Promise<Response> {
  try {
    return await fetch(url, init);
  } catch {
    throw new ApiError(0, WAKING_UP);
  }
}

async function parse(res: Response) {
  const body = await res.json().catch(() => ({}));
  if (!res.ok) {
    // 502/503/504 = Render free tier still waking up, not a real app error.
    if (res.status >= 502 && res.status <= 504) throw new ApiError(res.status, WAKING_UP);
    throw new ApiError(res.status, body?.message ?? body?.error ?? `Request failed (${res.status})`);
  }
  return body?.data ?? body;
}

async function refreshAccessToken(): Promise<boolean> {
  const refreshToken = localStorage.getItem(REFRESH);
  if (!refreshToken) return false;
  const res = await fetch(`${API_URL}/api/auth/refresh`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken }),
  }).catch(() => null);
  if (!res?.ok) return false;
  const data = await parse(res).catch(() => null);
  if (!data?.accessToken) return false;
  localStorage.setItem(ACCESS, data.accessToken);
  if (data.refreshToken) localStorage.setItem(REFRESH, data.refreshToken);
  return true;
}

export async function api<T = any>(path: string, options: RequestInit = {}, retry = true): Promise<T> {
  const token = getAccessToken();
  const res = await fetchOrFriendly(`${API_URL}${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(options.headers ?? {}) },
  });
  if (res.status === 401 && retry && (await refreshAccessToken())) return api(path, options, false);
  return parse(res);
}

export async function login(email: string, password: string) {
  const signIn = await fetchOrFriendly(`${API_URL}/api/auth/sign-in/email`, {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!signIn.ok) {
    const body = await signIn.json().catch(() => ({}));
    throw new ApiError(signIn.status, body?.message ?? "Invalid email or password");
  }
  const tokenRes = await fetchOrFriendly(`${API_URL}/api/auth/token`, { method: "POST", credentials: "include" });
  const data = await parse(tokenRes);
  storeSession(data.accessToken, data.refreshToken, data.user);
  return data.user;
}

export async function register(name: string, email: string, password: string) {
  const res = await fetchOrFriendly(`${API_URL}/api/auth/sign-up/email`, {
    method: "POST", credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password }),
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body?.message ?? "Registration failed");
  }
  return login(email, password);
}
