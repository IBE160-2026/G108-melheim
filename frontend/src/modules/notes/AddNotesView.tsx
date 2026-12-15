"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BackLink } from "@/components/ui/BackLink";
import { createStudySet, getMode } from "./api";
import { AddNotesForm } from "./AddNotesForm";
import {
  emptyValues,
  errorsFor,
  firstErrorField,
  noErrors,
  type AddNotesErrors,
  type AddNotesValues,
} from "./addNotesState";
import styles from "./AddNotesView.module.css";

/** The /legg-til screen (FR-6, FR-7, FR-8): paste notes and make a study set. */
export function AddNotesView() {
  const router = useRouter();
  const [values, setValues] = useState<AddNotesValues>(emptyValues);
  const [errors, setErrors] = useState<AddNotesErrors>(noErrors);
  const [busy, setBusy] = useState(false);
  const [aiMode, setAiMode] = useState<boolean | null>(null);
  // Counts answered errors, so focus moves again even when the same field fails twice.
  const [errorRound, setErrorRound] = useState(0);
  // A ref, not state: a second press in the same tick must already see "busy" (NFR-11).
  const sending = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    let active = true;
    getMode()
      .then((mode) => active && setAiMode(mode.ai_mode))
      // If the mode cannot be read, show the stricter AI text rather than none.
      .catch(() => active && setAiMode(true));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (errorRound === 0) return;
    const field = firstErrorField(errors);
    if (field === "name") nameRef.current?.focus();
    if (field === "text") textRef.current?.focus();
  }, [errorRound, errors]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    sending.current = true;
    setBusy(true);
    setErrors(noErrors);
    try {
      const created = await createStudySet(values);
      // Stay busy while the browser moves on, so a double click makes no second set.
      router.push(`/studiesett/${created.id}`);
    } catch (error) {
      // The name and language stay; so does the text, so nothing has to be pasted again.
      setErrors(errorsFor(error));
      setErrorRound((round) => round + 1);
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <div className={styles.view}>
      <BackLink />
      <h1 className={styles.title}>Legg til notater</h1>
      <AddNotesForm
        values={values}
        errors={errors}
        busy={busy}
        aiMode={aiMode}
        nameRef={nameRef}
        textRef={textRef}
        onChange={(field, value) => setValues((current) => ({ ...current, [field]: value }))}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
