// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { causeLabels } from "@/components/ui/generation-label/labels";
import type { SetDetail } from "@/modules/study_sets/api";
import { completeQuiz, completeRound } from "./api";
import { ApiError } from "@/lib/api/client";
import { FlashcardRound } from "./FlashcardRound";
import { QuizRound } from "./QuizRound";

vi.mock("./api", () => ({ completeRound: vi.fn(), completeQuiz: vi.fn() }));

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

function detail(count = 3, cause: SetDetail["cause"] = "no_key"): SetDetail {
  const items = Array.from({ length: count }, (_, i) => ({
    id: `item-${i + 1}`,
    position: i + 1,
    question: `Spørsmål ${i + 1}?`,
    // The right answer is option B (index 1) on every question.
    options: [`Feil A${i + 1}`, `Svar ${i + 1}`, `Feil C${i + 1}`],
    correct_index: 1,
    quote: `Sitat ${i + 1}`,
    page_no: i === 0 ? null : 4,
  }));
  return {
    id: "set-1",
    name: "Biologi",
    lang: "nn",
    cause,
    created_at: "2026-12-15T10:00:00Z",
    item_count: count,
    items,
  };
}

let host: HTMLDivElement;
let root: Root;

beforeEach(() => {
  // jsdom has no modal dialog support.
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
});

afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

function render(ui: React.ReactElement) {
  act(() => root.render(ui));
}

function options(): HTMLButtonElement[] {
  return [...host.querySelectorAll<HTMLButtonElement>('[role="group"] button')];
}

function button(name: string): HTMLButtonElement | undefined {
  return [...host.querySelectorAll("button")].find((b) => b.textContent?.includes(name));
}

function click(el: HTMLElement) {
  act(() => el.click());
}

const RESULT = { kind: "quiz", correct: 1, total: 2, xp_earned: 10, first_today: true } as const;

function quiz(onDone = vi.fn(), onLeave = vi.fn(), d = detail(), onRetake = vi.fn()) {
  const onGone = vi.fn();
  render(
    <QuizRound detail={d} onDone={onDone} onGone={onGone} onLeave={onLeave} onRetake={onRetake} />,
  );
  return { onDone, onLeave, onGone, onRetake };
}

async function flush() {
  await act(async () => {
    await Promise.resolve();
  });
}

describe("a question (FR-23, UX-DR26)", () => {
  it("shows the heading, the hint, three options in stored order and the language", () => {
    quiz();
    expect(host.querySelector("h1")?.textContent).toBe("Biologi");
    const question = host.querySelector("h2")!;
    expect(question.getAttribute("tabindex")).toBe("-1");
    expect(question.textContent).toBe("Spørsmål 1 av 3: Spørsmål 1?");
    expect(document.activeElement).toBe(question);
    expect(question.querySelector("[lang]")?.getAttribute("lang")).toBe("nn");
    expect(host.textContent).toContain("Velg ett svar. Du kan ikke endre det etterpå.");
    const group = host.querySelector('[role="group"]')!;
    expect(group.getAttribute("aria-labelledby")).toBe(question.id);
    expect(options().map((o) => o.querySelector("[lang]")?.textContent)).toEqual([
      "Feil A1",
      "Svar 1",
      "Feil C1",
    ]);
    expect(options().every((o) => o.querySelector("[lang]")?.getAttribute("lang") === "nn")).toBe(
      true,
    );
    // Letter chips are decoration.
    expect(host.querySelectorAll('[role="group"] [aria-hidden="true"]').length).toBeGreaterThan(2);
    expect(button("Neste spørsmål")).toBeUndefined();
    expect(host.textContent).not.toContain("Sitat fra notatene dine");
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe("");
  });

  it("a wrong pick locks all options with aria-disabled and keeps focus on the picked one", () => {
    quiz();
    const picked = options()[0];
    picked.focus();
    click(picked);
    expect(options().map((o) => o.getAttribute("aria-disabled"))).toEqual(["true", "true", "true"]);
    expect(options().every((o) => !o.hasAttribute("disabled"))).toBe(true);
    expect(options()[0].textContent).toContain("Feil – ditt svar");
    expect(options()[1].textContent).toContain("Riktig svar");
    expect(options()[2].textContent).not.toContain("Riktig");
    expect(document.activeElement).toBe(picked);
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe(
      "Feil. Riktig svar er: Svar 1.",
    );
    expect(host.textContent).toContain("Sitat 1");
    expect(host.textContent).not.toContain("Velg ett svar.");
    expect(button("Neste spørsmål")).toBeTruthy();
  });

  it("a right pick says «Riktig – ditt svar» and «Riktig.»", () => {
    quiz();
    click(options()[1]);
    expect(options()[1].textContent).toContain("Riktig – ditt svar");
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe("Riktig.");
  });

  it("later presses after the first pick do nothing, also a second click on another option", () => {
    quiz();
    click(options()[0]);
    click(options()[1]);
    click(options()[0]);
    expect(options()[0].textContent).toContain("Feil – ditt svar");
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe(
      "Feil. Riktig svar er: Svar 1.",
    );
    // The track has exactly one answered node (one icon), and no completion was sent.
    expect(host.querySelector('div[aria-hidden="true"]')!.querySelectorAll("svg")).toHaveLength(1);
    expect(completeRound).not.toHaveBeenCalled();
  });

  it("«Neste spørsmål» moves focus to the new question and clears the answered state", () => {
    quiz();
    click(options()[1]);
    click(button("Neste spørsmål")!);
    const question = host.querySelector("h2")!;
    expect(question.textContent).toBe("Spørsmål 2 av 3: Spørsmål 2?");
    expect(document.activeElement).toBe(question);
    expect(options().every((o) => !o.hasAttribute("aria-disabled"))).toBe(true);
    expect(button("Neste spørsmål")).toBeUndefined();
    expect(host.textContent).not.toContain("Sitat 1");
  });

  it("a malformed item (answer index outside the options) does not show «undefined»", () => {
    const d = detail(1);
    d.items[0].correct_index = 7;
    quiz(vi.fn(), vi.fn(), d);
    click(options()[0]);
    expect(host.querySelector('[aria-live="polite"]')?.textContent).toBe("Feil. Riktig svar er: .");
    expect(host.textContent).not.toContain("undefined");
  });

  it("ignores a held key on an option", () => {
    quiz();
    const event = new KeyboardEvent("keydown", {
      key: "Enter",
      repeat: true,
      bubbles: true,
      cancelable: true,
    });
    act(() => {
      options()[0].dispatchEvent(event);
    });
    expect(event.defaultPrevented).toBe(true);
  });
});

