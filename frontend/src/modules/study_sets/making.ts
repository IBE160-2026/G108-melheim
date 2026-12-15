/**
 * Timing rules of the making screen (FR-15, UX-DR31), free of React so Vitest can
 * check them with fake timers.
 */
import { ApiError, isNetworkError } from "@/lib/api/client";
import type { SetStatus } from "./api";

/** How often the screen asks for the status. 2 s: quick enough for a test-mode set that
 * is ready in well under a second, light enough for a long AI wait (decided in Story 2.3). */
export const POLL_INTERVAL_MS = 2000;

/** After this many seconds the «Det tar lengre tid enn vanlig» line is added, once. */
export const LONG_WAIT_SECONDS = 120;

/** The bar slides for this many seconds and then stands still (WCAG 2.2.2). */
export const BAR_MOVES_SECONDS = 5;

/** 24 -> «0:24», 125 -> «2:05», 3600 -> «60:00». */
export function formatWaited(totalSeconds: number): string {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(seconds / 60);
  return `${minutes}:${String(seconds % 60).padStart(2, "0")}`;
}

/** A lost connection or a 5xx (for example a restart) is waited out this many polls in a row. */
export const MAX_FAILED_POLLS = 5;

export type PollOptions = {
  fetchStatus: () => Promise<SetStatus>;
  /** Every answer that says `making`, for example to show the set name. */
  onStatus: (status: SetStatus) => void;
  onReady: (status: SetStatus) => void;
  /** An answer that cannot be waited out (not found, server error). Polling stops. */
  onError: (error: unknown) => void;
  intervalMs?: number;
};

/**
 * Ask for the status now and then every `intervalMs` until the set is `ready` or an error
 * ends it. A lost connection is waited out: the next poll tries again. Returns `stop`.
 */
export function startPolling({
  fetchStatus,
  onStatus,
  onReady,
  onError,
  intervalMs = POLL_INTERVAL_MS,
}: PollOptions): () => void {
  let stopped = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  let failedInARow = 0;

  async function poll() {
    try {
      const status = await fetchStatus();
      if (stopped) return;
      if (status.status === "ready") {
        stopped = true;
        onReady(status);
        return;
      }
      failedInARow = 0;
      onStatus(status);
    } catch (error) {
      if (stopped) return;
      // 401 is already sending the browser to log in. A lost connection or a 5xx is waited
      // out (a few times in a row); everything else, such as not found, ends the wait.
      failedInARow += 1;
      const transient = isNetworkError(error) || (error instanceof ApiError && error.status >= 500);
      if (!transient || failedInARow >= MAX_FAILED_POLLS) {
        stopped = true;
        if (!(error instanceof ApiError && error.status === 401)) onError(error);
        return;
      }
    }
    timer = setTimeout(poll, intervalMs);
  }

  void poll();
  return () => {
    stopped = true;
    if (timer) clearTimeout(timer);
  };
}

export type WaitClockOptions = {
  onSecond: (seconds: number) => void;
  /** Called once, when the wait reaches `LONG_WAIT_SECONDS`. */
  onLongWait: () => void;
  /** Start of the wait in ms since 1970; default now. */
  startedAt?: number;
};

/**
 * Count the seconds waited, each second, from `startedAt` (milliseconds; the set's creation
 * time, so a reload shows the same wait). Returns `stop`.
 */
export function startWaitClock({
  onSecond,
  onLongWait,
  startedAt = Date.now(),
}: WaitClockOptions): () => void {
  const started = Math.min(startedAt, Date.now());
  let told = false;
  const tick = () => {
    // From the clock, not a counter, so a background tab that slept still shows the truth.
    const seconds = Math.floor((Date.now() - started) / 1000);
    onSecond(seconds);
    if (!told && seconds >= LONG_WAIT_SECONDS) {
      told = true;
      onLongWait();
    }
  };
  tick();
  const timer = setInterval(tick, 1000);
  return () => clearInterval(timer);
}
