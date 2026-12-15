"use client";

import { useEffect, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { PageFrame } from "@/components/ui/PageFrame";
import { UtilityButton } from "@/components/ui/UtilityButton";
import { ApiError, isNetworkError } from "@/lib/api/client";
import { errorText, networkErrorText } from "@/lib/errors";
import { getMe, logOut, type Me } from "./api";
import styles from "./LoggedInShell.module.css";

type Check = { kind: "checking" } | { kind: "ready"; me: Me } | { kind: "failed"; text: string };

function failureText(error: unknown): string {
  return isNetworkError(error) ? networkErrorText : errorText("server_error");
}

/**
 * The frame of every logged-in page (FR-2, AD-11): the shared app header with
 * «Logg ut», and the page content only after `GET /api/me` answered 200.
 *
 * The check runs again when the browser restores the page from its
 * back-forward cache, and the content is hidden before the page is put there,
 * so «back» after log-out never shows student data. A 401 sends the student
 * to the log-in page (in `apiFetch`).
 */
export function LoggedInShell({ children }: { children: (me: Me) => ReactNode }) {
  const [check, setCheck] = useState<Check>({ kind: "checking" });
  const [loggingOut, setLoggingOut] = useState(false);
  const [logOutError, setLogOutError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    function verify() {
      getMe()
        .then((me) => {
          if (active) setCheck({ kind: "ready", me });
        })
        .catch((error: unknown) => {
          // 401: apiFetch is already sending the browser to the log-in page.
          if (!active || (error instanceof ApiError && error.status === 401)) return;
          setCheck({ kind: "failed", text: failureText(error) });
        });
    }

    function onPageHide() {
      // Render the empty state now, so the copy kept in the cache holds no data.
      flushSync(() => setCheck({ kind: "checking" }));
    }

    function onPageShow(event: PageTransitionEvent) {
      if (!event.persisted) return;
      setCheck({ kind: "checking" });
      verify();
    }

    verify();
    window.addEventListener("pagehide", onPageHide);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      active = false;
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, []);

  async function handleLogOut() {
    setLoggingOut(true);
    setLogOutError(null);
    try {
      await logOut();
      // A full page load on purpose, so no student data stays in memory.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/logg-inn");
    } catch (error) {
      setLogOutError(failureText(error));
      setLoggingOut(false);
    }
  }

  return (
    <PageFrame
      busy={check.kind === "checking"}
      headerActions={
        <UtilityButton busy={loggingOut} onClick={handleLogOut}>
          Logg ut
        </UtilityButton>
      }
    >
      {/* Always rendered, so a log-out or check error is announced. */}
      <div role="alert" className={styles.alert}>
        {logOutError ?? (check.kind === "failed" ? check.text : null)}
      </div>
      {check.kind === "ready" ? children(check.me) : null}
    </PageFrame>
  );
}
