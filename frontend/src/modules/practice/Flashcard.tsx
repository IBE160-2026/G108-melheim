import { useId, type Ref } from "react";
import { TurnIcon } from "@/components/ui/Icons";
import { EvidenceCard } from "./EvidenceCard";
import styles from "./Flashcard.module.css";

type FlashcardProps = {
  setName: string;
  /** The card's number, 1-based, shown top right on the front. */
  number: number;
  /** «Kort 3 av 15»: the front button's description. */
  progress: string;
  question: string;
  answer: string;
  quote: string;
  pageNo: number | null;
  /** `nb`, `nn` or `en`: the set's language, for question, answer and quote. */
  lang: string;
  turned: boolean;
  onTurn: () => void;
  frontRef: Ref<HTMLButtonElement>;
  answerRef: Ref<HTMLDivElement>;
};

/**
 * One flashcard (FR-21, DESIGN.md `flashcard-front` and `flashcard-back`). The front is a
 * single native button named by the question and described by the progress and «Snu kortet»,
 * with nothing focusable inside. It turns one way: the back shows the question small, the
 * answer and the evidence card. The 300 ms turn is an animation of the back, off when the
 * student asks for reduced motion.
 */
export function Flashcard({
  setName,
  number,
  progress,
  question,
  answer,
  quote,
  pageNo,
  lang,
  turned,
  onTurn,
  frontRef,
  answerRef,
}: FlashcardProps) {
  const id = useId();
  const questionId = `${id}-q`;
  const progressId = `${id}-p`;
  const hintId = `${id}-h`;

  if (turned) {
    return (
      <>
        <div className={styles.back}>
          <p className={styles.smallQuestion} lang={lang}>
            {question}
          </p>
          <div ref={answerRef} tabIndex={-1} className={styles.answer} lang={lang}>
            {answer}
          </div>
        </div>
        <EvidenceCard quote={quote} pageNo={pageNo} lang={lang} />
      </>
    );
  }

  return (
    <>
      {/* The decoration is a sibling layer over the button (pointer events pass through), so the
          button's visible text is only the question and its name matches it (WCAG 2.5.3). */}
      <div className={styles.frontWrap}>
        <button
          ref={frontRef}
          type="button"
          className={styles.front}
          aria-labelledby={questionId}
          aria-describedby={`${progressId} ${hintId}`}
          onClick={onTurn}
          onKeyDown={(event) => {
            // A held Enter must not click again.
            if (event.repeat) event.preventDefault();
          }}
        >
          <span id={questionId} className={styles.question} lang={lang}>
            {question}
          </span>
        </button>
        <div className={styles.decor} aria-hidden="true">
          <div className={styles.corner}>
            <span className={styles.setName}>{setName}</span>
            <span className={styles.number}>{number}</span>
          </div>
          <div className={styles.hint}>
            <span className={styles.turn}>
              <TurnIcon size={22} />
              Snu kortet
            </span>
            <span className={styles.press}>Trykk på kortet</span>
            <span className={styles.pressHover}>
              Trykk på kortet eller <kbd className={styles.key}>Space</kbd>
            </span>
            <span className={styles.later}>Neste kommer når du har sett svaret.</span>
          </div>
        </div>
      </div>
      {/* What a screen reader hears after the name: the progress, then «Snu kortet». */}
      <span id={progressId} hidden>
        {progress}
      </span>
      <span id={hintId} hidden>
        Snu kortet
      </span>
    </>
  );
}
