import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { tags, textOf } from "@/test/markup";
import { HomeView } from "./HomeView";

const html = renderToStaticMarkup(<HomeView sets={[]} />);

function textOfTag(name: string): string[] {
  return [...html.matchAll(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)</${name}>`, "g"))].map((m) =>
    textOf(m[1]),
  );
}

describe("home empty state", () => {
  it("FR-28, UX-DR37: shows the heading, the body and the three steps in order", () => {
    expect(textOfTag("h1")).toEqual(["Hjem"]);
    expect(textOfTag("h2")).toEqual(["Første steg: notatene dine"]);
    expect(textOf(html)).toContain(
      "Last opp en PDF eller lim inn tekst. Vi lager kort og quiz, og hvert spørsmål viser sitatet fra notatene det bygger på.",
    );
    const items = [...html.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
    expect(items).toHaveLength(3);
    const titles = items.map((item) =>
      textOf(item.replace(/<span[^>]*aria-hidden[^>]*>\d<\/span>/, "")),
    );
    expect(titles).toEqual([
      "Legg til notater PDF med tekst eller innlimt tekst",
      "Øv med kort eller quiz Fem minutter holder",
      "Samle XP og bygg rekke 10 XP per riktig quizsvar",
    ]);
  });

  it("UX-DR37: the step numbers are hidden from screen readers; the list keeps its role", () => {
    const markers = tags(html, "span").filter((attrs) => attrs["aria-hidden"] === "true");
    expect(markers).toHaveLength(3);
    expect(tags(html, "ol")[0].role).toBe("list");
  });

  it("FR-6, UX-DR19: the primary button «Legg til notater» links to /legg-til", () => {
    const links = tags(html, "a");
    expect(links).toHaveLength(1);
    expect(links[0].href).toBe("/legg-til");
    expect(textOfTag("a")).toEqual(["Legg til notater"]);
  });

  it("FR-28: no other button and no number the server did not send yet", () => {
    expect(tags(html, "button")).toHaveLength(0);
    expect(textOf(html)).not.toMatch(/\b0 XP\b|dager på rad/);
  });
});
