/**
 * State rules of a quiz (FR-23, UX-DR26), free of React so Vitest can check them. The browser
 * only shows what the set payload says (`correct_index`); it never reorders items or options
 * (AD-2, AD-7), and nothing is stored in this story.
 */

/** Where the student is: question `index` (0-based) and the option picked, or `null`. */
export type QuizPosition = { index: number; picked: number | null };

export const startQuiz: QuizPosition = { index: 0, picked: null };

/** Pick an option. The first pick locks the question: later picks change nothing (FR-23). */
export function pick(position: QuizPosition, option: number): QuizPosition {
  return position.picked === null ? { ...position, picked: option } : position;
}

export function isLastQuestion(position: QuizPosition, total: number): boolean {
  return position.index >= total - 1;
}

/** «Neste spørsmål» shows only after a pick; on the last question it reads «Se resultatet». */
export function nextLabel(position: QuizPosition, total: number): string {
  return isLastQuestion(position, total) ? "Se resultatet" : "Neste spørsmål";
}

/** Go to the next question. Ignored before a pick and on the last question. */
export function nextQuestion(position: QuizPosition, total: number): QuizPosition {
  if (position.picked === null || isLastQuestion(position, total)) return position;
  return { index: position.index + 1, picked: null };
}

/** «Spørsmål 3 av 12». */
export function progressText(position: QuizPosition, total: number): string {
  return `Spørsmål ${position.index + 1} av ${total}`;
}

/** How one option looks and what it says. `rest` has no second line. */
export type OptionState = "rest" | "right" | "wrong" | "locked";

export function optionState(
  position: QuizPosition,
  option: number,
  correctIndex: number,
): OptionState {
  if (position.picked === null) return "rest";
  if (option === correctIndex) return "right";
  if (option === position.picked) return "wrong";
  return "locked";
}

/** The second line of an option, so right and wrong never rest on colour alone. */
export function optionNote(
  position: QuizPosition,
  option: number,
  correctIndex: number,
): string | null {
  const state = optionState(position, option, correctIndex);
  if (state === "wrong") return "Feil – ditt svar";
  if (state === "right") return position.picked === option ? "Riktig – ditt svar" : "Riktig svar";
  return null;
}

/** The text of the polite live region right after the pick (EXPERIENCE.md). */
export function feedbackText(
  position: QuizPosition,
  correctIndex: number,
  correctAnswer: string,
): string {
  if (position.picked === null) return "";
  return position.picked === correctIndex ? "Riktig." : `Feil. Riktig svar er: ${correctAnswer}.`;
}