describe("the answered level track (UX-DR26)", () => {
  it("shows a check for a right and an X for a wrong answer and keeps the track hidden", () => {
    quiz();
    click(options()[1]);
    click(button("Neste spørsmål")!);
    click(options()[0]);
    const track = host.querySelector('div[aria-hidden="true"]')!;
    expect(track.querySelectorAll("svg")).toHaveLength(2);
    expect(host.textContent).toContain("Spørsmål 2 av 3");
  });
});

describe("the last question and leaving", () => {
  beforeEach(() => vi.mocked(completeQuiz).mockReset());

  it("«Se resultatet» sends the picks once, even on a double click, and hands on the result", async () => {
    vi.mocked(completeQuiz).mockResolvedValue(RESULT);
    const { onDone } = quiz(vi.fn(), vi.fn(), detail(2));
    click(options()[0]);
    click(button("Neste spørsmål")!);
    click(options()[1]);
    const done = button("Se resultatet")!;
    click(done);
    click(done);
    await flush();
    expect(completeQuiz).toHaveBeenCalledTimes(1);
    const [setId, attemptId, answers] = vi.mocked(completeQuiz).mock.calls[0];
    expect(setId).toBe("set-1");
    expect(attemptId).toMatch(/^[0-9a-f-]{36}$/);
    expect(answers).toEqual([
      { item_id: "item-1", picked_index: 0 },
      { item_id: "item-2", picked_index: 1 },
    ]);
    expect(onDone).toHaveBeenCalledWith(RESULT);
  });

  it("a lost connection keeps the answers, shows the alert and «Prøv igjen» resends the same attempt", async () => {
    vi.mocked(completeQuiz).mockRejectedValueOnce(
      new ApiError(0, { code: "server_error", field: null, params: null }),
    );
    vi.mocked(completeQuiz).mockResolvedValueOnce(RESULT);
    const { onDone } = quiz(vi.fn(), vi.fn(), detail(1));
    click(options()[2]);
    click(button("Se resultatet")!);
    await flush();
    const alert = host.querySelector('[role="alert"]')!;
    expect(alert.textContent).toBe("Fikk ikke kontakt med nettstedet. Sjekk nettet og prøv igjen.");
    expect(document.activeElement?.textContent).toBe("Prøv igjen");
    expect(onDone).not.toHaveBeenCalled();
    click(button("Prøv igjen")!);
    await flush();
    expect(completeQuiz).toHaveBeenCalledTimes(2);
    const [first, second] = vi.mocked(completeQuiz).mock.calls;
    expect(second[1]).toBe(first[1]);
    expect(second[2]).toEqual(first[2]);
    expect(onDone).toHaveBeenCalledWith(RESULT);
  });

  it("answers_mismatch shows the text and «Ta quizen igjen», not «Prøv igjen»", async () => {
    vi.mocked(completeQuiz).mockRejectedValueOnce(
      new ApiError(400, { code: "answers_mismatch", field: null, params: null }),
    );
    const { onRetake } = quiz(vi.fn(), vi.fn(), detail(1));
    click(options()[0]);
    click(button("Se resultatet")!);
    await flush();
    expect(host.querySelector('[role="alert"]')?.textContent).toBe(
      "Vi fikk ikke med alle svarene dine. Ta quizen på nytt fra spørsmål 1.",
    );
    expect(button("Prøv igjen")).toBeUndefined();
    expect(button("Se resultatet")).toBeUndefined();
    expect(document.activeElement?.textContent).toBe("Ta quizen igjen");
    click(button("Ta quizen igjen")!);
    expect(onRetake).toHaveBeenCalledTimes(1);
  });

  it.each([
    [404, "not_found", "not_found"],
    [409, "set_not_ready", "not_ready"],
  ] as const)("a %i on the result hands over to onGone(%s)", async (status, code, reason) => {
    vi.mocked(completeQuiz).mockRejectedValueOnce(
      new ApiError(status, { code, field: null, params: null }),
    );
    const { onDone, onGone } = quiz(vi.fn(), vi.fn(), detail(1));
    click(options()[0]);
    click(button("Se resultatet")!);
    await flush();
    expect(onGone).toHaveBeenCalledWith(reason);
    expect(onDone).not.toHaveBeenCalled();
  });

  it("the close button does nothing while the result is on its way", async () => {
    let release: (value: typeof RESULT) => void = () => {};
    vi.mocked(completeQuiz).mockReturnValueOnce(new Promise((resolve) => (release = resolve)));
    quiz(vi.fn(), vi.fn(), detail(1));
    click(options()[0]);
    click(button("Se resultatet")!);
    click(host.querySelector<HTMLElement>('button[aria-label="Avslutt runden"]')!);
    expect(document.querySelector("dialog")).toBeNull();
    await act(async () => release(RESULT));
  });

  it("✕ opens the quiz leave dialog with focus on «Fortsett»; «Avslutt» leaves", () => {
    const { onLeave } = quiz();
    click(host.querySelector<HTMLElement>('button[aria-label="Avslutt runden"]')!);
    const dialog = document.querySelector("dialog")!;
    expect(dialog.textContent).toContain("Avslutte runden?");
    expect(dialog.textContent).toContain(
      "Ingenting blir lagret. Neste gang starter du på spørsmål 1, og du får ingen XP for denne runden.",
    );
    expect(document.activeElement?.textContent).toBe("Fortsett");
    expect(onLeave).not.toHaveBeenCalled();
    click([...dialog.querySelectorAll("button")].find((b) => b.textContent === "Avslutt")!);
    expect(onLeave).toHaveBeenCalledTimes(1);
  });
});

