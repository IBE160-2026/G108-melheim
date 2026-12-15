import type { KeyboardEvent, Ref } from "react";
import { CheckIcon, CloseIcon } from "@/components/ui/Icons";
import type { OptionState } from "./quizState";
import styles from "./QuizOption.module.css";

const LETTERS = ["A", "B", "C"];

/**
 * One answer option (DESIGN.md `quiz-option`). A native button that locks with
 * `aria-disabled` (never `disabled`), so focus stays on the picked option. The letter chip is
 * decoration; right and wrong are also said in words on a second line. The text carries the
 * set's language.
 */
export function QuizOption({
  letterIndex,
  text,
  lang,
  state,
  note,
  onPick,
  onKeyDown,
  buttonRef,
}: {
  letterIndex: number;
  text: string;
  lang: string;
  state: OptionState;
  /** «Feil – ditt svar», «Riktig svar», «Riktig – ditt svar» or null. */
  note: string | null;
  onPick: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => void;
  buttonRef?: Ref<HTMLButtonElement>;
}) {
  const locked = state !== "rest";
  return (
    <button
      ref={buttonRef}
      type="button"
      className={`${styles.option} ${styles[state]}`}
      aria-disabled={locked ? true : undefined}
      onClick={onPick}
      onKeyDown={onKeyDown}
    >
      <span className={styles.chip} aria-hidden="true">
        {state === "right" ? (
          <CheckIcon size={20} />
        ) : state === "wrong" ? (
          <CloseIcon size={20} />
        ) : (
          (LETTERS[letterIndex] ?? String(letterIndex + 1))
        )}
      </span>
      <span className={styles.body}>
        <span className={styles.text} lang={lang}>
          {text}
        </span>
        {note ? <span className={styles.note}>{note}</span> : null}
      </span>
    </button>
  );
}
