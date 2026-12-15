import { apiFetch } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type CreateSetIn = components["schemas"]["CreateSetIn"];
export type Lang = CreateSetIn["lang"];

/** GET /api/mode: whether notes would be sent to an AI service (FR-8). */
export function getMode(): Promise<components["schemas"]["Mode"]> {
  return apiFetch("/mode");
}

/** POST /api/study-sets (FR-6): checks the notes, makes the set, returns its id. */
export function createStudySet(body: CreateSetIn): Promise<components["schemas"]["SetCreated"]> {
  return apiFetch("/study-sets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}
