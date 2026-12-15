import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const globalCss = readFileSync(new URL("./global.css", import.meta.url), "utf8").replace(
  /\/\*[\s\S]*?\*\//g,
  "",
);
const publicDir = new URL("../../public/", import.meta.url);

const fontFaces = [...globalCss.matchAll(/@font-face\s*\{([^}]*)\}/g)].map((m) => m[1]);

function prop(block: string, name: string): string | undefined {
  return block.match(new RegExp(`${name}\\s*:\\s*([^;]+);`))?.[1].trim();
}

describe("self-hosted fonts", () => {
  it("UX-DR2: Rubik 500/600/700/800 and Source Serif 4 400 are declared", () => {
    const declared = fontFaces.map(
      (block) => `${prop(block, "font-family")?.replace(/"/g, "")} ${prop(block, "font-weight")}`,
    );
    expect(declared.sort()).toEqual(
      ["Rubik 500", "Rubik 600", "Rubik 700", "Rubik 800", "Source Serif 4 400"].sort(),
    );
  });

  it("UX-DR2, NFR-6: every font is a local WOFF2 in public/fonts/ with font-display swap", () => {
    for (const block of fontFaces) {
      expect(prop(block, "font-display")).toBe("swap");
      const urls = [...block.matchAll(/url\("?([^")]+)"?\)/g)].map((m) => m[1]);
      expect(urls.length).toBeGreaterThan(0);
      for (const url of urls) {
        expect(url).toMatch(/^\/fonts\/[a-z0-9-]+\.woff2$/);
        expect(existsSync(new URL(`.${url}`, publicDir)), url).toBe(true);
      }
    }
  });

  it("NFR-6: no stylesheet loads anything from another site", () => {
    expect(globalCss).not.toMatch(/https?:\/\//);
    expect(globalCss).not.toMatch(/@import/);
  });
});
