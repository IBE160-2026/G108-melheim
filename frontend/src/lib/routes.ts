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
 * Logged-in pages. An entry ending in `/*` covers that address itself and
 * every address below it: `/studiesett/*` covers `/studiesett` and
 * `/studiesett/1/quiz`, but not `/studiesettx`.
 */
export const PROTECTED_PAGES: readonly string[] = ["/", "/legg-til", "/lager/*", "/studiesett/*"];

export function isProtectedPage(
  pathname: string,
  pages: readonly string[] = PROTECTED_PAGES,
): boolean {
  return pages.some((page) => {
    if (!page.endsWith("/*")) return pathname === page;
    const base = page.slice(0, -2);
    return pathname === base || pathname.startsWith(`${base}/`);
  });
}
