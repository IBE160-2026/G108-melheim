import { useEffect, useRef } from "react";
import { FlagIcon } from "@/components/ui/Icons";
import { PrimaryLink } from "@/components/ui/PrimaryLink";
import { SecondaryLink } from "@/components/ui/SecondaryLink";
import { StreakResult } from "@/modules/progress/StreakResult";
import { useProgress } from "@/modules/progress/useProgress";
import { LevelTrack } from "./LevelTrack";
import styles from "./RoundEnd.module.css";

/** Static confetti around the header (DESIGN.md `reward`): shapes in game colours, no motion. */
export function Confetti({ className }: { className?: string }) {
  const pieces = [
    { x: 8, y: 14, kind: "square", color: "mint", turn: 20 },
    { x: 88, y: 8, kind: "bar", color: "flame", turn: -30 },
    { x: 20, y: 62, kind: "bar", color: "coin", turn: 40 },
    { x: 80, y: 56, kind: "square", color: "ink", turn: -15 },
    { x: 6, y: 90, kind: "square", color: "rose", turn: 35 },
    { x: 94, y: 88, kind: "square", color: "mint", turn: -25 },
    { x: 32, y: 4, kind: "square", color: "flame", turn: -25 },
    { x: 66, y: 6, kind: "bar", color: "mint", turn: 15 },
  ] as const;
  return (
    <div className={`${styles.confetti} ${className ?? ""}`.trim()} aria-hidden="true">
      {pieces.map((p) => (
        <span
          key={`${p.x}-${p.y}`}
          className={`${styles.piece} ${p.kind === "bar" ? styles.bar : styles.square}`}
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            background: `var(--color-${p.color})`,
            transform: `rotate(${p.turn}deg)`,
          }}
        />
      ))}
    </div>
  );
}

/**
 * The end screen of a flashcard round (FR-22, UX-DR27): «Runden er ferdig!» with focus, the
 * full level track, the checkpoint reached, the note about XP and «Ta quizen» and «Til hjem». No
 * generation label and no HUD. After the completion succeeded it calls `GET /api/progress` for the
 * streak and shows «+1» only when `firstToday` is true (Story 3.4).
 */
export function RoundEnd({
  id,
  name,
  total,
  firstToday = false,
  focusHeading = true,
}: {
  /** The study set's id, for «Ta quizen». */
  id: string;
  name: string;
  total: number;
  /** `CompletionResult.first_today`: true when this round made today a counting day. */
  firstToday?: boolean;
  /** Off in static markup tests; the browser always moves focus to the heading. */
  focusHeading?: boolean;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const progress = useProgress();
  useEffect(() => {
    if (focusHeading) heading.current?.focus();
  }, [focusHeading]);
  return (
    <div className={styles.end}>
      <header className={styles.head}>
        <Confetti />
        <span className={styles.flag} aria-hidden="true">
          <FlagIcon size={72} />
        </span>
        <h1 ref={heading} tabIndex={-1} className={styles.title}>
          Runden er ferdig!
        </h1>
        <p className={styles.meta}>
          {name} · {total} av {total} kort
        </p>
      </header>
      <LevelTrack total={total} done={total} finished />
      {progress ? <StreakResult streak={progress.streak} firstToday={firstToday} /> : null}
      <section className={styles.checkpoint}>
        <span className={styles.check} aria-hidden="true">
          <FlagIcon size={26} />
        </span>
        <p className={styles.checkText}>Sjekkpunkt nådd: i dag teller for rekken.</p>
      </section>
      <p className={styles.note}>
        Kortrunder gir ingen XP. Ta quizen for å samle XP på de samme kortene.
      </p>
      <PrimaryLink href={`/studiesett/${id}/quiz`}>Ta quizen</PrimaryLink>
      <SecondaryLink href="/">Til hjem</SecondaryLink>
    </div>
  );
}
