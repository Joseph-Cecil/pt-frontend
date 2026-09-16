/**
 * Single source of truth for HTTP behaviour.
 *
 * The app grew three clients — an axios instance (`api/apiClient`), a thin
 * fetch wrapper (`api/apiFetch`), and a typed fetch client (`lib/apiClient`) —
 * each with its own base URL, credential handling, and error shape. The result
 * was that the same failure behaved differently depending on which module the
 * calling screen happened to import.
 *
 * All three now resolve their base URL, credentials, and error messages here,
 * so behaviour is uniform even where the call signatures still differ.
 *
 * Which one to use in new code:
 *   - `api/apiFetch`   — default. Returns a Response; you decide what a failure
 *                        means, which is what react-query wants.
 *   - `api/apiClient`  — axios, for the auth flows that rely on its interceptor.
 *   - `lib/apiClient`  — typed helpers with automatic error toasts. Prefer
 *                        apiFetch for anything new; the toasts fight
 *                        react-query's own error handling.
 */

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string) || "http://localhost:4000";

/** Session cookies must be sent on every call; auth is cookie-based. */
export const CREDENTIALS: RequestCredentials = "include";

/** Only a real JWT (three dotted segments) is sent as Bearer. Cookie sessions use a sentinel. */
export const isJwtToken = (token: string | null | undefined): boolean =>
  typeof token === "string" && token.split(".").length === 3;

export const buildUrl = (endpoint: string, params?: Record<string, unknown>): string => {
  const url = new URL(endpoint.startsWith("/") ? endpoint : `/${endpoint}`, API_BASE_URL);

  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        url.searchParams.append(key, String(value));
      }
    });
  }

  return url.toString();
};

/**
 * Pull the server's message out of a failed response.
 *
 * The API returns `{ message }` on every error path, including the 404 and
 * terminal handlers. Falling back to statusText keeps this useful when a
 * response is not JSON at all.
 */
export const extractErrorMessage = async (
  response: Response,
  fallback = "Something went wrong"
): Promise<{ message: string; data: unknown }> => {
  try {
    const data = await response.clone().json();
    return {
      message: data?.message || data?.error || response.statusText || fallback,
      data,
    };
  } catch {
    return { message: response.statusText || fallback, data: null };
  }
};

/** Consistent wording for the status codes every screen can hit. */
export const messageForStatus = (status: number, serverMessage?: string): string => {
  if (status === 401) return "Session expired. Please log in again.";
  if (status === 403) return "Access denied";
  if (status === 404) return serverMessage || "Resource not found";
  if (status === 429) return "Too many attempts. Please wait a moment and try again.";
  if (status >= 500) return "Server error. Please try again later.";
  return serverMessage || "Request failed";
};
