import type { components } from "@/lib/api/schema";
import { errorTexts, type ErrorCode } from "@/lib/errors";

type ErrorDetail = components["schemas"]["ErrorDetail"];

const SERVER_ERROR: ErrorDetail = { code: "server_error", field: null, params: null };

/** An error answer from the backend, carrying its code (never prose). */
export class ApiError extends Error {
  readonly status: number;
  readonly code: ErrorCode;
  readonly field: string | null;
  readonly params: Record<string, number> | null;

  constructor(status: number, detail: ErrorDetail) {
    super(detail.code);
    this.name = "ApiError";
    this.status = status;
    this.code = detail.code;
    this.field = detail.field ?? null;
    this.params = detail.params ?? null;
  }
}

function isKnownCode(code: unknown): code is ErrorCode {
  return typeof code === "string" && Object.hasOwn(errorTexts, code);
}

function isErrorDetail(value: unknown): value is ErrorDetail {
  if (typeof value !== "object" || value === null) return false;
  return isKnownCode((value as Record<string, unknown>).code);
}

/**
 * Turn an error response body into an ApiError. A body that does not follow
 * the contract (for example a proxy error page) or an unknown code becomes
 * `server_error`.
 */
export function parseErrorBody(status: number, body: unknown): ApiError {
  const detail =
    typeof body === "object" && body !== null ? (body as { error?: unknown }).error : undefined;
  return new ApiError(status, isErrorDetail(detail) ? detail : SERVER_ERROR);
}

/**
 * True when the request never reached the server (status 0). Pages use this
 * to show the lost-connection text from EXPERIENCE.md instead of the crash text.
 */
export function isNetworkError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 0;
}

/** Where any 401 sends the student (AD-11, UX-DR53). */
export const SESSION_ENDED_URL = "/logg-inn?utlopt=1";

/** The one request whose 401 is a wrong password, shown on the log-in page. */
function isLogInRequest(path: string, method: string | undefined): boolean {
  return path === "/auth/login" && (method ?? "GET").toUpperCase() === "POST";
}

export type ApiFetchInit = RequestInit & {
  /**
   * Send the browser to the log-in page on a 401 (default true). The log-in
   * and sign-up pages turn it off for their "already logged in?" check, so a
   * visitor who never logged in is not told the session ended.
   */
  redirectOn401?: boolean;
};

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

/**
 * Call the backend through the same origin (`/api/...`). Returns the parsed
 * JSON body (undefined for an empty body), or throws ApiError for any 4xx/5xx
 * answer, an unreadable body, or a network failure (status 0, see
 * `isNetworkError`). An abort through `init.signal` is rethrown unchanged.
 *
 * A 401 (session missing or ended) sends the browser to `SESSION_ENDED_URL`;
 * the backend has already cleared the cookie. Not for `POST /auth/login`,
 * whose 401 means a wrong username or password, or with `redirectOn401: false`.
 */
export async function apiFetch<T>(path: string, options: ApiFetchInit = {}): Promise<T> {
  const { redirectOn401 = true, ...init } = options;
  const headers = new Headers(init.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  let response: Response;
  try {
    response = await fetch(`/api${path}`, { ...init, headers, credentials: "same-origin" });
  } catch (error) {
    if (isAbortError(error)) throw error;
    throw new ApiError(0, SERVER_ERROR);
  }

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    if (response.status === 401 && redirectOn401 && !isLogInRequest(path, init.method)) {
      // A full page load on purpose: it drops every student data kept in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign(SESSION_ENDED_URL);
    }
    throw parseErrorBody(response.status, body);
  }

  const text = await response.text();
  if (text.trim() === "") {
    return undefined as T;
  }
  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError(response.status, SERVER_ERROR);
  }
}
