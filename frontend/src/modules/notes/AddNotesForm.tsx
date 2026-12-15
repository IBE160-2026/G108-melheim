"use client";

import type { FormEvent, Ref } from "react";
import { LockIcon, WarningIcon } from "@/components/ui/Icons";
import { Notice } from "@/components/ui/Notice";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { FilePicker } from "@/components/ui/FilePicker";
import { SegmentedChoice } from "@/components/ui/SegmentedChoice";
import { SelectField } from "@/components/ui/SelectField";
import { TextAreaField } from "@/components/ui/TextAreaField";
import { TextField } from "@/components/ui/TextField";
import type { Lang } from "./api";
import {
  formatFileSize,
  languageOptions,
  limitsHints,
  nameHints,
  privacyTextFor,
  privacyTitle,
  type AddNotesErrors,
  type AddNotesValues,
  type NotesMode,
} from "./addNotesState";
import styles from "./AddNotesForm.module.css";

export type AddNotesFormProps = {
  values: AddNotesValues;
  errors: AddNotesErrors;
  busy: boolean;
  /** The chosen PDF. Kept when the student switches to pasted text and back. */
  file: File | null;
  /** `null` until `GET /api/mode` has answered. */
  aiMode: boolean | null;
  nameRef?: Ref<HTMLInputElement>;
  textRef?: Ref<HTMLTextAreaElement>;
  fileRef?: Ref<HTMLInputElement>;
  onChange: (field: keyof AddNotesValues, value: string) => void;
  onFile: (file: File | null) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
};

const modeOptions = [
  { value: "pdf", label: "PDF" },
  { value: "text", label: "Lim inn tekst" },
] as const;

/** The add-notes form as plain markup; AddNotesView owns the state. */
export function AddNotesForm({
  values,
  errors,
  busy,
  file,
  aiMode,
  nameRef,
  textRef,
  fileRef,
  onChange,
  onFile,
  onSubmit,
}: AddNotesFormProps) {
  const privacy = privacyTextFor(aiMode);
  return (
    // noValidate and method="post": the server checks the rules, and a submit
    // before the page script has loaded never puts the notes in the address.
    <form className={styles.form} method="post" onSubmit={onSubmit} noValidate>
      <SegmentedChoice<NotesMode>
        legend="Hvordan vil du legge til notatene?"
        name="mode"
        options={modeOptions}
        value={values.mode}
        onChange={(mode) => onChange("mode", mode)}
      />
      <TextField
        ref={nameRef}
        label="Navn på studiesettet"
        name="name"
        autoComplete="off"
        hint={nameHints[values.mode]}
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
      {values.mode === "pdf" ? (
        <FilePicker
          label="PDF-fil"
          name="file"
          accept=".pdf"
          chosen={file ? { name: file.name, size: formatFileSize(file.size) } : null}
          hint={limitsHints.pdf}
          error={errors.file}
          inputRef={fileRef}
          onChoose={onFile}
        />
      ) : (
        <TextAreaField
          ref={textRef}
          label="Notatene dine"
          name="text"
          hint={limitsHints.text}
          value={values.text}
          error={errors.text}
          onChange={(event) => onChange("text", event.target.value)}
        />
      )}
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
