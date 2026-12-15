// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getProgress } from "@/modules/progress/api";
import type { CompletionResult } from "./api";
import { QuizEnd, rewardLine } from "./QuizEnd";

vi.mock("@/modules/progress/api", () => ({ getProgress: vi.fn() }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const result = (over: Partial<CompletionResult> = {}): CompletionResult => ({
  kind: "quiz",
  correct: 7,
  total: 10,
  xp_earned: 70,
  first_today: true,
  ...over,
});

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  vi.mocked(getProgress).mockReset();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

async function show(res: CompletionResult, onRetake = vi.fn()) {
  await act(async () => {
    root.render(<QuizEnd result={res} onRetake={onRetake} />);
  });
  return onRetake;
}

describe("the quiz end screen (FR-24, FR-25, UX-DR30)", () => {
  it("shows only the numbers from the responses, with focus on the heading", async () => {
    vi.mocked(getProgress).mockResolvedValue({ total_xp: 250 });
    await show(result());
    const h1 = host.querySelector("h1")!;
    expect(h1.textContent).toBe("Quiz fullført!");
    expect(document.activeElement).toBe(h1);
    expect(host.textContent).toContain("7 av 10");
    expect(host.textContent).toContain("+70 XP");
    expect(host.textContent).toContain("7 riktige × 10 XP · totalt 250 XP");
    expect(host.textContent).toContain("Sjekkpunkt nådd");
    expect(host.textContent).not.toContain("Du har allerede");
    expect(host.querySelector('a[href="/"]')?.textContent).toBe("Til hjem");
    expect(vi.mocked(getProgress)).toHaveBeenCalledTimes(1);
  });

  it("0 correct shows «+0 XP» and no cap note", async () => {
    vi.mocked(getProgress).mockResolvedValue({ total_xp: 0 });
    await show(result({ correct: 0, xp_earned: 0 }));
    expect(host.textContent).toContain("0 av 10");
    expect(host.textContent).toContain("+0 XP");
    expect(host.textContent).toContain("0 riktige × 10 XP · totalt 0 XP");
    expect(host.textContent).not.toContain("Du har allerede");
  });

  it("past the daily limit shows the note and no «× 10 XP» line", async () => {
    vi.mocked(getProgress).mockResolvedValue({ total_xp: 90 });
    await show(result({ correct: 5, xp_earned: 0 }));
    expect(host.textContent).toContain("+0 XP");
    expect(host.textContent).toContain(
      "Du har allerede fått XP for denne quizen tre ganger i dag. Ny XP fra i morgen.",
    );
    expect(host.textContent).not.toContain("× 10 XP");
    expect(host.textContent).toContain("totalt 90 XP");
  });

  it("if the progress call fails the screen shows without the «totalt» part", async () => {
    vi.mocked(getProgress).mockRejectedValue(new Error("down"));
    await show(result({ correct: 1, xp_earned: 10 }));
    expect(host.textContent).toContain("+10 XP");
    expect(host.textContent).toContain("1 riktig × 10 XP");
    expect(host.textContent).not.toContain("totalt");
  });

  it("«Ta quizen igjen» calls onRetake", async () => {
    vi.mocked(getProgress).mockResolvedValue({ total_xp: 70 });
    const onRetake = await show(result());
    const again = [...host.querySelectorAll("button")].find(
      (b) => b.textContent === "Ta quizen igjen",
    )!;
    act(() => again.click());
    expect(onRetake).toHaveBeenCalledTimes(1);
  });

  it("rewardLine joins the parts", () => {
    expect(rewardLine(result(), null)).toBe("7 riktige × 10 XP");
    expect(rewardLine(result({ correct: 0, xp_earned: 0 }), 5)).toBe(
      "0 riktige × 10 XP · totalt 5 XP",
    );
  });
});
