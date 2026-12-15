import type { Progress } from "./api";

/** «1 dag på rad», «6 dager på rad»: the UX text says «dager» but a streak of 1 reads «dag». */
export function streakLabel(streak: number): string {
  return `${streak === 1 ? "dag" : "dager"} på rad`;
}

export function streakText(streak: number): string {
  return `${streak} ${streakLabel(streak)}`;
}

/**
 * The one status line under the checkpoint flag on home (UX-DR11). `{n+1}` is display
 * arithmetic on the streak the server sent; the browser never works out a streak itself (AD-2).
 */
export function checkpointLine(progress: Progress): string {
  if (progress.today_counted) return "Dagens sjekkpunkt: nådd · I dag teller for rekken.";
  if (progress.streak > 0) {
    return `Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde i dag gir ${progress.streak + 1} på rad.`;
  }
  return "Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde starter en ny rekke.";
}

/** The visually hidden sentence that replaces the aria-hidden numbers and icons. */
export function hudSentence(progress: Progress): string {
  const checkpoint = progress.today_counted ? "nådd" : "ikke nådd";
  return `${progress.total_xp} XP. ${streakText(progress.streak)}. Dagens sjekkpunkt er ${checkpoint}.`;
}

/**
 * True for a student with no counting day in the strip, no XP and no streak. The strip covers
 * the last seven days only, so this is the closest the `Progress` answer gets to «no
 * completions yet»; an older student who deleted every set still sees it (accepted, see the
 * Story 3.4 spec).
 */
export function hasNoActivity(progress: Progress): boolean {
  return (
    progress.total_xp === 0 &&
    progress.streak === 0 &&
    !progress.last_7_days.some((day) => day.counted)
  );
}
