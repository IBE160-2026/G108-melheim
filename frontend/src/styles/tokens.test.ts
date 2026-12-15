import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

/** Read a stylesheet next to this test, without its comments. */
function readCss(name: string): string {
  return readFileSync(new URL(name, import.meta.url), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
}

const tokensCss = readCss("./tokens.css");
const globalCss = readCss("./global.css");

/** Every `--name: value;` custom property in a CSS file. */
function customProperties(css: string): Map<string, string> {
  const props = new Map<string, string>();
  for (const match of css.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)) {
    props.set(match[1], match[2].trim());
  }
  return props;
}

// The 19 colours from the DESIGN.md frontmatter, copied here on purpose so a
// change in tokens.css that drifts from the design fails the test.
const designColours: Record<string, string> = {
  bg: "#101419",
  panel: "#1C232C",
  "panel-raised": "#27303B",
  line: "#3D4957",
  slate: "#4F5B6A",
  ink: "#F6F1E7",
  muted: "#B3BDC9",
  faint: "#8B96A3",
  "field-border": "#8B96A3",
  coin: "#FFC93C",
  flame: "#FF7A35",
  mint: "#3FD9C2",
  rose: "#FF7A90",
  focus: "#8FD3FF",
  edge: "#05070A",
  scrim: "#05070AC7",
  paper: "#F6F1E7",
  "paper-ink": "#1E2329",
  "paper-muted": "#4D5763",
};

describe("tokens.css", () => {
  const props = customProperties(tokensCss);

  it("UX-DR1: defines the 19 colour tokens with the DESIGN.md values", () => {
    expect(Object.keys(designColours)).toHaveLength(19);
    for (const [name, value] of Object.entries(designColours)) {
      expect(props.get(`--color-${name}`)?.toUpperCase(), `--color-${name}`).toBe(value);
    }
    const colourTokens = [...props.keys()].filter((key) => key.startsWith("--color-"));
    expect(colourTokens).toHaveLength(19);
  });

  it("UX-DR2: defines the type ramp in rem with the DESIGN.md sizes, weights and line heights", () => {
    const ramp: Record<string, [number, number, number]> = {
      score: [64, 800, 1],
      reward: [44, 800, 1.1],
      "hud-number-desktop": [56, 800, 1],
      "page-title": [30, 800, 1.15],
      "page-title-desktop": [36, 800, 1.15],
      "hud-number": [30, 800, 1],
      "flashcard-question": [28, 800, 1.29],
      "tile-title": [24, 800, 1.2],
      answer: [22, 800, 1.36],
      question: [21, 800, 1.38],
      "card-title": [19, 800, 1.25],
      button: [17, 800, 1.2],
      option: [17, 600, 1.3],
      lead: [17, 500, 1.41],
      body: [16, 500, 1.44],
      label: [15, 700, 1.3],
      "body-sm": [15, 500, 1.4],
      meta: [14, 500, 1.43],
      caption: [13, 500, 1.3],
      "caption-strong": [13, 700, 1.3],
      badge: [11, 800, 1],
      quote: [16, 400, 1.44],
    };
    for (const [name, [px, weight, line]] of Object.entries(ramp)) {
      expect(props.get(`--type-${name}-size`), name).toBe(`${px / 16}rem`);
      expect(props.get(`--type-${name}-weight`), name).toBe(String(weight));
      expect(props.get(`--type-${name}-line`), name).toBe(String(line));
    }
  });

  it("UX-DR3, UX-DR4: spacing, size and radius tokens are in rem with the DESIGN.md values", () => {
    const px: Record<string, number> = {
      "space-1": 4,
      "space-2": 8,
      "space-3": 12,
      "space-4": 16,
      "space-5": 20,
      "space-6": 24,
      "space-8": 32,
      "space-12": 48,
      "page-margin-phone": 20,
      "page-margin-desktop": 120,
      "desktop-gutter": 48,
      "desktop-content": 1200,
      "hud-column-desktop": 360,
      "phone-frame": 390,
      "design-min-width": 360,
      "touch-min": 44,
      "button-height": 56,
      "option-height": 64,
      "focus-ring-width": 3,
      "focus-ring-gap": 4,
      "press-offset-x": 4,
      "press-offset-y": 5,
      "radius-xs": 7,
      "radius-sm": 12,
      "radius-md": 14,
      "radius-lg": 16,
      "radius-xl": 18,
      "radius-2xl": 20,
      "radius-3xl": 24,
      "radius-pill": 22,
    };
    for (const [name, value] of Object.entries(px)) {
      expect(props.get(`--${name}`), name).toBe(`${value / 16}rem`);
    }
  });

  it("UX-DR6: dark theme only, with no prefers-color-scheme switch", () => {
    for (const css of [tokensCss, globalCss]) {
      expect(css).not.toMatch(/prefers-color-scheme/);
    }
  });

  it("UX-DR7, NFR-8: no CSS min-width on html or body", () => {
    // Each piece before a `{` is a selector list (or an @media line), and the
    // text up to the next `{` or `}` is that rule's body. Splitting this way
    // checks every rule, also rules inside @media blocks.
    for (const css of [tokensCss, globalCss]) {
      const parts = css.split("{");
      let checked = 0;
      for (let i = 0; i < parts.length - 1; i++) {
        const selectors = parts[i]
          .split("}")
          .pop()!
          .split(",")
          .map((s) => s.trim());
        const body = parts[i + 1].split("}")[0];
        if (selectors.some((s) => s === "html" || s === "body")) {
          checked++;
          expect(body).not.toMatch(/min-width/);
        }
      }
      if (css === globalCss) expect(checked).toBe(2);
    }
  });

  it("UX-DR58: motion is switched off under prefers-reduced-motion", () => {
    const block = globalCss.match(
      /@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\}\s*\}/,
    );
    expect(block).not.toBeNull();
    expect(block![1]).toMatch(/animation-duration:\s*0\.01ms !important/);
    expect(block![1]).toMatch(/transition-duration:\s*0\.01ms !important/);
  });

  it("UX-DR58: the global focus ring is 3 px `focus` with a 4 px gap on :focus-visible", () => {
    const rule = globalCss.match(/:focus-visible\s*\{([^}]*)\}/);
    expect(rule).not.toBeNull();
    expect(rule![1]).toMatch(/outline:\s*var\(--focus-ring-width\) solid var\(--color-focus\)/);
    expect(rule![1]).toMatch(/outline-offset:\s*var\(--focus-ring-gap\)/);
  });
});
