import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { textOf } from "@/test/markup";
import ErrorPage from "./error";

// Next 16 passes `error` and `retry` to error.tsx (node_modules/next/dist/docs/
// app/api-reference/file-conventions/error.md); `reset` is the older name.
const html = renderToStaticMarkup(
  <ErrorPage error={new Error("secret path /app/x.ts")} retry={() => {}} />,
);

describe("crash fallback page", () => {
  it("NFR-11, UX-DR52: shows the crash text, «Prøv igjen» and «Til hjem» as a full page load", () => {
    expect(html).toContain("<title>Noe gikk galt – AI Study Buddy</title>");
    expect(textOf(html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/)![1])).toBe("Noe gikk galt hos oss.");
    expect(textOf(html)).toContain("Det var ikke din feil. Prøv igjen, eller gå til hjem.");
    expect(html).toMatch(/<button[^>]*>Prøv igjen<\/button>/);
    expect(html).toMatch(/<a href="\/"[^>]*>Til hjem<\/a>/);
  });

  it("NFR-11: never shows the error message, a code or a path", () => {
    expect(textOf(html)).not.toMatch(/secret|\/app\/|server_error|Error/);
  });
});
