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

export function saveSession(token: string, user: unknown) {
  localStorage.setItem("token", token);
  localStorage.setItem("user", JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = authToken();
  const headers = new Headers(options.headers || {});
  if (!headers.has("Accept")) headers.set("Accept", "application/json");
  if (options.body && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  if (token && !headers.has("Authorization")) headers.set("Authorization", `Bearer ${token}`);

  let response: Response;
  try {
    response = await fetch(`${apiBase()}${path.startsWith("/") ? path : `/${path}`}`, {
      ...options,
      headers,
    });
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
    throw new Error(data?.message || detail || "Request failed.");
  }
  return data as T;
}
