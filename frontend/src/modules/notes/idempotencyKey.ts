/**
 * The `Idempotency-Key` of one add-notes submission (FR-15, AD-5).
 *
 * The key lives in `sessionStorage` from the first submit until the set is created, so a
 * double click, a resubmit, or a reload followed by a new submit sends the same key and the
 * server makes one set. A new key is made only when none is stored.
 */

export const IDEMPOTENCY_STORAGE_KEY = "study-buddy-idempotency-key";

/** The part of `Storage` used here, so tests can pass a plain object. */
export type KeyStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function newKey(): string {
  // randomUUID needs a secure context; plain http on a LAN address has none.
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}${Math.random().toString(36).slice(2)}`;
}

/** The stored key, or a new one that is stored first. Never throws. */
export function currentKey(storage: KeyStorage | null): string {
  try {
    const stored = storage?.getItem(IDEMPOTENCY_STORAGE_KEY);
    if (stored) return stored;
    const key = newKey();
    storage?.setItem(IDEMPOTENCY_STORAGE_KEY, key);
    return key;
  } catch {
    // Storage blocked (private mode): the key then lives only for this submit.
    return newKey();
  }
}

/** Forget the key: after the set is created, or after an answer that saved nothing. */
export function clearKey(storage: KeyStorage | null): void {
  try {
    storage?.removeItem(IDEMPOTENCY_STORAGE_KEY);
  } catch {
    // Nothing to clear when storage is blocked.
  }
}

/** `sessionStorage` in the browser, `null` where there is none (server rendering, tests). */
export function browserStorage(): KeyStorage | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}
