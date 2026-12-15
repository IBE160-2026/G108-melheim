"use client";

import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from "react";
import { WarningIcon } from "@/components/ui/Icons";
import styles from "./TextField.module.css";

type TextFieldProps = Omit<InputHTMLAttributes<HTMLInputElement>, "className" | "id"> & {
  label: string;
  /** Short rule shown under the field, tied to it with aria-describedby. */
  hint?: string;
  /** Error text from the server; sets aria-invalid and the rose border. */
  error?: string | null;
  /** A control inside the right end of the field (the password toggle). */
  trailing?: ReactNode;
  ref?: Ref<HTMLInputElement>;
};

/**
 * Text field with a visible label above, an optional hint and an error below
 * (DESIGN.md, Field + error). The error sits right under the field, before the
 * hint, with a warning icon and ink text, so it is never shown by colour alone.
 */
export function TextField({ label, hint, error, trailing, ref, ...inputProps }: TextFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [error ? errorId : null, hint ? hintId : null].filter(Boolean).join(" ");

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={`${styles.box} ${error ? styles.boxError : ""}`}>
        <input
          {...inputProps}
          ref={ref}
          id={id}
          className={styles.input}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
        />
        {trailing}
      </div>
      {error ? (
        <p id={errorId} className={styles.error}>
          <WarningIcon />
          <span>{error}</span>
        </p>
      ) : null}
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
