import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { crashPage, errorTexts, networkErrorText, networkPage, notFoundPage } from "@/lib/errors";
import { tags, textOf } from "@/test/markup";
import { MessageView } from "./MessageView";

function h1(html: string) {
  const match = html.match(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/);
  if (!match) throw new Error("no h1");
  return { attrs: match[1], text: textOf(match[2]) };
}

describe("message view", () => {
  it("NFR-11: the h1 can take focus from code, and no code or path is shown", () => {
    const html = renderToStaticMarkup(<MessageView message={crashPage} />);
    expect(h1(html).attrs).toContain('tabindex="-1"');
    expect(h1(html).text).toBe("Noe gikk galt hos oss.");
    expect(textOf(html)).not.toMatch(/server_error|\/api|Error/);
    expect(tags(html, "a")).toHaveLength(0);
  });

  it("UX-DR52, AD-14: the page and error texts keep the approved wording", () => {
    expect(errorTexts.server_error).toBe(
      "Noe gikk galt hos oss. Det var ikke din feil. Prøv igjen, eller gå til hjem.",
    );
    expect(errorTexts.not_found).toBe(
      "Vi finner ikke denne siden. Adressen finnes ikke, eller siden er ikke din.",
    );
    expect(networkErrorText).toBe("Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.");
    expect(notFoundPage.title).toBe("Vi finner ikke denne siden.");
    expect(networkPage.title).toBe("Fikk ikke kontakt med nettstedet.");
  });
});
