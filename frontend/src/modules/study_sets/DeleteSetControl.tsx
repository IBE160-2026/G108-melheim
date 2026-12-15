"use client";

import { useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { UtilityButton } from "@/components/ui/UtilityButton";
import { ApiError, isNetworkError } from "@/lib/api/client";
import { errorText, networkErrorText } from "@/lib/errors";
import type { Progress } from "@/modules/progress/api";
import { streakText } from "@/modules/progress/hudText";
import { deleteStudySet } from "./api";
import { rememberDeletedName } from "./deletedName";
import styles from "./StudySetPage.module.css";

/** The dialog body (FR-29): the set, its notes and its cards go for good. */
export function deleteBodyText(name: string, itemCount: number): string {
  const cards = itemCount === 1 ? "kortet" : `de ${itemCount} kortene`;
  return `«${name}», notatene og ${cards} blir slettet for godt.`;
}

/**
 * The inner box of the dialog (FR-29): what stays. With the numbers from `GET /api/progress`
 * when they loaded; without them the short form.
 */
export function keepsText(progress: Progress | null): string {
  if (progress === null) return "Du beholder XP og rekken.";
  return `Du beholder XP og rekken. ${progress.total_xp} XP og ${streakText(progress.streak)} endres ikke.`;
}

type Props = {
  id: string;
  name: string;
  itemCount: number;
  progress?: Progress | null;
  /** Called after the delete worked, with the browser still on the set page. */
  onDeleted: () => void;
};

/**
 * «Slett studiesett» and its confirm dialog (FR-29, UX-DR29). «Slett» goes busy and sends
 * one request; a second press, or a set that is already gone, never shows a crash page.
 */
export function DeleteSetControl({ id, name, itemCount, progress = null, onDeleted }: Props) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const opener = useRef<HTMLButtonElement>(null);

  function close() {
    setOpen(false);
    setError(null);
  }

  async function confirm() {
    setBusy(true);
    setError(null);
    try {
      await deleteStudySet(id);
    } catch (caught) {
      // Gone already (a second tab, a double press): the end result is the one wanted.
      // 401: apiFetch is already sending the browser to the log-in page.
      if (caught instanceof ApiError && caught.status === 401) return;
      if (!(caught instanceof ApiError && caught.code === "not_found")) {
        setError(
          isNetworkError(caught)
            ? networkErrorText
            : errorText(caught instanceof ApiError ? caught.code : "server_error"),
        );
        setBusy(false);
        return;
      }
    }
    rememberDeletedName(name);
    onDeleted();
  }

  return (
    <>
      <div className={styles.quiet}>
        <UtilityButton
          ref={opener}
          onClick={() => {
            setOpen(true);
          }}
        >
          Slett studiesett
        </UtilityButton>
      </div>
      {open ? (
        <ConfirmDialog
          title="Slette studiesettet?"
          body={deleteBodyText(name, itemCount)}
          keeps={keepsText(progress)}
          cancelLabel="Avbryt"
          confirmLabel="Slett"
          confirmBusyLabel="Sletter …"
          busy={busy}
          error={error}
          onCancel={close}
          onConfirm={() => void confirm()}
          opener={opener}
        />
      ) : null}
    </>
  );
}
