import { apiFetch } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type RegisterIn = components["schemas"]["RegisterIn"];
export type Me = components["schemas"]["Me"];

/** POST /api/auth/register (FR-1). Throws ApiError with the backend's code. */
export function registerAccount(body: RegisterIn): Promise<Me> {
  return apiFetch<Me>("/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
