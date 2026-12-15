"use client";

import { useEffect, useRef, useState, type KeyboardEvent, type Ref } from "react";
import { HudPods, type PodNumbers } from "@/components/ui/HudPods";
import { useProgress } from "@/modules/progress/useProgress";
import { CloseIcon } from "@/components/ui/Icons";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryButton } from "@/components/ui/SecondaryButton";
import { GenerationLabel } from "@/components/ui/generation-label/GenerationLabel";
import type { SetDetail } from "@/modules/study_sets/api";
import { completeRound, type CompletionResult } from "./api";
import { Flashcard } from "./Flashcard";
import { LevelTrack } from "./LevelTrack";
import {
  newAttemptId,
  next,
  nextLabel,
  nodesDone,
  progressText,
  sendCompletion,
  startPosition,
  turn,
  type RoundPosition,
} from "./roundState";
import styles from "./FlashcardRound.module.css";

/** A held key must not turn or go on over several cards: only the first press counts. */
export function ignoreRepeat(event: KeyboardEvent<HTMLElement>) {
  if (event.repeat) event.preventDefault();
}

type RoundBodyProps = {
  detail: SetDetail;
  position: RoundPosition;
  saving: boolean;
  /** The message under the button after a failed completion, or empty. */
  message: string;
  failed: boolean;
  onClose: () => void;
  onTurn: () => void;
  onNext: () => void;
  onRetry: () => void;
  closeRef: Ref<HTMLButtonElement>;
  frontRef: Ref<HTMLButtonElement>;
  answerRef: Ref<HTMLDivElement>;
  retryRef: Ref<HTMLDivElement>;
  /** For the streak pod (frozen at the start of the round); `null` shows none. */
  progress?: PodNumbers | null;
};

/**
 * What a card in the round looks like (FR-21, UX-DR24): the close button, «Kort {i} av {n}»,
 * the level track, the generation label and the card. «Neste kort» is in the page only after
 * the turn. The container under «Fullfør runden» is always in the page, so a lost connection
 * is announced.
 */
export function RoundBody({
  detail,
  position,
  saving,
  message,
  failed,
  onClose,
  onTurn,
  onNext,
  onRetry,
  closeRef,
  frontRef,
  answerRef,
  retryRef,
  progress = null,
}: RoundBodyProps) {
  const total = detail.items.length;
  const item = detail.items[position.index];
  const progressLabel = progressText(position, total);
  return (
    <div className={styles.round}>
      {/* The page heading for screen readers; the card carries the visible content. */}
      <h1 className={styles.srOnly}>{detail.name}</h1>
      <div className={styles.top}>
        <button
          ref={closeRef}
          type="button"
          className={styles.close}
          aria-label="Avslutt runden"
          aria-disabled={saving ? true : undefined}
          onClick={() => {
            // While the completion is on its way the round cannot be left.
            if (!saving) onClose();
          }}
        >
          <CloseIcon size={24} />
        </button>
        <p className={styles.progress}>{progressLabel}</p>
        <HudPods progress={progress} show={["streak"]} />
      </div>
      <LevelTrack total={total} done={nodesDone(position, total, false)} />
      <GenerationLabel cause={detail.cause} />
      <Flashcard
        setName={detail.name}
        number={position.index + 1}
        progress={progressLabel}
        question={item.question}
        answer={item.options[item.correct_index]}
        quote={item.quote}
        pageNo={item.page_no}
        lang={detail.lang}
        turned={position.turned}
        onTurn={onTurn}
        frontRef={frontRef}
        answerRef={answerRef}
      />
      {position.turned ? (
        <PrimaryButton busy={saving} busyLabel="Lagrer …" onClick={onNext} onKeyDown={ignoreRepeat}>
          {nextLabel(position, total)}
        </PrimaryButton>
      ) : null}
      <div role="alert" className={styles.alert}>
        {message}
      </div>
      {failed ? (
        <div ref={retryRef}>
          <SecondaryButton onClick={onRetry}>Prøv igjen</SecondaryButton>
        </div>
      ) : null}
    </div>
  );
}

type FlashcardRoundProps = {
  detail: SetDetail;
  /** The round is over and stored: the end screen shows. */
  onDone: (result: CompletionResult) => void;
  /** The server says the set is gone (`not_found`) or still being made (`not_ready`). */
  onGone: (reason: "not_found" | "not_ready") => void;
  /** The student chose «Avslutt» in the leave dialog. */
  onLeave: () => void;
};

/**
 * A flashcard round (Story 3.1): the cards in set order, then one completion `POST` with the
 * `attempt_id` made when the round started. A retry after a lost connection sends the same id,
 * so it never counts twice. Reload and browser back simply leave the round (UX-DR51): nothing
 * is stored, and no dialog opens.
 */
export function FlashcardRound({ detail, onDone, onGone, onLeave }: FlashcardRoundProps) {
  const total = detail.items.length;
  const [position, setPosition] = useState<RoundPosition>(startPosition);
  const [leaving, setLeaving] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [attemptId] = useState(newAttemptId);
  // The streak pod shows the value from the start of the round; it does not change (UX-DR12).
  const startProgress = useProgress();
  const closeRef = useRef<HTMLButtonElement>(null);
  const frontRef = useRef<HTMLButtonElement>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const retryRef = useRef<HTMLDivElement>(null);
  const sending = useRef(false);
  const failed = message !== "";

  // Focus: the front button on a new card, the answer text after the turn (UX-DR25).
  useEffect(() => {
    if (position.turned) answerRef.current?.focus();
    else frontRef.current?.focus();
  }, [position]);

  // After a failed send: focus «Prøv igjen».
  useEffect(() => {
    if (failed && !leaving) retryRef.current?.querySelector<HTMLElement>("button")?.focus();
  }, [failed, leaving]);

  async function finish() {
    if (sending.current) return;
    sending.current = true;
    setSaving(true);
    setMessage("");
    const outcome = await sendCompletion(attemptId, (id) => completeRound(detail.id, id));
    sending.current = false;
    setSaving(false);
    switch (outcome.kind) {
      case "done":
        onDone(outcome.result);
        break;
      case "failed":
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

  function handleNext() {
    if (position.index >= total - 1) {
      void finish();
      return;
    }
    setPosition((current) => next(current, total));
  }

  return (
    <>
      <RoundBody
        detail={detail}
        position={position}
        saving={saving}
        message={message}
        failed={failed}
        onClose={() => setLeaving(true)}
        onTurn={() => setPosition(turn)}
        onNext={handleNext}
        onRetry={() => void finish()}
        closeRef={closeRef}
        frontRef={frontRef}
        answerRef={answerRef}
        retryRef={retryRef}
        progress={startProgress}
      />
      {leaving ? (
        <ConfirmDialog
          title="Avslutte runden?"
          body="Ingenting blir lagret. Neste gang starter du på kort 1."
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
