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
      className={styles.button}
      aria-disabled={busy ? true : undefined}
      onClick={handleClick}
    >
      {busy && busyLabel ? busyLabel : children}
    </button>
  );
}
