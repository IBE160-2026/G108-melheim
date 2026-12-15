import { apiFetch } from "@/lib/api/client";
import type { components } from "@/lib/api/schema";

export type Lang = "nb" | "nn" | "en";

/** What the add-notes form sends: the PDF if there is one, otherwise the pasted text. */
export type NewSet = {
  name: string;
  lang: Lang;
  text: string;
  file: File | null;
  source?: "pdf" | "text";
};

/** GET /api/mode: whether notes would be sent to an AI service (FR-8). */
export function getMode(): Promise<components["schemas"]["Mode"]> {
  return apiFetch("/mode");
}

/**
 * POST /api/study-sets (FR-5, FR-6, FR-15): sends a multipart form, checks the notes and
 * answers `202 {id}` while the set is made in the background. The same `Idempotency-Key`
 * returns the same id (AD-5). The browser sets the multipart Content-Type itself.
 */
export function createStudySet(
  set: NewSet,
  idempotencyKey: string,
): Promise<components["schemas"]["SetCreated"]> {
  const form = new FormData();
  form.set("name", set.name);
  form.set("lang", set.lang);
  if (set.source) form.set("source", set.source);
  if (set.file) form.set("file", set.file);
  else form.set("text", set.text);
  return apiFetch("/study-sets", {
    method: "POST",
    headers: { "Idempotency-Key": idempotencyKey },
    body: form,
  });
}
