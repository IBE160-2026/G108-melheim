"use client";

import { useEffect } from "react";
import { getMe } from "./api";

/**
 * On the log-in and sign-up pages: a student who is already logged in goes
 * home (AD-11, EXPERIENCE.md "Visited while logged in"). A 401 here only
 * means "not logged in", so it must not trigger the session-ended redirect.
 */
export function useGuestRedirect() {
  useEffect(() => {
    let active = true;
    getMe({ redirectOn401: false })
      .then(() => {
        // A full page load, not the client router: the router may still hold
        // the redirect to /logg-inn it got while there was no cookie.
        if (active) window.location.replace("/");
      })
      .catch(() => {
        // Not logged in (or no connection): stay and show the form.
      });
    return () => {
      active = false;
    };
  }, []);
}
