"use client";

import { useId, type Ref, type TextareaHTMLAttributes } from "react";
import { WarningIcon } from "@/components/ui/Icons";
import styles from "./TextField.module.css";
import areaStyles from "./TextAreaField.module.css";

type TextAreaFieldProps = Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, "className" | "id"> & {
  label: string;
  hint?: string;
  /** Error lines, each on its own row; sets aria-invalid and the rose border. */
  error?: readonly string[] | null;
  ref?: Ref<HTMLTextAreaElement>;
};

/**
 * A text area with the same label, hint and error pattern as `TextField`
 * (DESIGN.md, Field + error). At least 240 px tall and resizable.
 */
export function TextAreaField({
  label,
  hint,
  error,
  ref,
  "aria-describedby": extraDescribedBy,
  ...areaProps
}: TextAreaFieldProps) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [error ? errorId : null, hint ? hintId : null, extraDescribedBy]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={`${styles.box} ${error ? styles.boxError : ""}`}>
        <textarea
          {...areaProps}
          ref={ref}
          id={id}
          className={`${styles.input} ${areaStyles.area}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
        />
      </div>
      {error ? (
        <div id={errorId} className={styles.error}>
          <WarningIcon />
          <span className={styles.errorLines}>
            {error.map((line, index) => (
              <span key={index}>{line}</span>
            ))}
          </span>
        </div>
      ) : null}
      {hint ? (
        <p id={hintId} className={styles.hint}>
          {hint}
        </p>
      ) : null}
    </div>
  );
}
