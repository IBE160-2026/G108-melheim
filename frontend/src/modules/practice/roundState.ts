/**
 * State rules of a flashcard round (FR-21, FR-22, FR-26), free of React so Vitest can check
 * them. The server computes the result; this file only decides what the page shows.
 */
import { ApiError, isNetworkError } from "@/lib/api/client";
import { errorText, networkErrorText, type ErrorCode } from "@/lib/errors";
import type { CompletionResult } from "./api";

/** Where the student is in the round: card `index` (0-based), and whether its back is shown. */
export type RoundPosition = { index: number; turned: boolean };

export const startPosition: RoundPosition = { index: 0, turned: false };

/** Turn the card. Only one way: a turned card stays turned. */
export function turn(position: RoundPosition): RoundPosition {
  return position.turned ? position : { ...position, turned: true };
}

export function isLast(position: RoundPosition, total: number): boolean {
  return position.index >= total - 1;
}

/** «Neste kort» shows only after the turn, and «Fullfør runden» replaces it on the last card. */
export function nextLabel(position: RoundPosition, total: number): string {
  return isLast(position, total) ? "Fullfør runden" : "Neste kort";
}

/**
 * Go to the next card. Ignored before the turn and on the last card (that one is finished,
 * not moved on from), so a second press before the next card shows does nothing.
 */
export function next(position: RoundPosition, total: number): RoundPosition {
  if (!position.turned || isLast(position, total)) return position;
  return { index: position.index + 1, turned: false };
}

/** «Kort 3 av 15». */
export function progressText(position: RoundPosition, total: number): string {
  return `Kort ${position.index + 1} av ${total}`;
}

/** The level track nodes done so far: the cards before this one, all of them when finished. */
export function nodesDone(position: RoundPosition, total: number, finished: boolean): number {
  return finished ? total : Math.min(position.index, total);
}

/** A fresh UUID v4 for one round (`attempt_id`), also where `crypto.randomUUID` is missing. */
export function newAttemptId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  // Plain http on a LAN address has no secure context, so randomUUID is not there.
  const bytes = new Uint8Array(16);
  if (typeof crypto !== "undefined" && typeof crypto.getRandomValues === "function") {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

/** What happened to the completion request. */
export type CompletionOutcome =
  | { kind: "done"; result: CompletionResult }
  /** Shown under the button with «Prøv igjen»; the retry sends the same `attemptId`. */
  | { kind: "failed"; message: string; network: boolean; code?: ErrorCode }
  /** The set is gone or not the student's: the shared not-found page. */
  | { kind: "not_found" }
  /** The set is still being made: the making screen. */
  | { kind: "not_ready" }
  /** 401: apiFetch is already sending the browser to the log-in page. */
  | { kind: "logged_out" };

/** Send the completion for this round's `attemptId` and sort the answer. Never throws. */
export async function sendCompletion(
  attemptId: string,
  send: (attemptId: string) => Promise<CompletionResult>,
): Promise<CompletionOutcome> {
  try {
    return { kind: "done", result: await send(attemptId) };
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return { kind: "logged_out" };
    if (error instanceof ApiError && error.code === "not_found") return { kind: "not_found" };
    if (error instanceof ApiError && error.code === "set_not_ready") return { kind: "not_ready" };
    if (isNetworkError(error)) {
      return { kind: "failed", message: networkErrorText, network: true };
    }
    const code: ErrorCode = error instanceof ApiError ? error.code : "server_error";
    return { kind: "failed", message: errorText(code), network: false, code };
  }
}
