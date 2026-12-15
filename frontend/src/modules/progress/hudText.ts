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

const SHORT_DAYS = ["sø", "ma", "ti", "on", "to", "fr", "lø"];
const LONG_DAYS = ["søndag", "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag"];

/** Weekday number (0 = Sunday) of an Oslo calendar day «YYYY-MM-DD». Noon UTC avoids any shift. */
function weekday(day: string): number {
  return new Date(`${day}T12:00:00Z`).getUTCDay();
}

export type StripDay = {
  /** «ti», or «i dag» for the last circle. */
  label: string;
  counted: boolean;
  isToday: boolean;
  /** How the day reads for a screen reader: «tirsdag telte», «i dag ikke ennå». */
  text: string;
};

/**
 * The seven circles of the flame strip (FR-28): `last_7_days` is oldest first, today last, and
 * the server decides which days count. The browser only names the weekdays (AD-2).
 */
export function stripDays(progress: Progress): StripDay[] {
  const days = progress.last_7_days;
  return days.map((entry, index) => {
    const isToday = index === days.length - 1;
    const name = LONG_DAYS[weekday(entry.day)] ?? "";
    const text = isToday
      ? entry.counted
        ? "i dag teller"
        : "i dag ikke ennå"
      : `${name} ${entry.counted ? "telte" : "telte ikke"}`;
    return {
      label: isToday ? "i dag" : (SHORT_DAYS[weekday(entry.day)] ?? ""),
      counted: entry.counted,
      isToday,
      text,
    };
  });
}

/** The text alternative of the whole strip: «Siste sju dager: tirsdag telte, …, i dag ikke ennå.» */
export function stripText(progress: Progress): string {
  return `Siste sju dager: ${stripDays(progress)
    .map((day) => day.text)
    .join(", ")}.`;
}

/**
 * The desktop copy for «not reached, streak above 0» (UX Voice and Tone): the three lines under
 * the flag. Other states reuse `checkpointLine`, so there is no new copy for them.
 */
export function hasDesktopCheckpointCopy(progress: Progress): boolean {
  return !progress.today_counted && progress.streak > 0;
}
