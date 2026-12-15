"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { CloseIcon } from "@/components/ui/Icons";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { GenerationLabel } from "@/components/ui/generation-label/GenerationLabel";
import type { SetDetail } from "@/modules/study_sets/api";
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
import styles from "./QuizRound.module.css";

type QuizRoundProps = {
  detail: SetDetail;
  /**
   * The student pressed «Se resultatet» after the last answer, with the option picked on each
   * question in set order. Story 3.3 sends these to the server; here the view only goes on.
   */
  onFinished: (picks: number[]) => void;
  /** The student chose «Avslutt» in the leave dialog. */
  onLeave: () => void;
};

/**
 * A quiz (Story 3.2): the questions in set order, three options in the stored order, instant
 * right or wrong from `correct_index`, the evidence card after the pick. Nothing is stored:
 * reload and browser back simply leave the quiz (UX-DR51), and the next load starts at question
 * 1. The page never reshuffles items or options (AD-2, AD-7).
 */
export function QuizRound({ detail, onFinished, onLeave }: QuizRoundProps) {
  const total = detail.items.length;
  const [position, setPosition] = useState<QuizPosition>(startQuiz);
  const [picks, setPicks] = useState<number[]>([]);
  const [leaving, setLeaving] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const questionRef = useRef<HTMLHeadingElement>(null);
  const finishing = useRef(false);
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
      if (finishing.current) return;
      finishing.current = true;
      onFinished(picks);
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
            onClick={() => setLeaving(true)}
          >
            <CloseIcon size={24} />
          </button>
          <p className={styles.progress}>{progressText(position, total)}</p>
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
            <PrimaryButton onClick={handleNext} onKeyDown={ignoreRepeat}>
              {nextLabel(position, total)}
            </PrimaryButton>
          </>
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
          onConfirm={onLeave}
          opener={closeRef}
        />
      ) : null}
    </>
  );
}
