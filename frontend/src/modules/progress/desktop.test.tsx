import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HudPods, podsSentence } from "@/components/ui/HudPods";
import { MakingScreen } from "@/modules/study_sets/MakingScreen";
import { keepsText } from "@/modules/study_sets/DeleteSetControl";
import { StudySetPage } from "@/modules/study_sets/StudySetPage";
import { HomeView } from "@/modules/study_sets/HomeView";
import { textOf } from "@/test/markup";
import type { Progress } from "./api";
import { HudPanel } from "./HudPanel";
import { hasDesktopCheckpointCopy, stripDays, stripText } from "./hudText";

// 2026-12-09 is a Wednesday, so the strip runs ons, tor, fre, lør, søn, man and today (Tuesday).
const strip = (counted: boolean[]) =>
  counted.map((c, i) => ({ day: `2026-12-${String(9 + i).padStart(2, "0")}`, counted: c }));

function progress(over: Partial<Progress> = {}): Progress {
  return {
    total_xp: 340,
    streak: 6,
    today_counted: false,
    last_7_days: strip([false, true, true, true, true, true, false]),
    ...over,
  };
}

const detail = {
  id: "s1",
  name: "Biologi",
  item_count: 12,
  created_at: "2026-12-09T10:00:00Z",
  cause: "sample" as const,
  lang: "nb" as const,
  items: [],
};

describe("flame strip (FR-28 Should, UX-DR15)", () => {
  it("names the weekdays from the server days and says «i dag» for the last circle", () => {
    expect(stripDays(progress()).map((d) => d.label)).toEqual([
      "on",
      "to",
      "fr",
      "lø",
      "sø",
      "ma",
      "i dag",
    ]);
  });

  it("counting day, non-counting day, today not yet counted: one text alternative", () => {
    expect(stripText(progress())).toBe(
      "Siste sju dager: onsdag telte ikke, torsdag telte, fredag telte, lørdag telte, søndag telte, mandag telte, i dag ikke ennå.",
    );
  });

  it("today counted reads «i dag teller» and shows a flame for it", () => {
    const today = progress({
      today_counted: true,
      last_7_days: strip([true, true, true, true, true, true, true]),
    });
    expect(stripText(today)).toMatch(/, i dag teller\.$/);
    expect(stripDays(today).filter((d) => d.counted)).toHaveLength(7);
  });

  it("is one role=img with the circles aria-hidden, with the caption", () => {
    const html = renderToStaticMarkup(<HudPanel progress={progress()} hasSets />);
    expect(html.match(/role="img"/g)).toHaveLength(1);
    expect(html).toContain('aria-label="Siste sju dager: onsdag telte ikke');
    expect(textOf(html)).toContain("Siste sju dager. Flamme = dagen teller.");
    // Seven day labels, each in an aria-hidden day.
    expect(html.match(/<div class="[^"]*day[^"]*" aria-hidden="true">/g)).toHaveLength(7);
  });

  it("is not on any page but home (the pods and the end screens have no strip)", () => {
    const pods = renderToStaticMarkup(<HudPods progress={progress()} />);
    expect(pods).not.toContain("Flamme");
    expect(pods).not.toContain('role="img"');
  });
});

describe("desktop HUD copy (UX-DR11, FR-28)", () => {
  it("not reached with a streak: the long copy with n+1 and the rules, plus the XP rule", () => {
    const html = renderToStaticMarkup(<HudPanel progress={progress()} hasSets />);
    const text = textOf(html);
    expect(hasDesktopCheckpointCopy(progress())).toBe(true);
    expect(text).toContain("XP totalt. 10 XP per riktig quizsvar.");
    expect(text).toContain("Dagens sjekkpunkt · Ikke nådd ennå");
    expect(text).toContain("Fullfør én quiz eller én kortrunde i dag, så går rekken opp til 7.");
    expect(text).toContain(
      "Dager regnes i norsk tid. Rekken går ned til 0 hvis en hel dag går uten øving.",
    );
  });

  it("reached and streak 0 reuse the phone lines, with no new copy", () => {
    for (const over of [{ today_counted: true }, { streak: 0, total_xp: 0 }]) {
      const p = progress(over);
      expect(hasDesktopCheckpointCopy(p)).toBe(false);
      const text = textOf(renderToStaticMarkup(<HudPanel progress={p} hasSets />));
      expect(text).not.toContain("Ikke nådd ennå");
      expect(text).toContain("Dagens sjekkpunkt: ");
    }
  });

  it("is one <aside> named «Din fremgang» with one hidden sentence", () => {
    const html = renderToStaticMarkup(<HudPanel progress={progress()} hasSets />);
    expect(html).toMatch(/^<aside[^>]*aria-label="Din fremgang"/);
    expect(html.match(/340 XP\. 6 dager på rad\. Dagens sjekkpunkt er ikke nådd\./g)).toHaveLength(
      1,
    );
  });
});

describe("HUD pods (FR-28, UX-DR12)", () => {
  it("the sentence names only the pods that show", () => {
    const p = progress();
    expect(podsSentence(p, ["xp", "streak", "checkpoint"])).toBe(
      "340 XP. 6 dager på rad. Dagens sjekkpunkt er ikke nådd.",
    );
    expect(podsSentence(p, ["streak"])).toBe("6 dager på rad.");
    expect(podsSentence(p, ["xp"])).toBe("340 XP.");
    expect(podsSentence({ ...p, streak: 1, today_counted: true }, ["streak", "checkpoint"])).toBe(
      "1 dag på rad. Dagens sjekkpunkt er nådd.",
    );
  });

  it("shows nothing while the numbers are missing", () => {
    expect(renderToStaticMarkup(<HudPods progress={null} />)).toBe("");
  });

  it("the numbers are aria-hidden and the pods are not a live region", () => {
    const html = renderToStaticMarkup(<HudPods progress={progress()} />);
    expect(html).toContain('aria-hidden="true"');
    expect(html).not.toContain("aria-live");
    expect(html).not.toContain("<button");
    expect(html).not.toContain("<a ");
  });

  it("the study set page and the making screen show all three pods", () => {
    const set = renderToStaticMarkup(
      <StudySetPage detail={detail} progress={progress()} onDeleted={() => {}} />,
    );
    expect(set).toContain("340 XP. 6 dager på rad. Dagens sjekkpunkt er ikke nådd.");
    const making = renderToStaticMarkup(
      <MakingScreen
        name="Biologi"
        seconds={3}
        longWait={false}
        aiMode={false}
        progress={progress()}
      />,
    );
    expect(making).toContain("340 XP. 6 dager på rad. Dagens sjekkpunkt er ikke nådd.");
  });

  it("without progress the pages show no pods", () => {
    const set = renderToStaticMarkup(<StudySetPage detail={detail} onDeleted={() => {}} />);
    expect(set).not.toContain("hud-pods");
  });

  it("home has the panel but not the pods", () => {
    const home = renderToStaticMarkup(<HomeView sets={[]} progress={progress()} />);
    expect(home).not.toContain("hud-pods");
  });
});

describe("delete dialog numbers (FR-29)", () => {
  it("names the XP and the streak from progress", () => {
    expect(keepsText(progress())).toBe(
      "Du beholder XP og rekken. 340 XP og 6 dager på rad endres ikke.",
    );
    expect(keepsText(progress({ streak: 1 }))).toContain("1 dag på rad");
  });

  it("falls back to the short sentence when progress did not load", () => {
    expect(keepsText(null)).toBe("Du beholder XP og rekken.");
  });
});
