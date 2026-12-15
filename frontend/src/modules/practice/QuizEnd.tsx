"use client";

import { useEffect, useRef, useState } from "react";
import { FlagIcon } from "@/components/ui/Icons";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { SecondaryLink } from "@/components/ui/SecondaryLink";
import { getProgress } from "@/modules/progress/api";
import type { CompletionResult } from "./api";
import { LevelTrack } from "./LevelTrack";
import { Confetti } from "./RoundEnd";
import roundStyles from "./RoundEnd.module.css";
import styles from "./QuizEnd.module.css";

/** «1 riktig», «3 riktige». */
function rightText(n: number): string {
  return n === 1 ? "1 riktig" : `${n} riktige`;
}

/** The line under «+{xp} XP»; every number is from the server. */
export function rewardLine(result: CompletionResult, totalXp: number | null): string {
  // Over the daily limit the XP is not 10 per right answer, so the formula is left out.
  const capped = result.xp_earned === 0 && result.correct > 0;
  const parts: string[] = [];
  if (!capped) parts.push(`${rightText(result.correct)} × 10 XP`);
  if (totalXp !== null) parts.push(`totalt ${totalXp} XP`);
  return parts.join(" · ");
}

/**
 * The end screen of a quiz (FR-24, FR-25, UX-DR30): «Quiz fullført!» with focus, the score, the
 * reward tile, the checkpoint reached, «Til hjem» and «Ta quizen igjen». The score and XP come
 * from the completion answer and the total from `GET /api/progress`, called after the
 * completion succeeded; if that call fails the screen shows without the total. No generation
 * label and no pods (the streak comes in Story 3.4).
 */
export function QuizEnd({
  result,
  onRetake,
  focusHeading = true,
}: {
  result: CompletionResult;
  onRetake: () => void;
  /** Off in static markup tests; the browser always moves focus to the heading. */
  focusHeading?: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const [totalXp, setTotalXp] = useState<number | null>(null);
  useEffect(() => {
    if (focusHeading) heading.current?.focus();
  }, [focusHeading]);
  useEffect(() => {
    let current = true;
    getProgress()
      .then((progress) => {
        if (current) setTotalXp(progress.total_xp);
      })
      .catch(() => {
        // Without the total the screen still shows the result of this quiz.
      });
    return () => {
      current = false;
    };
  }, []);
  const capped = result.xp_earned === 0 && result.correct > 0;
  const line = rewardLine(result, totalXp);
  return (
    <div className={roundStyles.end}>
      <header className={roundStyles.head}>
        <Confetti className={styles.fall} />
        <span className={roundStyles.flag} aria-hidden="true">
          <FlagIcon size={72} />
        </span>
        <h1 ref={heading} tabIndex={-1} className={roundStyles.title}>
          Quiz fullført!
        </h1>
        <p className={styles.score}>
          {result.correct} av {result.total}
        </p>
      </header>
      <LevelTrack total={result.total} done={result.total} finished />
      <section className={styles.reward} aria-label="Belønning">
        <p className={styles.xp}>+{result.xp_earned} XP</p>
        {line ? <p className={styles.rewardLine}>{line}</p> : null}
      </section>
      {capped ? (
        <p className={roundStyles.note}>
          Du har allerede fått XP for denne quizen tre ganger i dag. Ny XP fra i morgen.
        </p>
      ) : null}
      <section className={roundStyles.checkpoint}>
        <span className={roundStyles.check} aria-hidden="true">
          <FlagIcon size={26} />
        </span>
        <p className={roundStyles.checkText}>Sjekkpunkt nådd: i dag teller for rekken.</p>
      </section>
      <PrimaryButton onClick={onRetake}>Ta quizen igjen</PrimaryButton>
      <SecondaryLink href="/">Til hjem</SecondaryLink>
    </div>
  );
}
