"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { CoinIcon, FlagIcon, FlameIcon } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { errorText } from "@/lib/errors";
import { logIn } from "./api";
import { LogInForm } from "./LogInForm";
import {
  emptyFieldError,
  emptyLogInValues,
  logInErrorFor,
  valuesAfterLogInError,
  type LogInError,
} from "./logInState";
import { useGuestRedirect } from "./useGuestRedirect";
import styles from "./LogInView.module.css";

const noSubscription = () => () => {};

/** True when the page was opened as /logg-inn?utlopt=1 (session ended, UX-DR53). */
function useSessionEnded(): boolean {
  return useSyncExternalStore(
    noSubscription,
    () => new URLSearchParams(window.location.search).get("utlopt") === "1",
    () => false,
  );
}

/** The /logg-inn screen (FR-2, UX-DR35): logo, pitch, chips and the form. */
export function LogInView() {
  useGuestRedirect();
  const sessionEnded = useSessionEnded();
  // The session-ended note goes away at the first submit, so it never stands
  // next to a log-in error as a second message.
  const [noticeDismissed, setNoticeDismissed] = useState(false);
  const [values, setValues] = useState(emptyLogInValues);
  const [error, setError] = useState<LogInError>(null);
  const [busy, setBusy] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  // Counts errors, so focus moves again even when the same error comes twice.
  const [errorRound, setErrorRound] = useState(0);
  // A ref, not state: a second press in the same tick must already see "busy".
  const sending = useRef(false);
  const usernameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (errorRound > 0 && error?.fieldsInvalid) usernameRef.current?.focus();
  }, [errorRound, error]);

  function showError(next: LogInError) {
    setError(next);
    setValues(valuesAfterLogInError);
    setErrorRound((round) => round + 1);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    setNoticeDismissed(true);
    setPasswordVisible(false);
    const empty = emptyFieldError(values);
    if (empty) {
      // Caught by the form, no request (EXPERIENCE.md, Log in empty field).
      setError(empty);
      setErrorRound((round) => round + 1);
      return;
    }
    sending.current = true;
    setBusy(true);
    setError(null);
    try {
      await logIn(values);
      // A full page load: the client router may hold the redirect to /logg-inn
      // it saw while there was no cookie yet.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    } catch (caught) {
      showError(logInErrorFor(caught));
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <div className={styles.view}>
      <div className={styles.intro}>
        <Logo size={56} />
        <h1 className={styles.title}>AI Study Buddy</h1>
        <p className={styles.pitch}>Notatene dine blir kort og quiz. Øv fem minutter, samle XP.</p>
        {/* A teaser of the game (UX-DR33): not controls, hidden from screen readers. */}
        <ul className={styles.chips} aria-hidden="true">
          <li className={styles.chip}>
            <CoinIcon />
            XP
          </li>
          <li className={styles.chip}>
            <FlameIcon />
            Rekke
          </li>
          <li className={styles.chip}>
            <FlagIcon />
            Sjekkpunkt
          </li>
        </ul>
      </div>
      {sessionEnded && !noticeDismissed ? (
        <p className={styles.notice} role="status">
          {errorText("not_authenticated")}
        </p>
      ) : null}
      <LogInForm
        values={values}
        error={error}
        busy={busy}
        passwordVisible={passwordVisible}
        usernameRef={usernameRef}
        onChange={(field, value) => setValues((current) => ({ ...current, [field]: value }))}
        onPasswordVisibleChange={setPasswordVisible}
        onSubmit={handleSubmit}
      />
      <p className={styles.note}>Ingen e-post. Bare brukernavn og passord.</p>
    </div>
  );
}
