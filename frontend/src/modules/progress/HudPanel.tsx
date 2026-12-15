import { CoinIcon, FlagIcon, FlameIcon } from "@/components/ui/Icons";
import type { Progress } from "./api";
import { checkpointLine, hasNoActivity, hudSentence, streakLabel } from "./hudText";
import styles from "./HudPanel.module.css";

/**
 * The HUD panel on phone home (UX-DR11, FR-28): coin and XP, flame and «dager på rad», then the
 * checkpoint flag with one status line. Display only. Every number and icon is aria-hidden and
 * one visually hidden sentence says it all (not a live region: the values do not change while
 * the page is open). `hasSets` decides whether the first-step line shows.
 */
export function HudPanel({ progress, hasSets }: { progress: Progress; hasSets: boolean }) {
  const reached = progress.today_counted;
  return (
    <section className={styles.panel} aria-label="Din fremgang">
      <p className={styles.srOnly}>{hudSentence(progress)}</p>
      <div className={styles.numbers} aria-hidden="true">
        <div className={styles.stat}>
          <CoinIcon size={32} />
          <div>
            <p className={styles.number}>{progress.total_xp}</p>
            <p className={styles.caption}>XP totalt</p>
          </div>
        </div>
        <div className={styles.stat}>
          <FlameIcon size={32} outline={progress.streak === 0} />
          <div>
            <p className={styles.number}>{progress.streak}</p>
            <p className={styles.caption}>{streakLabel(progress.streak)}</p>
          </div>
        </div>
      </div>
      <div className={styles.checkpoint} aria-hidden="true">
        <FlagIcon size={26} reached={reached} />
        <p className={styles.status}>{checkpointLine(progress)}</p>
      </div>
      {!hasSets && hasNoActivity(progress) ? (
        <p className={styles.first}>Lag ditt første studiesett for å starte.</p>
      ) : null}
    </section>
  );
}
