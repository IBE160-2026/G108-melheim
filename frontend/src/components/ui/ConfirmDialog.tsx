"use client";

import { useEffect, useId, useRef, type ReactNode, type RefObject } from "react";
import { WarningIcon } from "./Icons";
import { DangerButton } from "./DangerButton";
import { SecondaryButton } from "./SecondaryButton";
import { openModal, returnFocus, type Focusable } from "./dialogFocus";
import styles from "./ConfirmDialog.module.css";

type ConfirmDialogProps = {
  title: string;
  /** The sentence under the title. */
  body: string;
  /** The inner box about what the student keeps. */
  keeps?: ReactNode;
  cancelLabel: string;
  confirmLabel: string;
  confirmBusyLabel: string;
  /** While the confirmed action runs: «Slett» is aria-disabled and acts once. */
  busy: boolean;
  /** An error from the action, shown inside the dialog. */
  error?: string | null;
  onCancel: () => void;
  onConfirm: () => void;
  /** What had focus before the dialog opened; it gets focus back on close. */
  opener: RefObject<Focusable | null>;
};

/**
 * A modal confirm dialog on the native `<dialog>` (DESIGN.md `dialog`, UX-DR29). Render it
 * only while it is open: it opens with `showModal()` on mount, focus starts on the cancel
 * button, Esc cancels (not while busy) and focus returns to `opener` when it unmounts.
 */
export function ConfirmDialog({
  title,
  body,
  keeps,
  cancelLabel,
  confirmLabel,
  confirmBusyLabel,
  busy,
  error,
  onCancel,
  onConfirm,
  opener,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const bodyId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    const cancel = dialog?.querySelector<HTMLElement>("[data-safe]");
    const back = opener.current;
    if (dialog && cancel) openModal(dialog, cancel);
    return () => {
      dialog?.close();
      returnFocus(back);
    };
  }, [opener]);

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      aria-describedby={bodyId}
      onKeyDown={(event) => {
        // Keep Tab inside the dialog: from the last button to the first and back.
        if (event.key !== "Tab") return;
        const buttons = [...event.currentTarget.querySelectorAll<HTMLElement>("button")];
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        const active = document.activeElement as HTMLElement | null;
        const inside = active !== null && buttons.includes(active);
        if (!inside || (event.shiftKey && active === first)) {
          // Focus is on the dialog itself, or at the start going back.
          event.preventDefault();
          (event.shiftKey ? last : first).focus();
        } else if (!event.shiftKey && active === last) {
          event.preventDefault();
          first.focus();
        }
      }}
      onCancel={(event) => {
        // Esc: close through our own state, so the dialog and the page agree.
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <div className={styles.box}>
        <span className={styles.badge} aria-hidden="true">
          <WarningIcon size={30} />
        </span>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {/* Plain text: React escapes the set name (NFR-7). */}
        <p id={bodyId} className={styles.body}>
          {body}
        </p>
        {keeps ? <p className={styles.keeps}>{keeps}</p> : null}
        <div role="alert" className={styles.error}>
          {error}
        </div>
        <div className={styles.buttons}>
          <SecondaryButton
            data-safe="true"
            onClick={() => {
              // Like Esc: no cancel while the action runs, so a set is never deleted after «Avbryt».
              if (!busy) onCancel();
            }}
          >
            {cancelLabel}
          </SecondaryButton>
          <DangerButton busy={busy} busyLabel={confirmBusyLabel} onClick={onConfirm}>
            {confirmLabel}
          </DangerButton>
        </div>
      </div>
    </dialog>
  );
}
