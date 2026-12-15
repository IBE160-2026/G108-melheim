"use client";

import type { FormEvent, Ref } from "react";
import { LockIcon, WarningIcon } from "@/components/ui/Icons";
import { Notice } from "@/components/ui/Notice";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SelectField } from "@/components/ui/SelectField";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { Lang } from "./api";
import {
  languageOptions,
  privacyTextFor,
  privacyTitle,
  type AddNotesErrors,
  type AddNotesValues,
} from "./addNotesState";
import styles from "./AddNotesForm.module.css";

export type AddNotesFormProps = {
  values: AddNotesValues;
  errors: AddNotesErrors;
  busy: boolean;
  /** `null` until `GET /api/mode` has answered. */
  aiMode: boolean | null;
  nameRef?: Ref<HTMLInputElement>;
  textRef?: Ref<HTMLTextAreaElement>;
  onChange: (field: keyof AddNotesValues, value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

/** The add-notes form as plain markup; AddNotesView owns the state. */
export function AddNotesForm({
  values,
  errors,
  busy,
  aiMode,
  nameRef,
  textRef,
  onChange,
  onSubmit,
}: AddNotesFormProps) {
  const privacy = privacyTextFor(aiMode);
  return (
    // noValidate and method="post": the server checks the rules, and a submit
    // before the page script has loaded never puts the notes in the address.
    <form className={styles.form} method="post" onSubmit={onSubmit} noValidate>
      <TextField
        ref={nameRef}
        label="Navn på studiesettet"
        name="name"
        autoComplete="off"
        hint="Tekst: Tomt navn? Da bruker vi de fem første ordene i teksten."
        value={values.name}
        error={errors.name}
        onChange={(event) => onChange("name", event.target.value)}
      />
      <SelectField
        label="Språk i notatene"
        name="lang"
        options={languageOptions}
        value={values.lang}
        onChange={(event) => onChange("lang", event.target.value as Lang)}
      />
      <TextAreaField
        ref={textRef}
        label="Notatene dine"
        name="text"
        hint="Maks 15 000 ord. Hele setninger gir best kort."
        value={values.text}
        error={errors.text}
        onChange={(event) => onChange("text", event.target.value)}
      />
      <div className={styles.privacy} aria-busy={privacy === null ? true : undefined}>
        {privacy ? (
          <Notice icon={<LockIcon />} title={privacyTitle}>
            {privacy}
          </Notice>
        ) : null}
      </div>
      <div className={styles.actions}>
        {/* Always rendered and never display:none, so the alert is announced once. */}
        <div role="alert" className={styles.formError}>
          {errors.form ? (
            <p>
              <WarningIcon />
              <span>{errors.form}</span>
            </p>
          ) : null}
        </div>
        <PrimaryButton type="submit" busy={busy} busyLabel="Sjekker notatene …">
          Lag studiesett
        </PrimaryButton>
      </div>
    </form>
  );
}
