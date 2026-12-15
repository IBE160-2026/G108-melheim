import { afterEach, describe, expect, it, vi } from "vitest";
import { ApiError, apiFetch, isNetworkError, parseErrorBody } from "@/lib/api/client";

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

  it("AD-14: an unknown code falls back to server_error", () => {
    const error = parseErrorBody(400, { error: { code: "made_up", field: null, params: null } });
    expect(error.code).toBe("server_error");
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

  it("AD-14: a non-JSON error page gives server_error with its status", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(new Response("<html>Bad gateway</html>", { status: 502 })),
    );

    await expect(apiFetch("/health")).rejects.toMatchObject({ status: 502, code: "server_error" });
  });

  it("NFR-11: a network failure gives status 0 and counts as a network error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new TypeError("Failed to fetch")));

    const error = await apiFetch("/health").catch((caught: unknown) => caught);
    expect(error).toMatchObject({ status: 0, code: "server_error" });
    expect(isNetworkError(error)).toBe(true);
  });

  it("NFR-11: an abort through the signal is rethrown unchanged", async () => {
    const abort = new DOMException("Aborted", "AbortError");
    vi.stubGlobal("fetch", vi.fn().mockRejectedValue(abort));

    await expect(apiFetch("/health")).rejects.toBe(abort);
  });

  it("NFR-1: keeps headers given as a Headers instance and adds Accept", async () => {
    const fetchMock = vi.fn().mockResolvedValue(Response.json({ status: "ok" }));
    vi.stubGlobal("fetch", fetchMock);

    await apiFetch("/health", { headers: new Headers({ "Idempotency-Key": "abc" }) });
    const sent = fetchMock.mock.calls[0][1].headers as Headers;
    expect(sent.get("Idempotency-Key")).toBe("abc");
    expect(sent.get("Accept")).toBe("application/json");
  });

  it("NFR-11: an empty 2xx body returns undefined, a broken one gives server_error", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 200 })));
    await expect(apiFetch("/health")).resolves.toBeUndefined();

    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("{oops", { status: 200 })));
    await expect(apiFetch("/health")).rejects.toMatchObject({ status: 200, code: "server_error" });
  });
});
