"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { ChevronLeftIcon } from "@/components/ui/Icons";
import { UtilityLink } from "@/components/ui/UtilityLink";
import { registerAccount } from "./api";
import { SignUpForm } from "./SignUpForm";
import {
  emptyValues,
  errorsFor,
  firstErrorField,
  noErrors,
  valuesAfterError,
  type SignUpErrors,
  type SignUpField,
} from "./signUpState";
import { useGuestRedirect } from "./useGuestRedirect";
import styles from "./SignUpView.module.css";

/** The /registrer screen (FR-1): heading, account note and the form. */
export function SignUpView() {
  useGuestRedirect();
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState<SignUpErrors>(noErrors);
  const [busy, setBusy] = useState(false);
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);
  // Counts answered errors, so focus moves again even when the same field fails twice.
  const [errorRound, setErrorRound] = useState(0);
  // A ref, not state: a second press in the same tick must already see "busy".
  const sending = useRef(false);
  const usernameRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (errorRound === 0) return;
    const refs: Record<SignUpField, HTMLInputElement | null> = {
      username: usernameRef.current,
      password: passwordRef.current,
      confirm_password: confirmRef.current,
    };
    const field = firstErrorField(errors);
    if (field) refs[field]?.focus();
  }, [errorRound, errors]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setErrors(noErrors);
    // The fields go back to hidden after submit (EXPERIENCE.md, Password toggle).
    setPasswordVisible(false);
    setConfirmVisible(false);
    try {
      // The backend logs the new student in at once (FR-1).
      await registerAccount(values);
      // A full page load: the client router may hold the redirect to /logg-inn
      // it saw while there was no cookie yet.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/");
    } catch (error) {
      setErrors(errorsFor(error));
      setValues(valuesAfterError);
      setErrorRound((round) => round + 1);
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <div className={styles.view}>
      <UtilityLink href="/logg-inn" className={styles.back}>
        <ChevronLeftIcon />
        Logg inn
      </UtilityLink>
      <div className={styles.intro}>
        <h1 className={styles.title}>Lag en konto</h1>
        <p className={styles.note}>Ingen e-post. Bare brukernavn og passord.</p>
      </div>
      <SignUpForm
        values={values}
        errors={errors}
        busy={busy}
        passwordVisible={passwordVisible}
        confirmVisible={confirmVisible}
        usernameRef={usernameRef}
        passwordRef={passwordRef}
        confirmRef={confirmRef}
        onChange={(field, value) => setValues((current) => ({ ...current, [field]: value }))}
        onPasswordVisibleChange={setPasswordVisible}
        onConfirmVisibleChange={setConfirmVisible}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
