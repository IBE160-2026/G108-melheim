import { apiFetch } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type SetDetail = components["schemas"]["SetDetail"];

/** GET /api/study-sets/{id} (FR-4): another student's set answers 404 like a missing one. */
export function getStudySet(id: string): Promise<SetDetail> {
  return apiFetch(`/study-sets/${encodeURIComponent(id)}`);
}
