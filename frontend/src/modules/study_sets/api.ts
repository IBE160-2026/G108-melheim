import { apiFetch } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type SetDetail = components["schemas"]["SetDetail"];
export type SetStatus = components["schemas"]["SetStatus"];

/** GET /api/study-sets/{id} (FR-4): another student's set answers 404 like a missing one. */
export function getStudySet(id: string): Promise<SetDetail> {
  return apiFetch(`/study-sets/${encodeURIComponent(id)}`);
}

/** GET /api/study-sets/{id}/status (FR-15): what the making screen polls. */
export function getSetStatus(id: string): Promise<SetStatus> {
  return apiFetch(`/study-sets/${encodeURIComponent(id)}/status`);
}

export type SetSummary = components["schemas"]["SetSummary"];

/** GET /api/study-sets (FR-28): the student's ready sets, newest first. */
export function listStudySets(): Promise<SetSummary[]> {
  return apiFetch("/study-sets");
}

/** DELETE /api/study-sets/{id} (FR-29): 204; a set still being made answers 409. */
export function deleteStudySet(id: string): Promise<void> {
  return apiFetch(`/study-sets/${encodeURIComponent(id)}`, { method: "DELETE" });
}
