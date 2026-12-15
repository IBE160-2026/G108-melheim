"use client";

import Link from "next/link";
import { useId, type FormEvent, type Ref } from "react";
import { WarningIcon } from "@/components/ui/Icons";
import { PasswordField } from "@/components/ui/PasswordField";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import type { LogInError, LogInValues } from "./logInState";
import styles from "./LogInForm.module.css";

export type LogInFormProps = {
  values: LogInValues;
  error: LogInError;
  busy: boolean;
  passwordVisible: boolean;
  usernameRef?: Ref<HTMLInputElement>;
  onChange: (field: keyof LogInValues, value: string) => void;
  onPasswordVisibleChange: (visible: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

/** The log-in form as plain markup; LogInView owns the state. */
export function LogInForm({
  values,
  error,
  busy,
  passwordVisible,
  usernameRef,
  onChange,
  onPasswordVisibleChange,
  onSubmit,
}: LogInFormProps) {
  const errorId = useId();
  // One message for both fields (FR-2): both point at it and both are invalid.
  const shared = error?.fieldsInvalid
    ? { "aria-describedby": errorId, "aria-invalid": true as const }
    : {};

  return (
    // noValidate and method="post": as on the sign-up form.
    <form className={styles.form} method="post" onSubmit={onSubmit} noValidate>
      <TextField
        {...shared}
        ref={usernameRef}
        label="Brukernavn"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        value={values.username}
        onChange={(event) => onChange("username", event.target.value)}
      />
      <PasswordField
        {...shared}
        label="Passord"
        name="password"
        autoComplete="current-password"
        value={values.password}
        visible={passwordVisible}
        onVisibleChange={onPasswordVisibleChange}
        onChange={(event) => onChange("password", event.target.value)}
      />
      <div className={styles.actions}>
        {/* Always rendered, never display:none, so the message is announced. */}
        <div role="alert" className={styles.formError}>
          {error ? (
            <p id={errorId}>
              <WarningIcon />
              <span>{error.text}</span>
            </p>
          ) : null}
        </div>
        <PrimaryButton type="submit" busy={busy} busyLabel="Logger inn …">
          Logg inn
        </PrimaryButton>
      </div>
      <p className={styles.signUp}>
        <span>Ny her?</span>{" "}
        <Link href="/registrer" className={styles.signUpLink}>
          Lag en konto
        </Link>
      </p>
    </form>
  );
}
