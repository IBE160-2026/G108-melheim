import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch, parseErrorBody } from "@/lib/api/client";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("parseErrorBody", () => {
  it("AD-14: reads code, field and params from the error body", () => {
    const error = parseErrorBody(422, {
      error: { code: "invalid_input", field: "username", params: { max: 30 } },
    });
    expect(error).toBeInstanceOf(ApiError);
    expect(error.status).toBe(422);
    expect(error.code).toBe("invalid_input");
    expect(error.field).toBe("username");
    expect(error.params).toEqual({ max: 30 });
  });

  it("AD-14: a body outside the contract becomes server_error", () => {
    expect(parseErrorBody(502, "<html>Bad gateway</html>").code).toBe("server_error");
    expect(parseErrorBody(500, null).code).toBe("server_error");
    expect(parseErrorBody(500, { error: "boom" }).code).toBe("server_error");
  });
});

describe("apiFetch", () => {
  it("NFR-1: calls the same-origin /api path and returns the JSON body", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ status: "ok" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(apiFetch("/health")).resolves.toEqual({ status: "ok" });
    expect(fetchMock.mock.calls[0][0]).toBe("/api/health");
  });

  it("AD-14: throws ApiError with the backend code on a 404", async () => {
    const body = { error: { code: "not_found", field: null, params: null } };
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(body, { status: 404 })));

    await expect(apiFetch("/nope")).rejects.toMatchObject({ status: 404, code: "not_found" });
  });

  it("AD-14: a network failure becomes server_error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    await expect(apiFetch("/health")).rejects.toMatchObject({ code: "server_error" });
  });
});
