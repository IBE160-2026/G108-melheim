"use client";

import type { ComponentProps } from "react";
import { EyeIcon, EyeOffIcon } from "@/components/ui/Icons";
import { TextField } from "@/components/ui/TextField";
import styles from "./PasswordField.module.css";

type PasswordFieldProps = Omit<ComponentProps<typeof TextField>, "type" | "trailing"> & {
  /** Controlled by the form, so it can hide the password again after submit. */
  visible: boolean;
  onVisibleChange: (visible: boolean) => void;
};

/**
 * Password field with the show/hide toggle (EXPERIENCE.md, Password toggle):
 * a 44 × 44 px button inside the right end whose name swaps between
 * «Vis passord» and «Skjul passord». Focus stays on it when pressed.
 */
export function PasswordField({ visible, onVisibleChange, ...fieldProps }: PasswordFieldProps) {
  return (
    <TextField
      {...fieldProps}
      type={visible ? "text" : "password"}
      trailing={
        <button
          type="button"
          className={styles.toggle}
          aria-label={visible ? "Skjul passord" : "Vis passord"}
          onClick={() => onVisibleChange(!visible)}
        >
          {visible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
    />
  );
}
