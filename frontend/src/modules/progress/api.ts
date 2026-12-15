import { apiFetch } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type Progress = components["schemas"]["Progress"];

/** GET /api/progress (FR-25): the student's total XP, summed on the server. */
export function getProgress(): Promise<Progress> {
  return apiFetch("/progress");
}
