import type { components } from "@/lib/api/schema";
import type { ErrorCode } from "@/lib/errors";

type ErrorDetail = components["schemas"]["ErrorDetail"];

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

function isErrorDetail(value: unknown): value is ErrorDetail {
  if (typeof value !== "object" || value === null) return false;
  const detail = value as Record<string, unknown>;
  return typeof detail.code === "string";
}

/**
 * Turn an error response body into an ApiError. A body that does not follow
 * the contract (for example a proxy error page) becomes `server_error`.
 */
export function parseErrorBody(status: number, body: unknown): ApiError {
  const detail =
    typeof body === "object" && body !== null ? (body as { error?: unknown }).error : undefined;
  if (isErrorDetail(detail)) {
    return new ApiError(status, detail);
  }
  return new ApiError(status, { code: "server_error", field: null, params: null });
}

/**
 * Call the backend through the same origin (`/api/...`). Returns the parsed
 * JSON body, or throws ApiError for any 4xx/5xx answer. A network failure
 * throws ApiError with status 0, so a page can show the lost-connection text.
 */
export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`/api${path}`, {
      ...init,
      credentials: "same-origin",
      headers: { Accept: "application/json", ...init.headers },
    });
  } catch {
    throw new ApiError(0, { code: "server_error", field: null, params: null });
  }

  if (!response.ok) {
    const body: unknown = await response.json().catch(() => null);
    throw parseErrorBody(response.status, body);
  }
  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}
