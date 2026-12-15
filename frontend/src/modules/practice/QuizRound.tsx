"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { HudPods } from "@/components/ui/HudPods";
import { useProgress } from "@/modules/progress/useProgress";
import { CloseIcon } from "@/components/ui/Icons";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { GenerationLabel } from "@/components/ui/generation-label/GenerationLabel";
import type { SetDetail } from "@/modules/study_sets/api";
import { completeQuiz, type CompletionResult } from "./api";
import { EvidenceCard } from "./EvidenceCard";
import { ignoreRepeat } from "./FlashcardRound";
import { LevelTrack } from "./LevelTrack";
import { QuizOption } from "./QuizOption";
import {
  feedbackText,
  isLastQuestion,
  nextLabel,
  nextQuestion,
  optionNote,
  optionState,
  pick,
  progressText,
  startQuiz,
  type QuizPosition,
} from "./quizState";
import { newAttemptId, sendCompletion } from "./roundState";
import styles from "./QuizRound.module.css";

type QuizRoundProps = {
  detail: SetDetail;
  /** The quiz is scored and stored: the end screen shows. */
  onDone: (result: CompletionResult) => void;
  /** The server says the set is gone (`not_found`) or still being made (`not_ready`). */
  onGone: (reason: "not_found" | "not_ready") => void;
  /** The student chose «Avslutt» in the leave dialog. */
  onLeave: () => void;
  /** «Ta quizen igjen» after `answers_mismatch`: a new attempt from question 1. */
  onRetake: () => void;
};

/**
 * A quiz (Stories 3.2 and 3.3): the questions in set order, three options in the stored order,
 * instant right or wrong from `correct_index`, the evidence card after the pick. The picks stay
 * in page state until «Se resultatet» sends them in one `POST` with the `attempt_id` made at the
 * start; a retry after a lost connection sends the same id and answers, so XP is never given
 * twice. Reload and browser back simply leave the quiz (UX-DR51). The page never reshuffles
 * items or options (AD-2, AD-7); the server scores.
 */
