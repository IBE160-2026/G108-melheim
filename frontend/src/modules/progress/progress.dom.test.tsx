// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HomeView } from "@/modules/study_sets/HomeView";
import { RoundEnd } from "@/modules/practice/RoundEnd";
import { textOf } from "@/test/markup";
import { getProgress, type Progress } from "./api";
import { HudPanel } from "./HudPanel";
import { checkpointLine, hasNoActivity, hudSentence } from "./hudText";
import { StreakResult } from "./StreakResult";

vi.mock("./api", () => ({ getProgress: vi.fn() }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const strip = (counted: boolean[]) =>
  counted.map((c, i) => ({ day: `2026-12-${String(9 + i).padStart(2, "0")}`, counted: c }));

function progress(over: Partial<Progress> = {}): Progress {
  return {
    total_xp: 340,
    streak: 6,
    today_counted: false,
    last_7_days: strip([true, true, true, true, true, true, false]),
    ...over,
  };
}

describe("HUD status line (FR-28, UX-DR11)", () => {
  it("today counts: «nådd · I dag teller for rekken.»", () => {
    expect(checkpointLine(progress({ today_counted: true }))).toBe(
      "Dagens sjekkpunkt: nådd · I dag teller for rekken.",
    );
  });

  it("not reached with a streak: shows n+1 as display arithmetic on the server number", () => {
    expect(checkpointLine(progress({ streak: 6 }))).toBe(
      "Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde i dag gir 7 på rad.",
    );
  });

  it("not reached with streak 0: starts a new streak", () => {
    expect(checkpointLine(progress({ streak: 0 }))).toBe(
      "Dagens sjekkpunkt: ikke nådd · Én quiz eller kortrunde starter en ny rekke.",
    );
  });

  it("the hidden sentence says XP, streak and checkpoint", () => {
    expect(hudSentence(progress())).toBe("340 XP. 6 dager på rad. Dagens sjekkpunkt er ikke nådd.");
    expect(hudSentence(progress({ today_counted: true }))).toContain("er nådd.");
  });
});

describe("HUD panel (FR-28, NFR-9)", () => {
  it("shows the numbers aria-hidden, with one hidden sentence", () => {
    const html = renderToStaticMarkup(<HudPanel progress={progress()} hasSets />);
    expect(html.match(/340 XP\. 6 dager på rad\./g)).toHaveLength(1);
    expect(html).toContain('aria-label="Din fremgang"');
    expect(html).not.toContain("aria-live");
    // The visible numbers sit inside an aria-hidden block.
    expect(html).toMatch(/aria-hidden="true"[^>]*><div[^>]*><span[^>]*><svg/);
    expect(textOf(html)).toContain("dager på rad");
  });

  it("a streak of 0 draws the outline flame", () => {
    const html = renderToStaticMarkup(
      <HudPanel progress={progress({ streak: 0, total_xp: 0 })} hasSets />,
    );
    expect(html).toContain("var(--color-faint)");
  });

  it("the first-step line shows only with no sets and no activity", () => {
    const none = progress({ total_xp: 0, streak: 0, last_7_days: strip(Array(7).fill(false)) });
    const line = "Lag ditt første studiesett for å starte.";
    expect(hasNoActivity(none)).toBe(true);
    expect(textOf(renderToStaticMarkup(<HudPanel progress={none} hasSets={false} />))).toContain(
      line,
    );
    expect(textOf(renderToStaticMarkup(<HudPanel progress={none} hasSets />))).not.toContain(line);
    // FR-29: a student who deleted the last set keeps the numbers and the normal status line.
    const deleted = progress({ today_counted: true });
    const html = renderToStaticMarkup(<HudPanel progress={deleted} hasSets={false} />);
    expect(textOf(html)).not.toContain(line);
    expect(textOf(html)).toContain("340");
    expect(textOf(html)).toContain("nådd · I dag teller for rekken.");
  });

  it("home puts the panel on the page, and not while the sets load", () => {
    const withHud = renderToStaticMarkup(<HomeView sets={[]} progress={progress()} />);
    expect(textOf(withHud)).toContain("340");
    expect(withHud).toContain("Din fremgang");
    expect(renderToStaticMarkup(<HomeView sets={null} progress={progress()} />)).not.toContain(
      "Din fremgang",
    );
    expect(renderToStaticMarkup(<HomeView sets={[]} progress={null} />)).not.toContain(
      "Din fremgang",
    );
  });
});

describe("streak on an end screen (FR-27, UX-DR32)", () => {
  it("«+1» shows only when first_today is true", () => {
    const yes = renderToStaticMarkup(<StreakResult streak={3} firstToday />);
    const no = renderToStaticMarkup(<StreakResult streak={3} firstToday={false} />);
    expect(textOf(yes)).toContain("+1");
    expect(textOf(yes)).toContain("3 dager på rad");
    expect(textOf(yes)).toContain("Kom tilbake i morgen for dag 4.");
    expect(textOf(no)).not.toContain("+1");
    expect(textOf(no)).toContain("Kom tilbake i morgen for dag 4.");
  });

  it("a streak of 1 reads «dag på rad», and no «+1» shows next to a streak of 0", () => {
    expect(textOf(renderToStaticMarkup(<StreakResult streak={1} firstToday={false} />))).toContain(
      "1 dag på rad",
    );
    expect(textOf(renderToStaticMarkup(<StreakResult streak={0} firstToday />))).not.toContain(
      "+1",
    );
  });

  it("on the quiz the badge pops 150 ms after the XP tile", () => {
    expect(
      renderToStaticMarkup(<StreakResult streak={1} firstToday badgeDelayMs={150} />),
    ).toContain("animation-delay:150ms");
  });
});

describe("flashcard round end screen with progress", () => {
  let host: HTMLDivElement;
  let root: Root;
  beforeEach(() => {
    vi.mocked(getProgress).mockReset();
    host = document.createElement("div");
    document.body.append(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  async function show(firstToday: boolean) {
    await act(async () => {
      root.render(<RoundEnd id="s1" name="Biologi" total={5} firstToday={firstToday} />);
    });
  }

  it("shows the streak and «+1» after the first completion of the day", async () => {
    vi.mocked(getProgress).mockResolvedValue(progress({ streak: 1, today_counted: true }));
    await show(true);
    expect(host.textContent).toContain("1 dag på rad");
    expect(host.textContent).toContain("+1");
    expect(host.textContent).toContain("Kom tilbake i morgen for dag 2.");
    expect(host.textContent).toContain("Sjekkpunkt nådd");
  });

  it("a later round the same day shows no «+1»", async () => {
    vi.mocked(getProgress).mockResolvedValue(progress({ streak: 1, today_counted: true }));
    await show(false);
    expect(host.textContent).toContain("1 dag på rad");
    expect(host.textContent).not.toContain("+1");
  });

  it("the badge has no delay on a round (it pops on its own)", async () => {
    vi.mocked(getProgress).mockResolvedValue(progress({ streak: 1, today_counted: true }));
    await show(true);
    const badge = host.querySelector<HTMLElement>("span[style*='animation-delay']");
    expect(badge?.style.animationDelay).toBe("0ms");
  });

  it("without progress the screen still shows", async () => {
    vi.mocked(getProgress).mockRejectedValue(new Error("down"));
    await show(true);
    expect(host.querySelector("h1")?.textContent).toBe("Runden er ferdig!");
    expect(host.textContent).not.toContain("dager på rad");
  });
});
