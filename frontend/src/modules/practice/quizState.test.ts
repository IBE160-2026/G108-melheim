import { describe, expect, it } from "vitest";
import {
  feedbackText,
  isLastQuestion,
  nextLabel,
  nextQuestion,
  optionNote,
  optionState,
  pick,
  progressText,
  startQuiz,
} from "./quizState";

describe("quiz state (FR-23)", () => {
  it("the first pick locks the question; a later pick changes nothing", () => {
    const first = pick(startQuiz, 2);
    expect(first).toEqual({ index: 0, picked: 2 });
    expect(pick(first, 0)).toBe(first);
  });

  it("«Neste spørsmål» does nothing before a pick and on the last question", () => {
    expect(nextQuestion(startQuiz, 3)).toBe(startQuiz);
    expect(nextQuestion(pick(startQuiz, 0), 3)).toEqual({ index: 1, picked: null });
    const last = pick({ index: 2, picked: null }, 1);
    expect(nextQuestion(last, 3)).toBe(last);
  });

  it("the last question reads «Se resultatet», the others «Neste spørsmål»", () => {
    expect(nextLabel({ index: 1, picked: 0 }, 3)).toBe("Neste spørsmål");
    expect(nextLabel({ index: 2, picked: 0 }, 3)).toBe("Se resultatet");
    expect(isLastQuestion({ index: 2, picked: null }, 3)).toBe(true);
  });

  it("the counter reads «Spørsmål {i} av {n}»", () => {
    expect(progressText({ index: 4, picked: null }, 12)).toBe("Spørsmål 5 av 12");
  });

  it("a wrong pick: picked option wrong, correct option right, third locked, with words", () => {
    const position = { index: 0, picked: 0 };
    expect([0, 1, 2].map((i) => optionState(position, i, 1))).toEqual(["wrong", "right", "locked"]);
    expect([0, 1, 2].map((i) => optionNote(position, i, 1))).toEqual([
      "Feil – ditt svar",
      "Riktig svar",
      null,
    ]);
    expect(feedbackText(position, 1, "Svar B")).toBe("Feil. Riktig svar er: Svar B.");
  });

  it("a right pick: the picked option is «Riktig – ditt svar», the other two locked", () => {
    const position = { index: 0, picked: 1 };
    expect([0, 1, 2].map((i) => optionState(position, i, 1))).toEqual([
      "locked",
      "right",
      "locked",
    ]);
    expect(optionNote(position, 1, 1)).toBe("Riktig – ditt svar");
    expect(feedbackText(position, 1, "Svar B")).toBe("Riktig.");
  });

  it("before a pick every option is at rest and the live region is empty", () => {
    expect([0, 1, 2].map((i) => optionState(startQuiz, i, 1))).toEqual(["rest", "rest", "rest"]);
    expect(optionNote(startQuiz, 1, 1)).toBeNull();
    expect(feedbackText(startQuiz, 1, "x")).toBe("");
  });
});
