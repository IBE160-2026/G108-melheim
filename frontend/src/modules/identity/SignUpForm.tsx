"use client";

import type { FormEvent, Ref } from "react";
import { WarningIcon } from "@/components/ui/Icons";
import { PasswordField } from "@/components/ui/PasswordField";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { TextField } from "@/components/ui/TextField";
import type { SignUpErrors, SignUpField, SignUpValues } from "./signUpState";
import styles from "./SignUpForm.module.css";

export type SignUpFormProps = {
  values: SignUpValues;
  errors: SignUpErrors;
  busy: boolean;
  passwordVisible: boolean;
  confirmVisible: boolean;
  usernameRef?: Ref<HTMLInputElement>;
  passwordRef?: Ref<HTMLInputElement>;
  confirmRef?: Ref<HTMLInputElement>;
  onChange: (field: SignUpField, value: string) => void;
  onPasswordVisibleChange: (visible: boolean) => void;
  onConfirmVisibleChange: (visible: boolean) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

/** The sign-up form as plain markup; SignUpView owns the state. */
export function SignUpForm({
  values,
  errors,
  busy,
  passwordVisible,
  confirmVisible,
  usernameRef,
  passwordRef,
  confirmRef,
  onChange,
  onPasswordVisibleChange,
  onConfirmVisibleChange,
  onSubmit,
}: SignUpFormProps) {
  return (
    // noValidate: the server checks the rules on submit, not the browser.
    // method="post": if the form is sent before the page script has loaded,
    // the passwords never end up in the address bar or the history.
    <form className={styles.form} method="post" onSubmit={onSubmit} noValidate>
      <TextField
        ref={usernameRef}
        label="Brukernavn"
        name="username"
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        hint="3–30 tegn: bokstaver, tall, - og _"
        value={values.username}
        error={errors.fields.username}
        onChange={(event) => onChange("username", event.target.value)}
      />
      <PasswordField
        ref={passwordRef}
        label="Passord"
        name="password"
        autoComplete="new-password"
        hint="Minst 8 tegn."
        value={values.password}
        error={errors.fields.password}
        visible={passwordVisible}
        onVisibleChange={onPasswordVisibleChange}
        onChange={(event) => onChange("password", event.target.value)}
      />
      <PasswordField
        ref={confirmRef}
        label="Bekreft passord"
        name="confirm_password"
        autoComplete="new-password"
        value={values.confirm_password}
        error={errors.fields.confirm_password}
        visible={confirmVisible}
        onVisibleChange={onConfirmVisibleChange}
        onChange={(event) => onChange("confirm_password", event.target.value)}
      />
      <div className={styles.actions}>
        {/* Always rendered and never display:none, so screen readers know the
            live region before a message is put in it, and announce it once. */}
        <div role="alert" className={styles.formError}>
          {errors.form ? (
            <p>
              <WarningIcon />
              <span>{errors.form}</span>
            </p>
          ) : null}
        </div>
        <PrimaryButton type="submit" busy={busy} busyLabel="Lager konto …">
          Lag konto
        </PrimaryButton>
        <p className={styles.loginNote}>Du blir logget inn med en gang.</p>
      </div>
    </form>
  );
}
