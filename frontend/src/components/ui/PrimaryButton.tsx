"use client";

import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from "react";
import styles from "./PrimaryButton.module.css";

type PrimaryButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  "className" | "disabled"
> & {
  children: ReactNode;
  /** While a request runs: shows `busyLabel`, sets aria-disabled and ignores presses. */
  busy?: boolean;
  busyLabel?: ReactNode;
  /** Colour variant. Use SecondaryButton and DangerButton instead of setting it. */
  tone?: "primary" | "secondary" | "danger";
};

/**
 * The primary pressable (DESIGN.md, `button-primary`): coin fill, edge outline
 * and a hard ink shadow. Busy uses aria-disabled, never the `disabled`
 * attribute, so focus stays on the button (EXPERIENCE.md, Pressable button).
 */
export function PrimaryButton({
  children,
  busy = false,
  busyLabel,
  tone = "primary",
  onClick,
  type = "button",
  ...buttonProps
}: PrimaryButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (busy) {
      // Also stops a submit button from sending the form a second time.
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  return (
    <button
      {...buttonProps}
      type={type}
      className={tone === "primary" ? styles.button : `${styles.button} ${styles[tone]}`}
      aria-disabled={busy ? true : undefined}
      onClick={handleClick}
    >
      {busy && busyLabel ? busyLabel : children}
    </button>
  );
}
