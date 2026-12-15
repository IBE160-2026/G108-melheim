/**
 * Which pages need a session (AD-11). `src/proxy.ts` sends a visitor with no
 * `session` cookie from a protected page to `/logg-inn`. Every other address
 * goes through, so an unknown address shows the not-found page also to a
 * visitor who is logged out (UX-DR52).
 *
 * A story that adds a logged-in page adds its route here; `routes.test.ts`
 * fails if a page under `src/app/` is in neither list.
 */

/** Pages for visitors who are not logged in. */
export const GUEST_PAGES = ["/logg-inn", "/registrer"] as const;

/**
 * Logged-in pages. An entry ending in `/*` also covers every address below
 * it (for routes with an id, such as a study set page in Epic 2).
 */
export const PROTECTED_PAGES: readonly string[] = ["/"];

export function isProtectedPage(pathname: string): boolean {
  return PROTECTED_PAGES.some((page) =>
    page.endsWith("/*") ? pathname.startsWith(page.slice(0, -1)) : pathname === page,
  );
}
