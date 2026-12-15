import { CoinIcon, FlagIcon, FlameIcon } from "@/components/ui/Icons";
import styles from "./HudPods.module.css";

export type PodKind = "xp" | "streak" | "checkpoint";

/** The numbers a pod row needs: a structural slice of `Progress`, so `ui` needs no module. */
export type PodNumbers = { total_xp: number; streak: number; today_counted: boolean };

/** «1 dag på rad» / «6 dager på rad»: same rule as `streakText` in the progress module (`ui` cannot import it). */
function daysText(streak: number): string {
  return `${streak} ${streak === 1 ? "dag" : "dager"} på rad`;
}

/** «340 XP. 6 dager på rad. Dagens sjekkpunkt er ikke nådd.» for the pods that are shown. */
export function podsSentence(progress: PodNumbers, show: readonly PodKind[]): string {
  const parts: string[] = [];
  if (show.includes("xp")) parts.push(`${progress.total_xp} XP.`);
  if (show.includes("streak")) parts.push(`${daysText(progress.streak)}.`);
  if (show.includes("checkpoint")) {
    parts.push(`Dagens sjekkpunkt er ${progress.today_counted ? "nådd" : "ikke nådd"}.`);
  }
  return parts.join(" ");
}

/**
 * The HUD pods at the top right of inner pages (UX-DR12, FR-28): XP, streak and the checkpoint
 * flag, or the ones named in `show`. Display only (not a link, not a button). The visible
 * numbers and icons are aria-hidden and one visually hidden sentence says it all; it is not a
 * live region because the values do not change while the page is open. With no `progress`
 * (loading or the call failed) nothing shows.
 */
export function HudPods({
  progress,
  show = ["xp", "streak", "checkpoint"],
}: {
  progress: PodNumbers | null;
  show?: readonly PodKind[];
}) {
  if (progress === null) return null;
  return (
    <div className={styles.pods} data-testid="hud-pods">
      <p className={styles.srOnly}>{podsSentence(progress, show)}</p>
      <span className={styles.row} aria-hidden="true">
        {show.includes("xp") ? (
          <span className={styles.pod}>
            <CoinIcon size={20} />
            <span className={styles.number}>{progress.total_xp}</span>
          </span>
        ) : null}
        {show.includes("streak") ? (
          <span className={styles.pod}>
            <FlameIcon size={20} outline={progress.streak === 0} />
            <span className={styles.number}>{progress.streak}</span>
          </span>
        ) : null}
        {show.includes("checkpoint") ? (
          <span className={styles.pod}>
            <FlagIcon size={20} reached={progress.today_counted} />
          </span>
        ) : null}
      </span>
    </div>
  );
}
