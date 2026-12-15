import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { tags, textOf } from "@/test/markup";
import { GenerationLabel } from "./GenerationLabel";
import { causeLabels, fewerItemsText, showsFewerItems, type Cause } from "./labels";

const causes = Object.keys(causeLabels) as Cause[];

describe("generation label", () => {
  it("FR-14, AD-9: has a label for all six causes with the EXPERIENCE.md texts", () => {
    expect(causes.sort()).toEqual(
      ["ai", "ai_refused", "no_key", "no_usable_items", "sample", "timeout"].sort(),
    );
    expect(causeLabels.ai.line1).toBe("Laget av KI.");
    expect(causeLabels.ai.line2).toBe("Kan inneholde feil – sjekk sitatet.");
    expect(causeLabels.no_key.line1).toBe("Laget uten KI (testmodus).");
    expect(causeLabels.no_key.line2).toBe("Ingen KI-nøkkel er satt opp.");
    expect(causeLabels.ai_refused.line2).toBe(
      "KI-tjenesten sa nei, for eksempel fordi kreditten er brukt opp.",
    );
    expect(causeLabels.timeout.line2).toBe("KI-tjenesten svarte ikke i tide.");
    expect(causeLabels.no_usable_items.line2).toBe("KI-en ga ingen kort vi kunne bruke.");
    expect(causeLabels.sample.line1).toBe("Laget uten KI – eksempelnotater.");
    expect(causeLabels.sample.line2).toBeNull();
  });

  it("FR-14: a set made without a key shows the document badge and both lines, unshortened", () => {
    const html = renderToStaticMarkup(<GenerationLabel cause="no_key" />);
    expect(textOf(html)).toBe("Laget uten KI (testmodus).Ingen KI-nøkkel er satt opp.");
    const badge = tags(html, "span")[0];
    expect(badge["aria-hidden"]).toBe("true");
    expect(html).toContain("<svg");
    expect(html).not.toContain(">KI</span>");
  });

  it("FR-14: AI mode shows the «KI» badge; the sample label has one line", () => {
    expect(renderToStaticMarkup(<GenerationLabel cause="ai" />)).toContain(">KI</span>");
    const sample = renderToStaticMarkup(<GenerationLabel cause="sample" />);
    expect(textOf(sample)).toBe("Laget uten KI – eksempelnotater.");
  });
});

describe("fewer items notice", () => {
  it("FR-13: shows below 10 items only", () => {
    expect(showsFewerItems(9)).toBe(true);
    expect(showsFewerItems(10)).toBe(false);
  });

  it("FR-13, FR-14: the text depends on the cause, AI only for `ai`", () => {
    expect(fewerItemsText("ai", 7)).toBe(
      "Vi laget 7 kort. KI-en kan lage opptil 15, men bare 7 besto kontrollen vår. Kontrollen sjekker blant annet at sitatet står i notatene.",
    );
    const testText =
      "Vi laget 7 kort. Vi lager kort bare fra hele setninger i notatene, og vi fant ikke flere som passet.";
    for (const cause of ["no_key", "ai_refused", "timeout", "no_usable_items", "sample"] as const) {
      expect(fewerItemsText(cause, 7), cause).toBe(testText);
    }
  });
});
