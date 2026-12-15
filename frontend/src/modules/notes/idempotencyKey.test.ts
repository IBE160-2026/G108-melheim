import { describe, expect, it } from "vitest";
import {
  clearKey,
  currentKey,
  IDEMPOTENCY_STORAGE_KEY,
  shouldClearKey,
  type KeyStorage,
} from "./idempotencyKey";

function fakeStorage(): KeyStorage & { data: Map<string, string> } {
  const data = new Map<string, string>();
  return {
    data,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

describe("idempotency key", () => {
  it("FR-15: a double click and a resubmit send the same key", () => {
    const storage = fakeStorage();
    const first = currentKey(storage);
    expect(first.length).toBeGreaterThan(10);
    expect(currentKey(storage)).toBe(first);
  });

  it("FR-15: after a reload the stored key is reused, so a new submit makes no second set", () => {
    const storage = fakeStorage();
    const before = currentKey(storage);
    // A reload loses all page state but sessionStorage stays: a fresh call finds the key.
    expect(storage.data.get(IDEMPOTENCY_STORAGE_KEY)).toContain(before);
    expect(currentKey(storage)).toBe(before);
  });

  it("FR-15: changed notes get a new key, so an old set is never returned for them", () => {
    const storage = fakeStorage();
    const first = currentKey(storage, "notes A");
    expect(currentKey(storage, "notes A")).toBe(first);
    expect(currentKey(storage, "notes B")).not.toBe(first);
  });

  it("FR-15: an answered 4xx clears the key, a lost answer or a 5xx keeps it", () => {
    expect(shouldClearKey(422)).toBe(true);
    expect(shouldClearKey(409)).toBe(true);
    expect(shouldClearKey(500)).toBe(false);
    expect(shouldClearKey(0)).toBe(false);
  });

  it("FR-15: after success the key is removed and the next set gets a new one", () => {
    const storage = fakeStorage();
    const first = currentKey(storage);
    clearKey(storage);
    expect(storage.data.size).toBe(0);
    expect(currentKey(storage)).not.toBe(first);
  });

  it("NFR-11: blocked or missing storage never throws", () => {
    const blocked: KeyStorage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
      removeItem: () => {
        throw new Error("blocked");
      },
    };
    expect(currentKey(blocked).length).toBeGreaterThan(10);
    expect(currentKey(null).length).toBeGreaterThan(10);
    expect(() => clearKey(blocked)).not.toThrow();
    expect(() => clearKey(null)).not.toThrow();
  });
});
