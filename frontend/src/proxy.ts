import { NextResponse, type NextRequest } from "next/server";
import { isProtectedPage } from "@/lib/routes";

/**
 * Sends a visitor with no `session` cookie from a logged-in page to
 * `/logg-inn`. It only looks at whether the cookie exists; whether the session
 * is still valid is checked by the page through `GET /api/me` (AD-11). Other
 * addresses go through, so an unknown one shows the not-found page.
 */
export function proxy(request: NextRequest) {
  if (isProtectedPage(request.nextUrl.pathname) && !request.cookies.has("session")) {
    return NextResponse.redirect(new URL("/logg-inn", request.url));
  }
  return NextResponse.next();
}

export const config = {
  // Not for the API, Next.js assets or the self-hosted fonts.
  matcher: ["/((?!api/|_next/|fonts/|favicon.ico).*)"],
};
