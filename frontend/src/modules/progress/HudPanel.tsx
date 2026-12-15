import { CoinIcon, FlagIcon, FlameIcon } from "@/components/ui/Icons";
import type { Progress } from "./api";
import {
  checkpointLine,
  hasDesktopCheckpointCopy,
  hasNoActivity,
  hudSentence,
  stripDays,
  stripText,
  streakLabel,
} from "./hudText";
import styles from "./HudPanel.module.css";

/**
 * The seven-day flame strip (FR-28 Should, desktop only): seven circles ending today. One
 * `role="img"` with a text alternative; the circles and labels are aria-hidden.
 */
function FlameStrip({ progress }: { progress: Progress }) {
  return (
    <div className={styles.stripBox}>
      <div className={styles.strip} role="img" aria-label={stripText(progress)}>
        {stripDays(progress).map((day, index) => (
          <div key={index} className={styles.day} aria-hidden="true">
            <span
              className={`${styles.circle} ${day.isToday && !day.counted ? styles.pending : ""} ${
                day.counted ? styles.counted : ""
              }`}
            >
              {day.counted ? <FlameIcon size={20} /> : null}
            </span>
            <span className={styles.dayLabel}>{day.label}</span>
          </div>
        ))}
      </div>
      <p className={styles.stripCaption}>Siste sju dager. Flamme = dagen teller.</p>
    </div>
  );
}

/**
 * The HUD panel on home (UX-DR11, FR-28). Phone and tablet: coin and XP, flame and «dager på
 * rad», then the checkpoint flag with one status line. Desktop (1024 px and up, switched by CSS)
 * it is the left column `<aside>`: big numbers, the longer checkpoint copy and the flame strip.
 * Display only. Every number and icon is aria-hidden and one visually hidden sentence says it
 * all (not a live region: the values do not change while the page is open). `hasSets` decides
 * whether the first-step line shows.
 */
export function HudPanel({ progress, hasSets }: { progress: Progress; hasSets: boolean }) {
  const reached = progress.today_counted;
  const longCopy = hasDesktopCheckpointCopy(progress);
  return (
    <aside className={styles.panel} aria-label="Din fremgang">
      <p className={styles.srOnly}>{hudSentence(progress)}</p>
      <div className={styles.numbers} aria-hidden="true">
        <div className={styles.stat}>
          <span className={styles.icon}>
            <CoinIcon size={32} />
          </span>
          <div>
            <p className={styles.number}>{progress.total_xp}</p>
            <p className={styles.caption}>
              XP totalt<span className={styles.desktopOnly}>. 10 XP per riktig quizsvar.</span>
            </p>
          </div>
        </div>
        <div className={styles.stat}>
          <span className={styles.icon}>
            <FlameIcon size={32} outline={progress.streak === 0} />
          </span>
          <div>
            <p className={styles.number}>{progress.streak}</p>
            <p className={styles.caption}>{streakLabel(progress.streak)}</p>
          </div>
        </div>
      </div>
      <div className={styles.checkpoint} aria-hidden="true">
        <FlagIcon size={26} reached={reached} />
        <div className={styles.copy}>
          <p className={longCopy ? `${styles.status} ${styles.phoneOnly}` : styles.status}>
            {checkpointLine(progress)}
          </p>
          {longCopy ? (
            <div className={styles.desktopOnly}>
              <p className={styles.status}>
                Dagens sjekkpunkt · <span className={styles.notYet}>Ikke nådd ennå</span>
              </p>
              <p className={styles.status}>
                Fullfør én quiz eller én kortrunde i dag, så går rekken opp til{" "}
                {progress.streak + 1}.
              </p>
              <p className={styles.rules}>
                Dager regnes i norsk tid. Rekken går ned til 0 hvis en hel dag går uten øving.
              </p>
            </div>
          ) : null}
        </div>
      </div>
      <div className={styles.desktopOnly}>
        <FlameStrip progress={progress} />
      </div>
      {!hasSets && hasNoActivity(progress) ? (
        <p className={styles.first}>Lag ditt første studiesett for å starte.</p>
      ) : null}
    </aside>
  );
}
