import { apiFetch } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type CreateSetIn = components["schemas"]["CreateSetIn"];
export type Lang = CreateSetIn["lang"];

/** GET /api/mode: whether notes would be sent to an AI service (FR-8). */
export function getMode(): Promise<components["schemas"]["Mode"]> {
  return apiFetch("/mode");
}

/**
 * POST /api/study-sets (FR-6, FR-15): checks the notes and answers `202 {id}` while the
 * set is made in the background. The same `Idempotency-Key` returns the same id (AD-5).
 */
export function createStudySet(
  body: CreateSetIn,
  idempotencyKey: string,
): Promise<components["schemas"]["SetCreated"]> {
  return apiFetch("/study-sets", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(body),
  });
}