export function QuizRound({ detail, onDone, onGone, onLeave, onRetake }: QuizRoundProps) {
  const total = detail.items.length;
  const [position, setPosition] = useState<QuizPosition>(startQuiz);
  const [picks, setPicks] = useState<number[]>([]);
  const [leaving, setLeaving] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [mismatch, setMismatch] = useState(false);
  const [attemptId] = useState(newAttemptId);
  // The XP pod shows the value from the start of the quiz; it does not change (UX-DR12).
  const startProgress = useProgress();
  const sending = useRef(false);
  const retryRef = useRef<HTMLDivElement>(null);
  const failed = message !== "";
  // Set at the first pick of a question, before React re-renders, so a fast second press is ignored.
  const answeredRef = useRef(false);
  const questionId = useId();

  const item = detail.items[position.index];
  const answered = position.picked !== null;
  const marks = picks.map((choice, i) => choice === detail.items[i]?.correct_index);

  // Focus: the question on each new question. After a pick it stays on the picked option.
  useEffect(() => {
    questionRef.current?.focus();
  }, [position.index]);

  // After a failed send: focus «Prøv igjen» (or «Ta quizen igjen» after a mismatch).
  useEffect(() => {
    if (failed && !leaving) retryRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [failed, leaving]);

  async function finish() {
    if (sending.current) return;
    sending.current = true;
    setSaving(true);
    setMessage("");
    const answers = detail.items.map((it, i) => ({ item_id: it.id, picked_index: picks[i] }));
    const outcome = await sendCompletion(attemptId, (id) => completeQuiz(detail.id, id, answers));
    sending.current = false;
    setSaving(false);
    switch (outcome.kind) {
      case "done":
        onDone(outcome.result);
        break;
      case "failed":
        setMismatch(outcome.code === "answers_mismatch");
        setMessage(outcome.message);
        break;
      case "not_found":
      case "not_ready":
        onGone(outcome.kind);
        break;
      case "logged_out":
        break;
    }
  }

  function handlePick(option: number) {
    // The first pick locks the question; later presses (also double clicks) do nothing.
    if (answeredRef.current || position.picked !== null) return;
    answeredRef.current = true;
    setPosition(pick(position, option));
    setPicks((current) => [...current, option]);
  }

  function handleNext() {
    if (!answered) return;
    if (isLastQuestion(position, total)) {
      void finish();
      return;
    }
    answeredRef.current = false;
    setPosition(nextQuestion(position, total));
  }

  return (
    <>
      <div className={styles.quiz}>
        {/* The page heading for screen readers; the question is the visible heading. */}
        <h1 className={styles.srOnly}>{detail.name}</h1>
        <div className={styles.top}>
          <button
            ref={closeRef}
            type="button"
            className={styles.close}
            aria-label="Avslutt runden"
            aria-disabled={saving ? true : undefined}
            onClick={() => {
              // While the completion is on its way the quiz cannot be left.
              if (!saving) setLeaving(true);
            }}
          >
            <CloseIcon size={24} />
          </button>
          <p className={styles.progress}>{progressText(position, total)}</p>
          <HudPods progress={startProgress} show={["xp"]} />
        </div>
        <LevelTrack total={total} marks={marks} />
        <GenerationLabel cause={detail.cause} />
        <h2 ref={questionRef} tabIndex={-1} id={questionId} className={styles.question}>
          <span className={styles.srOnly}>{progressText(position, total)}: </span>
          <span lang={detail.lang}>{item.question}</span>
        </h2>
        {answered ? null : (
          <p className={styles.hint}>Velg ett svar. Du kan ikke endre det etterpå.</p>
        )}
        <div role="group" aria-labelledby={questionId} className={styles.options}>
          {item.options.map((text, i) => (
            <QuizOption
              key={i}
              letterIndex={i}
              text={text}
              lang={detail.lang}
              state={optionState(position, i, item.correct_index)}
              note={optionNote(position, i, item.correct_index)}
              onPick={() => handlePick(i)}
              onKeyDown={ignoreRepeat}
            />
          ))}
        </div>
        {/* In the page from the start, so a screen reader announces the text when it appears. */}
        <p aria-live="polite" className={styles.srOnly}>
          {feedbackText(position, item.correct_index, item.options[item.correct_index] ?? "")}
        </p>
        {answered ? (
          <>
            <EvidenceCard quote={item.quote} pageNo={item.page_no} lang={detail.lang} />
            {mismatch ? null : (
              <PrimaryButton
                busy={saving}
                busyLabel="Lagrer …"
                onClick={handleNext}
                onKeyDown={ignoreRepeat}
              >
                {nextLabel(position, total)}
              </PrimaryButton>
            )}
          </>
        ) : null}
        {/* In the page from the start, so a lost connection is announced. */}
        <div role="alert" className={styles.alert}>
          {message}
        </div>
        {failed ? (
          <div ref={retryRef}>
            {mismatch ? (
              <SecondaryButton onClick={onRetake}>Ta quizen igjen</SecondaryButton>
            ) : (
              <SecondaryButton onClick={() => void finish()}>Prøv igjen</SecondaryButton>
            )}
          </div>
        ) : null}
      </div>
      {leaving ? (
        <ConfirmDialog
          title="Avslutte runden?"
          body="Ingenting blir lagret. Neste gang starter du på spørsmål 1, og du får ingen XP for denne runden."
          cancelLabel="Fortsett"
          confirmLabel="Avslutt"
          confirmBusyLabel="Avslutter …"
          busy={false}
          onCancel={() => setLeaving(false)}
          onConfirm={() => {
            if (!sending.current) onLeave();
          }}
          opener={closeRef}
        />
      ) : null}
    </>
  );
}
