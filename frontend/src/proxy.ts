import { NextResponse, type NextRequest } from "next/server";

/** Pages a visitor without a session may open (AD-11). */
const GUEST_PAGES = new Set(["/logg-inn", "/registrer"]);

/**
 * Sends a visitor with no `session` cookie from a logged-in page to
 * `/logg-inn`. It only looks at whether the cookie exists; whether the session
 * is still valid is checked by the page through `GET /api/me` (AD-11).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (GUEST_PAGES.has(pathname) || request.cookies.has("session")) {
    return NextResponse.next();
  }
  return NextResponse.redirect(new URL("/logg-inn", request.url));
}

export const config = {
  // Not for the API, Next.js assets or the self-hosted fonts.
  matcher: ["/((?!api/|_next/|fonts/|favicon.ico).*)"],
};
