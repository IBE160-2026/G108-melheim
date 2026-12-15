"use client";

import { useId, type ChangeEvent, type Ref } from "react";
import { DocumentIcon, WarningIcon } from "@/components/ui/Icons";
import { UtilityButton } from "@/components/ui/UtilityButton";
import styles from "./FilePicker.module.css";
import fieldStyles from "./TextField.module.css";

type FilePickerProps = {
  label: string;
  name: string;
  accept: string;
  /** The chosen file's name and size text, or null while none is chosen. */
  chosen: { name: string; size: string } | null;
  hint?: string;
  /** Error lines from the server, each on its own row. */
  error?: readonly string[] | null;
  inputRef?: Ref<HTMLInputElement>;
  onChoose: (file: File | null) => void;
};

/**
 * PDF picker (DESIGN.md): a native file input drawn as a 72 px field with a file icon,
 * the chosen file's name and size, and a «Bytt» button that reopens the file dialog. The
 * native input stays in the page and in the tab order; the button is a mouse and touch aid.
 */
export function FilePicker({
  label,
  name,
  accept,
  chosen,
  hint,
  error,
  inputRef,
  onChoose,
}: FilePickerProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const sizeId = `${id}-size`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ");

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    onChoose(event.target.files?.[0] ?? null);
  }

  return (
    <div className={fieldStyles.field}>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
      </label>
      <div className={`${styles.box} ${error ? styles.boxError : ""}`}>
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="file"
          accept={accept}
          className={styles.native}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            [describedBy, chosen ? sizeId : null].filter(Boolean).join(" ") || undefined
          }
          onChange={handleChange}
        />
        <span className={styles.icon} aria-hidden="true">
          <DocumentIcon size={28} />
        </span>
        {chosen ? (
          <span className={styles.info}>
            <span className={styles.fileName}>{chosen.name}</span>
            <span id={sizeId} className={styles.size}>
              {chosen.size}
            </span>
          </span>
        ) : (
          <span className={styles.info}>
            <span className={styles.empty}>Ingen fil valgt</span>
          </span>
        )}
        {/* The input is the keyboard and screen reader control; this button is the mouse target. */}
        <UtilityButton
          tabIndex={-1}
          aria-hidden="true"
          onClick={() => document.getElementById(id)?.click()}
        >
          {chosen ? "Bytt" : "Velg fil"}
        </UtilityButton>
      </div>
      {error ? (
        <p id={errorId} className={fieldStyles.error}>
          <WarningIcon />
          <span className={fieldStyles.errorLines}>
            {error.map((line, index) => (
              <span key={index}>{line}</span>
            ))}
          </span>
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className={fieldStyles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
