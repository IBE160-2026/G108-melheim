import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { tags, textOf } from "@/test/markup";
import { ConfirmDialog } from "./ConfirmDialog";
import { openModal, returnFocus } from "./dialogFocus";

function markup(overrides: { busy?: boolean; error?: string | null } = {}) {
  return renderToStaticMarkup(
    <ConfirmDialog
      title="Slette studiesettet?"
      body="«Cellebiologi», notatene og de 15 kortene blir slettet for godt."
      keeps="Du beholder XP og rekken."
      cancelLabel="Avbryt"
      confirmLabel="Slett"
      confirmBusyLabel="Sletter …"
      busy={overrides.busy ?? false}
      error={overrides.error}
      onCancel={() => {}}
      onConfirm={() => {}}
      opener={{ current: null }}
    />,
  );
}

describe("confirm dialog (UX-DR29)", () => {
  it("FR-29: is a native <dialog> labelled by its title and described by its body", () => {
    const html = markup();
    const dialog = tags(html, "dialog")[0];
    const titleId = tags(html, "h2")[0].id;
    expect(dialog["aria-labelledby"]).toBe(titleId);
    const bodyTag = tags(html, "p").find((p) => p.id === dialog["aria-describedby"]);
    expect(bodyTag).toBeDefined();
    expect(textOf(html)).toContain("Slette studiesettet?");
    expect(textOf(html)).toContain("Du beholder XP og rekken.");
  });

  it("FR-29: «Avbryt» comes first and carries the focus marker; «Slett» goes busy", () => {
    const buttons = tags(markup(), "button");
    expect(buttons[0]["data-safe"]).toBe("true");
    expect(textOf(markup())).toContain("AvbrytSlett");
    const busy = markup({ busy: true });
    expect(tags(busy, "button")[1]["aria-disabled"]).toBe("true");
    expect(textOf(busy)).toContain("Sletter …");
    expect(tags(busy, "button")[1].disabled).toBeUndefined();
  });

  it("NFR-11: an error shows in an alert inside the dialog", () => {
    expect(markup({ error: "Noe gikk galt" })).toMatch(/role="alert"[^>]*>Noe gikk galt</);
  });
});

describe("dialog focus (NFR-9)", () => {
  it("opens as a modal and starts focus on the safe button", () => {
    const dialog = { open: false, showModal: vi.fn() };
    const safe = { focus: vi.fn() };
    openModal(dialog, safe);
    expect(dialog.showModal).toHaveBeenCalledOnce();
    expect(safe.focus).toHaveBeenCalledOnce();
  });

  it("never opens a dialog that is already open", () => {
    const dialog = { open: true, showModal: vi.fn() };
    openModal(dialog, { focus: vi.fn() });
    expect(dialog.showModal).not.toHaveBeenCalled();
  });

  it("gives focus back to the opening control, and copes with none", () => {
    const opener = { focus: vi.fn() };
    returnFocus(opener);
    expect(opener.focus).toHaveBeenCalledOnce();
    expect(() => returnFocus(null)).not.toThrow();
  });
});
