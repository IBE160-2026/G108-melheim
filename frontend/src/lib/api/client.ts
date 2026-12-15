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

function isAbortError(error: unknown): boolean {
  return error instanceof Error && error.name === "AbortError";
}

/**
 * Call the backend through the same origin (`/api/...`). Returns the parsed
 * JSON body (undefined for an empty body), or throws ApiError for any 4xx/5xx
 * answer, an unreadable body, or a network failure (status 0, see
 * `isNetworkError`). An abort through `init.signal` is rethrown unchanged.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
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
