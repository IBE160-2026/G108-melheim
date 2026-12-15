// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ApiError } from "@/lib/api/client";
import type { SetDetail } from "@/modules/study_sets/api";
import { completeRound } from "./api";
import { FlashcardRound } from "./FlashcardRound";
import { RoundView } from "./RoundView";

vi.mock("./api", () => ({ completeRound: vi.fn() }));

const router = { replace: vi.fn(), push: vi.fn() };
vi.mock("next/navigation", () => ({
  useRouter: () => router,
  useParams: () => ({ id: "set-1" }),
}));

const getStudySet = vi.fn();
vi.mock("@/modules/study_sets/api", () => ({
  getStudySet: (id: string) => getStudySet(id),
}));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function detail(count = 2): SetDetail {
  const items = Array.from({ length: count }, (_, i) => ({
    id: `item-${i + 1}`,
    position: i + 1,
    question: `Spørsmål ${i + 1}?`,
    options: ["A", `Svar ${i + 1}`, "B"],
    correct_index: 1,
    quote: `Sitat ${i + 1}`,
    page_no: null,
  }));
  return {
    id: "set-1",
    name: "Biologi",
    lang: "nb",
    cause: "no_key",
    created_at: "2026-12-15T10:00:00Z",
    item_count: count,
    items,
  };
}

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  vi.mocked(completeRound).mockReset();
  router.replace.mockReset();
  getStudySet.mockReset();
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
  window.history.replaceState(null, "", "/");
});

function render(ui: React.ReactElement) {
  act(() => root.render(ui));
}

function button(name: string): HTMLButtonElement {
  const found = [...host.querySelectorAll("button")].find((b) => b.textContent?.includes(name));
  if (!found) throw new Error(`no button ${name}`);
  return found;
}

function front(): HTMLButtonElement {
  const found = host.querySelector<HTMLButtonElement>("button[aria-describedby]");
  if (!found) throw new Error("no front button");
  return found;
}

function click(el: HTMLElement) {
  act(() => el.click());
}

async function clickAsync(el: HTMLElement) {
  await act(async () => el.click());
}

const result = { kind: "round", correct: 0, total: 2, xp_earned: 0, first_today: true } as const;

describe("round focus (UX-DR25)", () => {
  it("moves focus to the front button, to the answer after the turn and to the next front", () => {
    render(
      <FlashcardRound detail={detail()} onDone={() => {}} onGone={() => {}} onLeave={() => {}} />,
    );
    expect(document.activeElement).toBe(front());
    expect(host.querySelector("h1")?.textContent).toBe("Biologi");
    expect(host.textContent).not.toContain("Neste kort");

    click(front());
    expect(document.activeElement?.textContent).toBe("Svar 1");
    expect(document.activeElement?.getAttribute("lang")).toBe("nb");
    expect(button("Neste kort")).toBeTruthy();

    click(button("Neste kort"));
    expect(host.textContent).toContain("Kort 2 av 2");
    expect(document.activeElement).toBe(front());
    expect(host.textContent).not.toContain("Neste kort");
  });

  it("keeps the alert container in the page before any error", () => {
    render(
      <FlashcardRound detail={detail()} onDone={() => {}} onGone={() => {}} onLeave={() => {}} />,
    );
    expect(host.querySelector('[role="alert"]')).not.toBeNull();
  });
});

describe("completion retry (FR-26, NFR-11)", () => {
  it("focuses «Prøv igjen» after a lost connection and resends the same attempt_id", async () => {
    const lost = new ApiError(0, { code: "server_error", field: null, params: null });
    vi.mocked(completeRound).mockRejectedValueOnce(lost).mockResolvedValueOnce(result);
    const onDone = vi.fn();
    render(
      <FlashcardRound detail={detail(1)} onDone={onDone} onGone={() => {}} onLeave={() => {}} />,
    );

    click(front());
    await clickAsync(button("Fullfør runden"));
    expect(host.querySelector('[role="alert"]')?.textContent).toBe(
      "Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.",
    );
    expect(document.activeElement).toBe(button("Prøv igjen"));
    // The card stays on screen.
    expect(host.textContent).toContain("Sitat 1");
    expect(onDone).not.toHaveBeenCalled();

    await clickAsync(button("Prøv igjen"));
    const calls = vi.mocked(completeRound).mock.calls;
    expect(calls).toHaveLength(2);
    expect(calls[0][1]).toBe(calls[1][1]);
    expect(onDone).toHaveBeenCalledWith(result);
  });

  it("ignores the close button while the completion is on its way", async () => {
    let resolve: (value: typeof result) => void = () => {};
    vi.mocked(completeRound).mockReturnValueOnce(new Promise((r) => (resolve = r)));
    render(
      <FlashcardRound detail={detail(1)} onDone={() => {}} onGone={() => {}} onLeave={() => {}} />,
    );
    click(front());
    await clickAsync(button("Fullfør runden"));
    click(host.querySelector<HTMLElement>('button[aria-label="Avslutt runden"]')!);
    expect(host.querySelector("dialog")).toBeNull();
    await act(async () => resolve(result));
  });
});

describe("round view (FR-21, UX-DR50)", () => {
  it("sends a reload of ?fullfort=1 to the set page without loading cards", () => {
    window.history.replaceState(null, "", "/studiesett/set-1/kort?fullfort=1");
    render(<RoundView />);
    expect(router.replace).toHaveBeenCalledWith("/studiesett/set-1");
    expect(getStudySet).not.toHaveBeenCalled();
  });

  it("sends a set still being made to the making screen", async () => {
    getStudySet.mockRejectedValueOnce(
      new ApiError(409, { code: "set_not_ready", field: null, params: null }),
    );
    await act(async () => render(<RoundView />));
    expect(router.replace).toHaveBeenCalledWith("/lager/set-1");
  });

  it("shows the not-found content for an unknown set", async () => {
    getStudySet.mockRejectedValueOnce(
      new ApiError(404, { code: "not_found", field: null, params: null }),
    );
    await act(async () => render(<RoundView />));
    expect(host.querySelector("h1")?.textContent).toBe("Vi finner ikke denne siden.");
  });
});
