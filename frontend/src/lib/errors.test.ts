import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { errorTexts } from "@/lib/errors";

const openapi = JSON.parse(readFileSync(join(__dirname, "api", "openapi.json"), "utf8")) as {
  components: { schemas: { ErrorCode: { enum: string[] } } };
};
const backendCodes = openapi.components.schemas.ErrorCode.enum;

describe("errorTexts", () => {
  it("AD-14: every backend ErrorCode has a non-empty Norwegian text", () => {
    for (const code of backendCodes) {
      const text = (errorTexts as Record<string, string>)[code];
      expect(text, code).toBeTypeOf("string");
      expect(text.trim().length, code).toBeGreaterThan(0);
    }
  });

  it("AD-14: errorTexts has no codes the backend does not know", () => {
    expect(Object.keys(errorTexts).sort()).toEqual([...backendCodes].sort());
  });

  it("NFR-12: texts never show a code, the word error or AI", () => {
    for (const text of Object.values(errorTexts)) {
      expect(text).not.toMatch(/_|\berror\b|\bAI\b/i);
    }
  });
});
