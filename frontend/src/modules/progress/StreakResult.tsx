import { FlameIcon } from "@/components/ui/Icons";
import { streakLabel } from "./hudText";
import styles from "./StreakResult.module.css";

/**
 * The streak on an end screen (UX-DR32): the flame pod «{streak} dager på rad», the «+1» badge
 * only when this completion is the first of the Oslo day (`first_today`, from the completion
 * answer), and «Kom tilbake i morgen for dag {n+1}.». `{n+1}` is display arithmetic on the
 * number the server sent (AD-2). `badgeDelayMs` is 150 on the quiz, where the badge pops after
 * the XP tile, and 0 on a round, where it pops on its own.
 */
export function StreakResult({
  streak,
  firstToday,
  badgeDelayMs = 0,
}: {
  streak: number;
  firstToday: boolean;
  badgeDelayMs?: number;
}) {
  return (
    <section className={styles.streak} aria-label="Rekke">
      <div className={styles.row}>
        <span className={styles.pod}>
          <FlameIcon size={26} outline={streak === 0} />
          <span className={styles.number}>{streak}</span>{" "}
          <span className={styles.label}>{streakLabel(streak)}</span>
        </span>
        {firstToday && streak > 0 ? (
          <span className={styles.badge} style={{ animationDelay: `${badgeDelayMs}ms` }}>
            <span aria-hidden="true">+1</span>
            <span className={styles.srOnly}>Rekken gikk opp med 1.</span>
          </span>
        ) : null}
      </div>
      <p className={styles.next}>Kom tilbake i morgen for dag {streak + 1}.</p>
    </section>
  );
}
