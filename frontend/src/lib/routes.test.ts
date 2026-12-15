import { readdirSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { describe, expect, it } from "vitest";
import { GUEST_PAGES, isProtectedPage } from "@/lib/routes";

const appDir = join(__dirname, "..", "app");

/** The address of every `page.tsx` under src/app, with `[id]` filled in. */
function pageAddresses(dir: string): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) found.push(...pageAddresses(path));
    else if (entry === "page.tsx") {
      const route = relative(appDir, dir).split(sep).filter(Boolean);
      // Route groups like (x) add nothing to the address.
      const parts = route.filter((p) => !/^\(.*\)$/.test(p)).map((p) => p.replace(/^\[.*\]$/, "1"));
      found.push(`/${parts.join("/")}`);
    }
  }
  return found;
}

describe("protected pages", () => {
  it("AD-11: every page is either a guest page or protected", () => {
    const pages = pageAddresses(appDir);
    expect(pages).toContain("/");
    for (const page of pages) {
      const guest = (GUEST_PAGES as readonly string[]).includes(page);
      expect(guest || isProtectedPage(page), page).toBe(true);
      expect(guest && isProtectedPage(page), page).toBe(false);
    }
  });

  it("AD-11: an entry ending in /* covers its own address and those below it", () => {
    const pages = ["/", "/studiesett/*"];
    for (const path of ["/studiesett", "/studiesett/1", "/studiesett/1/quiz"]) {
      expect(isProtectedPage(path, pages), path).toBe(true);
    }
    for (const path of ["/studiesettx", "/studie", "/x/studiesett/1"]) {
      expect(isProtectedPage(path, pages), path).toBe(false);
    }
  });

  it("NFR-11: unknown addresses are not protected, so they reach the not-found page", () => {
    expect(isProtectedPage("/")).toBe(true);
    for (const path of ["/finnes-ikke", "/logg-inn", "/registrer", "/hjem/x"]) {
      expect(isProtectedPage(path), path).toBe(false);
    }
  });
});