describe("one set, two views (FR-20)", () => {
  /** The page markup without the generation label, and the label text itself. */
  function withoutLabel(ui: React.ReactElement, cause: SetDetail["cause"]) {
    render(ui);
    // Work on a copy, so React's own nodes stay in place.
    const copy = host.cloneNode(true) as HTMLElement;
    const line1 = causeLabels[cause].line1;
    const text = [...copy.querySelectorAll("p")].find((p) => p.textContent?.includes(line1))!;
    const labelText = text.textContent;
    text.parentElement!.remove();
    return { rest: copy.innerHTML, labelText };
  }

  it("the quiz renders a test-mode and an AI set with the same components; only the label differs", () => {
    const noKey = withoutLabel(
      <QuizRound
        detail={detail(3, "no_key")}
        onDone={() => {}}
        onGone={() => {}}
        onLeave={() => {}}
        onRetake={() => {}}
      />,
      "no_key",
    );
    const ai = withoutLabel(
      <QuizRound
        detail={detail(3, "ai")}
        onDone={() => {}}
        onGone={() => {}}
        onLeave={() => {}}
        onRetake={() => {}}
      />,
      "ai",
    );
    expect(noKey.labelText).not.toBe(ai.labelText);
    expect(noKey.rest).toBe(ai.rest);
  });

  it("the flashcard round does the same", () => {
    const round = (cause: SetDetail["cause"]) =>
      withoutLabel(
        <FlashcardRound
          detail={detail(3, cause)}
          onDone={() => {}}
          onGone={() => {}}
          onLeave={() => {}}
        />,
        cause,
      );
    const noKey = round("no_key");
    const ai = round("ai");
    expect(noKey.labelText).not.toBe(ai.labelText);
    expect(noKey.rest).toBe(ai.rest);
  });
});
