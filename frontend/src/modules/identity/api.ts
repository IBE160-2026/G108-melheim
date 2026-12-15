import { apiFetch } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type RegisterIn = components["schemas"]["RegisterIn"];
export type LoginIn = components["schemas"]["LoginIn"];
export type Me = components["schemas"]["Me"];

const json = { "Content-Type": "application/json" };

/** POST /api/auth/register (FR-1): creates the account and logs in. */
export function registerAccount(body: RegisterIn): Promise<Me> {
  return apiFetch<Me>("/auth/register", {
    method: "POST",
    headers: json,
    body: JSON.stringify(body),
  });
}

/** POST /api/auth/login (FR-2). A 401 here is a wrong username or password. */
export function logIn(body: LoginIn): Promise<Me> {
  return apiFetch<Me>("/auth/login", { method: "POST", headers: json, body: JSON.stringify(body) });
}

/** POST /api/auth/logout (FR-2): ends the session on this browser. */
export function logOut(): Promise<void> {
  return apiFetch<void>("/auth/logout", { method: "POST" });
}

/**
 * GET /api/me. On a logged-in page a 401 sends the student to log in; the
 * log-in and sign-up pages pass `redirectOn401: false` to only ask.
 */
export function getMe(options: { redirectOn401?: boolean } = {}): Promise<Me> {
  return apiFetch<Me>("/me", options);
}
