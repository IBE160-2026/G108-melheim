import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { notFoundPage } from "@/lib/errors";
import { textOf } from "@/test/markup";
import { NotFoundContent } from "./NotFoundView";

function h1(html: string) {
  const match = html.match(/<h1\b([^>]*)>([\s\S]*?)<\/h1>/);
  if (!match) throw new Error("no h1");
  return { attrs: match[1], text: textOf(match[2]) };
}

function links(html: string): { href: string; text: string }[] {
  return [...html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)].map((m) => ({
    href: m[1],
    text: textOf(m[2]),
  }));
}

describe("not-found page", () => {
  it("UX-DR52: shows the message with «Til hjem» when logged in", () => {
    const html = renderToStaticMarkup(<NotFoundContent loggedIn={true} />);
    expect(h1(html).text).toBe("Vi finner ikke denne siden.");
    expect(textOf(html)).toContain("Adressen finnes ikke, eller siden er ikke din.");
    expect(links(html)).toEqual([{ href: "/", text: "Til hjem" }]);
  });

  it("UX-DR52: shows «Til innlogging» when logged out", () => {
    const html = renderToStaticMarkup(<NotFoundContent loggedIn={false} />);
    expect(links(html)).toEqual([{ href: "/logg-inn", text: "Til innlogging" }]);
  });

  it("NFR-11: shows no way on until it knows, never a wrong one", () => {
    const html = renderToStaticMarkup(<NotFoundContent loggedIn={null} />);
    expect(links(html)).toEqual([]);
    expect(h1(html).text).toBe(notFoundPage.title);
  });
});
