import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import type { SetStatus } from "./api";
import { formatWaited, LONG_WAIT_SECONDS, startPolling, startWaitClock } from "./making";

const making: SetStatus = {
  id: "s1",
  name: "Cellebiologi",
  status: "making",
  ai_mode: false,
  created_at: "2026-12-15T10:00:00Z",
};
const ready: SetStatus = { ...making, status: "ready" };

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("making screen timing", () => {
  it("FR-15: the wait is shown as m:ss", () => {
    expect(formatWaited(0)).toBe("0:00");
    expect(formatWaited(24)).toBe("0:24");
    expect(formatWaited(60)).toBe("1:00");
    expect(formatWaited(125)).toBe("2:05");
    expect(formatWaited(-3)).toBe("0:00");
    expect(formatWaited(24.9)).toBe("0:24");
  });

  it("FR-15: the clock counts each second and the long-wait line comes once, after 2:00", () => {
    const seconds: number[] = [];
    const onLongWait = vi.fn();
    const stop = startWaitClock({ onSecond: (s) => seconds.push(s), onLongWait });
    vi.advanceTimersByTime((LONG_WAIT_SECONDS - 1) * 1000);
    expect(seconds.slice(0, 4)).toEqual([0, 1, 2, 3]);
    expect(onLongWait).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(onLongWait).toHaveBeenCalledTimes(1);
    vi.advanceTimersByTime(60_000);
    expect(onLongWait).toHaveBeenCalledTimes(1);
    expect(seconds.at(-1)).toBe(LONG_WAIT_SECONDS + 60);
    stop();
    const count = seconds.length;
    vi.advanceTimersByTime(5000);
    expect(seconds.length).toBe(count);
  });

  it("FR-15: a reload counts from the set's creation, so the wait is the same", () => {
    const seconds: number[] = [];
    const onLongWait = vi.fn();
    // The set was created 130 s ago: the clock starts at 2:10 and the long-wait line is due.
    startWaitClock({
      onSecond: (s) => seconds.push(s),
      onLongWait,
      startedAt: Date.now() - 130_000,
    });
    expect(seconds[0]).toBe(130);
    expect(onLongWait).toHaveBeenCalledTimes(1);
  });

  it("NFR-11: a 5xx is waited out a few times, then ends the wait", async () => {
    const onError = vi.fn();
    startPolling({
      fetchStatus: async () => {
        throw new ApiError(502, { code: "server_error" });
      },
      onStatus: vi.fn(),
      onReady: vi.fn(),
      onError,
      intervalMs: 1000,
    });
    await vi.advanceTimersByTimeAsync(3000);
    expect(onError).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(3000);
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("FR-15: polling goes from making to ready and stops", async () => {
    const answers = [making, making, ready];
    const fetchStatus = vi.fn(async () => answers.shift() as SetStatus);
    const onStatus = vi.fn();
    const onReady = vi.fn();
    startPolling({ fetchStatus, onStatus, onReady, onError: vi.fn(), intervalMs: 2000 });
    await vi.advanceTimersByTimeAsync(0);
    expect(onStatus).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(2000);
    expect(onReady).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(2000);
    expect(onReady).toHaveBeenCalledWith(ready);
    await vi.advanceTimersByTimeAsync(20_000);
    expect(fetchStatus).toHaveBeenCalledTimes(3);
  });

  it("FR-15: a reload of the making screen starts over and still reaches ready", async () => {
    // First visit: making. Reload: a new loop; the set is now ready, so it goes on at once.
    const first = startPolling({
      fetchStatus: async () => making,
      onStatus: vi.fn(),
      onReady: vi.fn(),
      onError: vi.fn(),
    });
    await vi.advanceTimersByTimeAsync(0);
    first(); // the page is gone
    const onReady = vi.fn();
    startPolling({ fetchStatus: async () => ready, onStatus: vi.fn(), onReady, onError: vi.fn() });
    await vi.advanceTimersByTimeAsync(0);
    expect(onReady).toHaveBeenCalledTimes(1);
  });

  it("NFR-11: a lost connection is waited out, other errors end the wait", async () => {
    const answers: (SetStatus | ApiError)[] = [
      new ApiError(0, { code: "server_error" }),
      making,
      new ApiError(404, { code: "not_found" }),
    ];
    const onError = vi.fn();
    const onStatus = vi.fn();
    startPolling({
      fetchStatus: async () => {
        const next = answers.shift() as SetStatus | ApiError;
        if (next instanceof ApiError) throw next;
        return next;
      },
      onStatus,
      onReady: vi.fn(),
      onError,
      intervalMs: 1000,
    });
    await vi.advanceTimersByTimeAsync(0);
    expect(onError).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1000);
    expect(onStatus).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(1000);
    expect(onError).toHaveBeenCalledTimes(1);
    expect((onError.mock.calls[0][0] as ApiError).code).toBe("not_found");
  });

  it("NFR-11: stop ends the polling", async () => {
    const fetchStatus = vi.fn(async () => making);
    const stop = startPolling({
      fetchStatus,
      onStatus: vi.fn(),
      onReady: vi.fn(),
      onError: vi.fn(),
    });
    await vi.advanceTimersByTimeAsync(0);
    stop();
    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetchStatus).toHaveBeenCalledTimes(1);
  });
});
