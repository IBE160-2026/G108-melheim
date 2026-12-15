/**
 * The name of a set just deleted travels to home in `sessionStorage` and is read once,
 * so home needs no server call to say «{navn} er slettet.» (FR-29).
 */
const KEY = "deletedSetName";

function storage(): Storage | null {
  try {
    return typeof sessionStorage === "undefined" ? null : sessionStorage;
  } catch {
    return null;
  }
}

export function rememberDeletedName(name: string, store: Storage | null = storage()): void {
  try {
    store?.setItem(KEY, name);
  } catch {
    // No storage: home simply shows no notice.
  }
}

/** The remembered name, removed as it is read. */
export function takeDeletedName(store: Storage | null = storage()): string | null {
  try {
    const name = store?.getItem(KEY) ?? null;
    store?.removeItem(KEY);
    return name;
  } catch {
    return null;
  }
}

export function deletedText(name: string): string {
  return `«${name}» er slettet.`;
}
