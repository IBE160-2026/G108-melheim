/**
 * Focus rules of the confirm dialog (UX-DR29): focus starts on the safe button,
 * and goes back to the control that opened the dialog when it closes. Kept apart
 * from the component so Vitest can check them without a DOM.
 */
export type Focusable = { focus: () => void };
export type ModalDialog = { showModal: () => void; open: boolean };

/** Open the dialog as a modal (never on top of another one) and focus the safe button. */
export function openModal(dialog: ModalDialog, safeButton: Focusable): void {
  if (!dialog.open) dialog.showModal();
  safeButton.focus();
}

/** After the dialog closed, give focus back to what opened it (if it is still there). */
export function returnFocus(opener: Focusable | null | undefined): void {
  opener?.focus();
}
