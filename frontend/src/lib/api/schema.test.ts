import { readFileSync } from "node:fs";
import { join } from "node:path";
import openapiTS, { astToString, COMMENT_HEADER } from "openapi-typescript";
import { describe, expect, it } from "vitest";

describe("generated API types", () => {
  it("AD-14: committed schema.d.ts matches a fresh openapi-typescript run on openapi.json", async () => {
    const schemaPath = join(__dirname, "openapi.json");
    const fresh = COMMENT_HEADER + astToString(await openapiTS(readFileSync(schemaPath, "utf8")));
    const committed = readFileSync(join(__dirname, "schema.d.ts"), "utf8");
    // If this fails, run `npm run gen:api` and commit schema.d.ts.
    expect(committed).toBe(fresh);
  });
});
