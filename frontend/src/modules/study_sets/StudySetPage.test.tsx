import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { textOf } from "@/test/markup";
import type { SetDetail } from "./api";
import { StudySetPage } from "./StudySetPage";

function detail(overrides: Partial<SetDetail> = {}): SetDetail {
  return {
    id: "00000000-0000-4000-8000-000000000000",
    name: "Cellebiologi",
    lang: "nb",
    cause: "no_key",
    created_at: "2026-12-15T10:00:00Z",
    item_count: 12,
    items: [],
    ...overrides,
  };
}

describe("study set page", () => {
  it("FR-13, FR-14: shows the name as <h1>, count, date, label, how-to-check notice and «Hjem»", () => {
    const html = renderToStaticMarkup(<StudySetPage detail={detail()} onDeleted={() => {}} />);
    expect(html).toMatch(/<h1[^>]*>Cellebiologi<\/h1>/);
    expect(textOf(html)).toContain("12 kort · 15. desember 2026");
    expect(textOf(html)).toContain("Laget uten KI (testmodus).Ingen KI-nøkkel er satt opp.");
    expect(textOf(html)).toContain("Slik sjekker du et kort");
    expect(textOf(html)).toContain(
      "Hvert kort og spørsmål viser et sitat fra notatene dine, med sidetall når notatene er en PDF. Ser noe rart ut? Les sitatet. Notatene dine gjelder.",
    );
    expect(html).toContain('href="/"');
    expect(textOf(html)).toContain("Hjem");
    expect(textOf(html)).not.toContain("Vi laget");
  });

  it("FR-23: the «Start quiz» tile opens the quiz and states the reward rule", () => {
    const html = renderToStaticMarkup(<StudySetPage detail={detail()} onDeleted={() => {}} />);
    expect(html).toContain('href="/studiesett/00000000-0000-4000-8000-000000000000/quiz"');
    expect(textOf(html)).toContain("Start quiz12 spørsmål · 10 XP per riktig svar");
  });

  it("FR-13: under 10 items adds the «fewer items» notice", () => {
    const html = renderToStaticMarkup(
      <StudySetPage detail={detail({ item_count: 6 })} onDeleted={() => {}} />,
    );
    expect(textOf(html)).toContain(
      "Vi laget 6 kort. Vi lager kort bare fra hele setninger i notatene, og vi fant ikke flere som passet.",
    );
  });

  it("NFR-7: a name with markup is escaped, never rendered as HTML", () => {
    const html = renderToStaticMarkup(
      <StudySetPage detail={detail({ name: "<script>alert(1)</script>" })} onDeleted={() => {}} />,
    );
    expect(html).not.toContain("<script>alert");
    expect(html).toContain("&lt;script&gt;");
  });

  it("NFR-12: the page title is «{navn} – AI Study Buddy»", () => {
    const html = renderToStaticMarkup(<StudySetPage detail={detail()} onDeleted={() => {}} />);
    expect(html).toContain("<title>Cellebiologi – AI Study Buddy</title>");
  });
});

describe("practice entry points (Story 3.1)", () => {
  it("FR-21: the set page has the tile «Start kortrunde» with the card count to /kort", () => {
    const html = renderToStaticMarkup(<StudySetPage detail={detail()} onDeleted={() => {}} />);
    expect(textOf(html)).toContain("Start kortrunde");
    expect(textOf(html)).toContain("12 kort · teller for rekken");
    expect(html).toContain('href="/studiesett/00000000-0000-4000-8000-000000000000/kort"');
  });
});
