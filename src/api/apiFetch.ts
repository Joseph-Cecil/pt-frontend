import { API_BASE_URL, CREDENTIALS } from "@/lib/http";

/**
 * Thin fetch wrapper. Returns the raw Response so the caller decides what a
 * failure means — which is what react-query wants.
 *
 * Base URL and credentials come from lib/http, shared with the other clients.
 */
export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const isFormData = init.body instanceof FormData;
  const headers = new Headers(init.headers);
  if (!isFormData && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  return fetch(`${API_BASE_URL}${path}`, { ...init, credentials: CREDENTIALS, headers });
}
