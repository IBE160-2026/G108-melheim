import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { textOf } from "@/test/markup";
import { MakingScreen, type MakingScreenProps } from "./MakingScreen";

function render(props: Partial<MakingScreenProps> = {}): string {
  return renderToStaticMarkup(
    <MakingScreen name="Cellebiologi" seconds={24} longWait={false} aiMode={false} {...props} />,
  );
}

describe("making screen", () => {
  it("FR-15: shows the heading, the set name, the wait, the test-mode text, the notice and the button", () => {
    const html = render();
    expect(html).toMatch(/<h1[^>]*>Lager studiesettet<\/h1>/);
    const text = textOf(html);
    expect(text).toContain("«Cellebiologi»");
    expect(text).toContain("Har ventet 0:24");
    expect(text).toContain("Vi lager kort og quiz fra setninger i notatene.");
    expect(text).toContain(
      "Du kan gå fra siden.Studiesettet dukker opp på hjemsiden når det er klart.",
    );
    expect(html).toMatch(/<a[^>]*href="\/"[^>]*>Gå til hjem<\/a>/);
  });

  it("FR-8: in AI mode the screen says the KI makes the cards and that it takes up to 1:30", () => {
    const text = textOf(render({ aiMode: true }));
    expect(text).toContain(
      "KI-en lager kort og quiz fra notatene, og vi sjekker at hvert sitat står i teksten.",
    );
    expect(text).toContain("Opptil 1:30 med KI");
    expect(text).not.toContain("OpenRouter");
    expect(textOf(render())).not.toContain("Opptil 1:30");
  });

  it("UX-DR31: the bar and the counter are hidden from screen readers, nothing live says the time", () => {
    const html = render();
    expect(html).toMatch(/<p[^>]*aria-hidden="true"[^>]*>Har ventet 0:24<\/p>/);
    expect(html).toMatch(/<div[^>]*aria-hidden="true"[^>]*><div[^>]*><\/div><\/div>/);
    const live = html.match(/<div role="status"[^>]*>([\s\S]*?)<\/div>/);
    expect(live?.[1]).toBe("");
  });

  it("FR-15: after 2:00 the long-wait line is in the polite live region", () => {
    const html = render({ longWait: true, seconds: 121 });
    const live = html.match(
      /<div role="status" aria-live="polite" aria-atomic="true">([\s\S]*?)<\/div>/,
    );
    expect(textOf(live?.[1] ?? "")).toBe(
      "Det tar lengre tid enn vanlig. Du kan fortsatt gå fra siden.",
    );
  });

  it("NFR-7: a name with markup stays text, and no name shows no name line", () => {
    expect(render({ name: "<b>x</b>" })).toContain("«&lt;b&gt;x&lt;/b&gt;»");
    expect(textOf(render({ name: null }))).not.toContain("«");
  });
});
