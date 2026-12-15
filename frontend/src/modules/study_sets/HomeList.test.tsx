import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { tags, textOf } from "@/test/markup";
import type { SetSummary } from "./api";
import { HomeView } from "./HomeView";
import { metaText, shortDate } from "./StudySetCard";
import { deletedText, rememberDeletedName, takeDeletedName } from "./deletedName";
import { deleteBodyText } from "./DeleteSetControl";

function summary(overrides: Partial<SetSummary> = {}): SetSummary {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    name: "Cellebiologi",
    created_at: "2026-12-09T10:00:00Z",
    item_count: 15,
    cause: "no_key",
    ...overrides,
  };
}

describe("study set card meta (UX-DR8)", () => {
  it("FR-28: shows «15 kort · 9. des»", () => {
    expect(metaText(15, "2026-12-09T10:00:00Z")).toBe("15 kort · 9. des");
  });

  it("FR-28: a set made at 00:30 Oslo time shows the Oslo date, not the UTC date", () => {
    // 2026-12-09 23:30 UTC is 00:30 on 10 December in Oslo (winter time, UTC+1).
    expect(shortDate("2026-12-09T23:30:00Z")).toBe("10. des");
    // Summer time (UTC+2): 22:30 UTC on 30 June is 00:30 on 1 July.
    expect(shortDate("2026-06-30T22:30:00Z")).toBe("1. juli");
  });
});

describe("home with study sets", () => {
  const sets = [summary(), summary({ id: "22222222-2222-4222-8222-222222222222", name: "Fysikk" })];
  const html = renderToStaticMarkup(<HomeView sets={sets} />);

  it("FR-28: lists each set with its name as a link to the set page, meta and label", () => {
    const links = tags(html, "a").filter(
      (a) =>
        a.href?.startsWith("/studiesett/") &&
        !a.href.endsWith("/kort") &&
        !a.href.endsWith("/quiz"),
    );
    expect(links.map((a) => a.href)).toEqual([
      "/studiesett/11111111-1111-4111-8111-111111111111",
      "/studiesett/22222222-2222-4222-8222-222222222222",
    ]);
    expect(textOf(html)).toContain("Cellebiologi");
    expect(textOf(html)).toContain("15 kort · 9. des");
    expect(textOf(html)).toContain("Laget uten KI (testmodus).");
  });

  it("FR-28: shows both add controls, the list heading and the how-to-check strip, not the empty state", () => {
    expect(textOf(html)).toContain("Legg til");
    expect(textOf(html)).toContain("Legg til notater");
    expect(textOf(html)).toContain("Studiesettene dine · 2 studiesett. Nyeste først.");
    expect(textOf(html)).toContain(
      "Hvert kort viser et sitat fra notatene dine, med sidetall når notatene er en PDF.",
    );
    expect(textOf(html)).toContain("Laget av KI? Sjekk sitatet før du stoler på svaret.");
    expect(textOf(html)).not.toContain("Første steg");
  });

  it("FR-21: each card has a «Kort» button named «Kort: {navn}» that opens the round", () => {
    const links = tags(html, "a").filter((a) => a.href?.endsWith("/kort"));
    expect(links.map((a) => [a.href, a["aria-label"]])).toEqual([
      ["/studiesett/11111111-1111-4111-8111-111111111111/kort", "Kort: Cellebiologi"],
      ["/studiesett/22222222-2222-4222-8222-222222222222/kort", "Kort: Fysikk"],
    ]);
  });

  it("FR-23: each card has a primary «Quiz» button named «Quiz: {navn}» that opens the quiz", () => {
    const links = tags(html, "a").filter((a) => a.href?.endsWith("/quiz"));
    expect(links.map((a) => [a.href, a["aria-label"]])).toEqual([
      ["/studiesett/11111111-1111-4111-8111-111111111111/quiz", "Quiz: Cellebiologi"],
      ["/studiesett/22222222-2222-4222-8222-222222222222/quiz", "Quiz: Fysikk"],
    ]);
  });

  it("NFR-7: a set name with markup is escaped", () => {
    const bad = renderToStaticMarkup(<HomeView sets={[summary({ name: "<b>x</b>" })]} />);
    expect(bad).not.toContain("<b>x</b>");
    expect(bad).toContain("&lt;b&gt;");
  });

  it("FR-29: the deleted notice shows the name as plain text, focusable with tabindex -1", () => {
    const withNotice = renderToStaticMarkup(<HomeView sets={sets} deletedName="<i>Bort</i>" />);
    expect(withNotice).toContain('tabindex="-1"');
    expect(withNotice).toContain("«&lt;i&gt;Bort&lt;/i&gt;» er slettet.");
    // The notice also shows above the empty state when the last set was deleted.
    const empty = renderToStaticMarkup(<HomeView sets={[]} deletedName="Bort" />);
    expect(textOf(empty)).toContain("«Bort» er slettet.");
    expect(textOf(empty)).toContain("Første steg");
  });
});

describe("deleted name through sessionStorage (FR-29)", () => {
  function fakeStore(): Storage {
    const map = new Map<string, string>();
    return {
      getItem: (k: string) => map.get(k) ?? null,
      setItem: (k: string, v: string) => void map.set(k, v),
      removeItem: (k: string) => void map.delete(k),
    } as unknown as Storage;
  }

  it("is read once", () => {
    const store = fakeStore();
    rememberDeletedName("Cellebiologi", store);
    expect(takeDeletedName(store)).toBe("Cellebiologi");
    expect(takeDeletedName(store)).toBeNull();
  });

  it("no storage gives no name and no crash", () => {
    expect(takeDeletedName(null)).toBeNull();
    expect(() => rememberDeletedName("x", null)).not.toThrow();
    expect(deletedText("x")).toBe("«x» er slettet.");
  });

  it("the dialog body says «kortet» for a set with one card", () => {
    expect(deleteBodyText("Kort", 1)).toBe("«Kort», notatene og kortet blir slettet for godt.");
  });

  it("the dialog body names the set and the card count", () => {
    expect(deleteBodyText("Cellebiologi", 15)).toBe(
      "«Cellebiologi», notatene og de 15 kortene blir slettet for godt.",
    );
  });
});
