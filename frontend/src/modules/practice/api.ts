import { apiFetch } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type CompletionResult = components["schemas"]["CompletionResult"];

/**
 * POST /api/study-sets/{id}/completions (FR-26): stores one completion for `attemptId`.
 * A repeat with the same `attemptId` returns the stored result, so a retry never counts twice.
 */
export function completeRound(setId: string, attemptId: string): Promise<CompletionResult> {
  return apiFetch(`/study-sets/${encodeURIComponent(setId)}/completions`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ attempt_id: attemptId, kind: "round" }),
  });
}
