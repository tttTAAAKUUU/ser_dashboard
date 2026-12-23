const PUBLIC_API = "https://ser-mvp-api.onrender.com";

export function apiBase(): string {
  const configured = (process.env.NEXT_PUBLIC_API_URL || "").trim().replace(/\/$/, "");
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const onDevMachine = host === "localhost" || host === "127.0.0.1";
  if (onDevMachine) return configured || "http://127.0.0.1:8000";
  if (configured && !/\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(configured)) return configured;
  return PUBLIC_API;
}

export function authToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("token");
}

export function saveSession(token: string, user: unknown, refreshToken?: string) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
  if (refreshToken) localStorage.setItem("refresh_token", refreshToken);
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user");
}

async function refreshSession(): Promise<string | null> {
  const refresh = localStorage.getItem("refresh_token");
  if (!refresh) return null;
  try {
    const response = await fetch(`${apiBase()}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ refresh_token: refresh }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.access_token) return null;
    saveSession(data.access_token, data.user, data.refresh_token);
    return data.access_token;
  } catch {
    return null;
  }
}

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const token = authToken();
  if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);

  const url = `${apiBase()}${path.startsWith("/") ? path : `/${path}`}`;
  let response: Response;
  try {
    response = await fetch(url, { ...options, headers });
    if (response.status === 401) {
      const next = await refreshSession();
      if (next) {
        headers.set("Authorization", `Bearer ${next}`);
        response = await fetch(url, { ...options, headers });
      }
    }
  } catch {
    throw new Error("Could not reach the SER API. Wait a moment and try again.");
  }

  const raw = await response.text();
  let data: any = null;
  try {
    data = raw ? JSON.parse(raw) : null;
  } catch {
    throw new Error("The API did not return JSON. Wait a moment and try again.");
  }

  if (!response.ok) {
    const detail = Array.isArray(data?.detail)
      ? data.detail.map((item: { msg?: string }) => item?.msg).filter(Boolean).join(" ")
      : typeof data?.detail === "string"
        ? data.detail
        : "";
    const message = data?.message || detail || "Request failed.";
    throw new Error(message === "Invalid or expired token" ? "Your session expired. Sign in again." : message);
  }
  return data as T;
}
