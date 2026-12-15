"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { MessageView } from "@/components/ui/MessageView";
import { PageFrame } from "@/components/ui/PageFrame";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { UtilityButton } from "@/components/ui/UtilityButton";
import { UtilityLink } from "@/components/ui/UtilityLink";
import { ApiError, isNetworkError } from "@/lib/api/client";
import {
  crashPage,
  errorText,
  networkErrorText,
  networkPage,
  type PageMessage,
} from "@/lib/errors";
import { getMe, logOut, type Me } from "./api";
import styles from "./LoggedInShell.module.css";

type Check =
  { kind: "checking" } | { kind: "ready"; me: Me } | { kind: "failed"; message: PageMessage };

function failureText(error: unknown): string {
  return isNetworkError(error) ? networkErrorText : errorText("server_error");
}

type LoggedInShellProps = {
  /** The page content, or a function that also gets the logged-in student. */
  children: ReactNode | ((me: Me) => ReactNode);
  /** Home: the main area is 1200 px wide on desktop. */
  wide?: boolean;
};

/**
 * The frame of every logged-in page (FR-2, AD-11, UX-DR13): the shared app
 * header with the username (desktop) and «Logg ut», and the page content only
 * after `GET /api/me` answered 200. If the check fails, the crash fallback
 * (UX-DR52) shows with «Prøv igjen» and «Til hjem».
 *
 * The check runs again when the browser restores the page from its
 * back-forward cache, and the content is hidden before the page is put there,
 * so «back» after log-out never shows student data. A 401 sends the student
 * to the log-in page (in `apiFetch`).
 */
export function LoggedInShell({ children, wide = false }: LoggedInShellProps) {
  const [check, setCheck] = useState<Check>({ kind: "checking" });
  const [loggingOut, setLoggingOut] = useState(false);
  const [logOutError, setLogOutError] = useState<string | null>(null);
  const active = useRef(true);
  // Set by «Prøv igjen», so focus can move to the page once it loads.
  const retried = useRef(false);

  const verify = useCallback(() => {
    getMe()
      .then((me) => {
        if (active.current) setCheck({ kind: "ready", me });
      })
      .catch((error: unknown) => {
        // 401: apiFetch is already sending the browser to the log-in page.
        if (!active.current || (error instanceof ApiError && error.status === 401)) return;
        setCheck({ kind: "failed", message: isNetworkError(error) ? networkPage : crashPage });
      });
  }, []);

  useEffect(() => {
    active.current = true;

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
      active.current = false;
      window.removeEventListener("pagehide", onPageHide);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [verify]);

  // After a successful «Prøv igjen» the pressed button is gone: move focus to
  // the page's <h1>, so keyboard and screen reader users start at the page.
  useEffect(() => {
    if (check.kind !== "ready" || !retried.current) return;
    retried.current = false;
    const heading = document.querySelector<HTMLElement>("main h1");
    if (!heading) return;
    heading.tabIndex = -1;
    heading.focus();
  }, [check]);

  function retry() {
    retried.current = true;
    setCheck({ kind: "checking" });
    verify();
  }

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
      wide={wide}
      busy={check.kind === "checking"}
      headerActions={
        <>
          {check.kind === "ready" ? (
            // Plain text: React escapes the username, never HTML (NFR-7).
            <span className={styles.username}>{check.me.username}</span>
          ) : null}
          <UtilityButton busy={loggingOut} onClick={handleLogOut}>
            Logg ut
          </UtilityButton>
        </>
      }
    >
      {/* Always rendered, so a log-out error is announced. */}
      <div role="alert" className={styles.alert}>
        {logOutError}
      </div>
      {check.kind === "ready"
        ? typeof children === "function"
          ? children(check.me)
          : children
        : null}
      {check.kind === "failed" ? (
        <>
          {/* React puts it in <head>, over the page's own title (NFR-11). */}
          <title>Noe gikk galt – AI Study Buddy</title>
          <MessageView message={check.message}>
            <PrimaryButton onClick={retry}>Prøv igjen</PrimaryButton>
            <UtilityLink href="/" fullLoad>
              Til hjem
            </UtilityLink>
          </MessageView>
        </>
      ) : null}
    </PageFrame>
  );
}
