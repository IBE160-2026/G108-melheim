"use client";

import type { ButtonHTMLAttributes, MouseEvent } from "react";
import styles from "./UtilityButton.module.css";

type UtilityButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "disabled"> & {
  /** While a request runs: aria-disabled and presses are ignored (never `disabled`). */
  busy?: boolean;
};

/**
 * A minor control as a button (DESIGN.md, `button-utility`), such as
 * «Logg ut». Same look as UtilityLink: panel fill, 2 px `line` outline, no
 * shadow, at least 44 × 44 px.
 */
export function UtilityButton({
  busy = false,
  className,
  onClick,
  type = "button",
  ...buttonProps
}: UtilityButtonProps) {
  function handleClick(event: MouseEvent<HTMLButtonElement>) {
    if (busy) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  }

  return (
    <button
      {...buttonProps}
      type={type}
      className={`${styles.utility} ${className ?? ""}`}
      aria-disabled={busy ? true : undefined}
      onClick={handleClick}
    />
  );
}
