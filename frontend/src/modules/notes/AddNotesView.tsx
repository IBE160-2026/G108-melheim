"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { BackLink } from "@/components/ui/BackLink";
import { HudPods } from "@/components/ui/HudPods";
import { ApiError } from "@/lib/api/client";
import { useProgress } from "@/modules/progress/useProgress";
import { createStudySet, getMode } from "./api";
import { browserStorage, clearKey, currentKey, shouldClearKey } from "./idempotencyKey";
import { AddNotesForm } from "./AddNotesForm";
import {
  emptyValues,
  errorsFor,
  fingerprint,
  MAX_PDF_BYTES,
  tooLargeErrors,
  firstErrorField,
  noErrors,
  noFileErrors,
  type AddNotesErrors,
  type AddNotesValues,
} from "./addNotesState";
import styles from "./AddNotesView.module.css";

/** The /legg-til screen (FR-6, FR-7, FR-8): paste notes and make a study set. */
export function AddNotesView() {
  const router = useRouter();
  const progress = useProgress();
  const [values, setValues] = useState<AddNotesValues>(emptyValues);
  const [errors, setErrors] = useState<AddNotesErrors>(noErrors);
  const [busy, setBusy] = useState(false);
  // The chosen PDF stays in state when the student switches to pasted text and back.
  const [file, setFile] = useState<File | null>(null);
  const [aiMode, setAiMode] = useState<boolean | null>(null);
  // Counts answered errors, so focus moves again even when the same field fails twice.
  const [errorRound, setErrorRound] = useState(0);
  // A ref, not state: a second press in the same tick must already see "busy" (NFR-11).
  const sending = useRef(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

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
    if (field === "file") fileRef.current?.focus();
    if (field === "text") textRef.current?.focus();
  }, [errorRound, errors]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending.current) return;
    if (values.mode === "pdf" && !file) {
      // Nothing to send: say so here, no request (the server checks the rest).
      setErrors(noFileErrors());
      setErrorRound((round) => round + 1);
      return;
    }
    if (values.mode === "pdf" && file && file.size > MAX_PDF_BYTES) {
      // The server refuses it too; a file past the proxy's limit never reaches it.
      setErrors(tooLargeErrors());
      setErrorRound((round) => round + 1);
      return;
    }
    sending.current = true;
    setBusy(true);
    setErrors(noErrors);
    try {
      // One key per submission, kept until the set exists, so a reload and a new submit
      // cannot make a second set (FR-15).
      const sent = {
        name: values.name,
        lang: values.lang,
        text: values.text,
        file: values.mode === "pdf" ? file : null,
        source: values.mode,
      };
      const created = await createStudySet(sent, currentKey(browserStorage(), fingerprint(sent)));
      clearKey(browserStorage());
      // Stay busy while the browser moves on, so a double click makes no second set.
      router.push(`/lager/${created.id}`);
    } catch (error) {
      // An answered 4xx saved nothing, so the next submit is a new request. A lost
      // response or a 5xx keeps the key, because the set may exist.
      if (error instanceof ApiError && shouldClearKey(error.status)) {
        clearKey(browserStorage());
      }
      // The name and language stay; so does the text, so nothing has to be pasted again.
      setErrors(errorsFor(error, values.mode));
      setErrorRound((round) => round + 1);
      sending.current = false;
      setBusy(false);
    }
  }

  return (
    <div className={styles.view}>
      <HudPods progress={progress} />
      <BackLink />
      <h1 className={styles.title}>Legg til notater</h1>
      <AddNotesForm
        values={values}
        errors={errors}
        busy={busy}
        file={file}
        aiMode={aiMode}
        nameRef={nameRef}
        textRef={textRef}
        fileRef={fileRef}
        onFile={setFile}
        onChange={(field, value) => {
          // Switching tab drops the old message, which belongs to the other input.
          if (field === "mode") setErrors(noErrors);
          setValues((current) => ({ ...current, [field]: value }));
        }}
        onSubmit={handleSubmit}
      />
    </div>
  );
}
