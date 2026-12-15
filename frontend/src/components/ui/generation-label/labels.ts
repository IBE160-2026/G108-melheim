import type { components } from "@/lib/api/schema";

/** The closed AD-9 enum, generated from the backend. */
export type Cause = components["schemas"]["SetDetail"]["cause"];

export type LabelText = {
  /** Badge content: «KI» in AI mode, a document icon otherwise. */
  badge: "ki" | "document";
  line1: string;
  /** The sample set has no second line. */
  line2: string | null;
};

/**
 * The one place that maps a cause to its label (AD-9, EXPERIENCE.md,
 * Generation labels). Study set, flashcard and quiz screens all read it.
 */
export const causeLabels: Record<Cause, LabelText> = {
  ai: {
    badge: "ki",
    line1: "Laget av KI.",
    line2: "Kan inneholde feil – sjekk sitatet.",
  },
  no_key: {
    badge: "document",
    line1: "Laget uten KI (testmodus).",
    line2: "Ingen KI-nøkkel er satt opp.",
  },
  ai_refused: {
    badge: "document",
    line1: "Laget uten KI.",
    line2: "KI-tjenesten sa nei, for eksempel fordi kreditten er brukt opp.",
  },
  timeout: {
    badge: "document",
    line1: "Laget uten KI.",
    line2: "KI-tjenesten svarte ikke i tide.",
  },
  no_usable_items: {
    badge: "document",
    line1: "Laget uten KI.",
    line2: "KI-en ga ingen kort vi kunne bruke.",
  },
  sample: {
    badge: "document",
    line1: "Laget uten KI – eksempelnotater.",
    line2: null,
  },
};

/** A study set with fewer items than this shows the «fewer items» notice (FR-13). */
export const FEWER_ITEMS_BELOW = 10;

/** The «fewer items» text, chosen by cause (EXPERIENCE.md, Fewer items). */
export function fewerItemsText(cause: Cause, n: number): string {
  if (cause === "ai") {
    return `Vi laget ${n} kort. KI-en kan lage opptil 15, men bare ${n} besto kontrollen vår. Kontrollen sjekker blant annet at sitatet står i notatene.`;
  }
  return `Vi laget ${n} kort. Vi lager kort bare fra hele setninger i notatene, og vi fant ikke flere som passet.`;
}

export function showsFewerItems(itemCount: number): boolean {
  return itemCount < FEWER_ITEMS_BELOW;
}
