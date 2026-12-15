"use client";

import { useEffect, useState } from "react";
import { ApiError } from "@/lib/api/client";
import { getMe } from "./api";

/** `null` while asking; then whether this browser has a valid session. */
export type LoggedIn = boolean | null;

/**
 * Asks `GET /api/me` without the session-ended redirect, for a page that both
 * logged-in and logged-out visitors can see, such as not-found (UX-DR52).
 * Only a 401 means "logged out"; if the check itself fails, the answer is
 * "logged in", and a logged-out student is sent on by the proxy or the next
 * logged-in page.
 */
export function useLoggedIn(): LoggedIn {
  const [loggedIn, setLoggedIn] = useState<LoggedIn>(null);

  useEffect(() => {
    let active = true;
    getMe({ redirectOn401: false })
      .then(() => {
        if (active) setLoggedIn(true);
      })
      .catch((error: unknown) => {
        if (active) setLoggedIn(!(error instanceof ApiError && error.status === 401));
      });
    return () => {
      active = false;
    };
  }, []);

  return loggedIn;
}
