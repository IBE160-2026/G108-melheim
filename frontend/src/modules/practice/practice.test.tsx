import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ApiError } from "@/lib/api/client";
import { networkErrorText } from "@/lib/errors";
import { tags, textOf } from "@/test/markup";
import type { SetDetail } from "@/modules/study_sets/api";
import type { CompletionResult } from "./api";
import { RoundBody } from "./FlashcardRound";
import { Flashcard } from "./Flashcard";
import { EvidenceCard } from "./EvidenceCard";
import { LevelTrack } from "./LevelTrack";
import { RoundEnd } from "./RoundEnd";
import {
  isLast,
  newAttemptId,
  next,
  nextLabel,
  nodesDone,
  progressText,
  sendCompletion,
  startPosition,
  turn,
} from "./roundState";

function detail(overrides: Partial<SetDetail> = {}): SetDetail {
  const items = [1, 2, 3].map((n) => ({
    id: `item-${n}`,
    position: n,
    question: `Spørsmål ${n}?`,
    options: ["Feil A", `Svar ${n}`, "Feil B", "Feil C"],
    correct_index: 1,
    quote: `Sitat ${n} fra notatene.`,
    page_no: n === 1 ? null : n,
  }));
  return {
    id: "00000000-0000-4000-8000-000000000000",
    name: "Cellebiologi",
    lang: "nn",
    cause: "no_key",
    created_at: "2026-12-15T10:00:00Z",
    item_count: items.length,
    items,
    ...overrides,
  };
}

const noop = () => {};

function body(position = startPosition, extra: { message?: string; failed?: boolean } = {}) {
  return renderToStaticMarkup(
    <RoundBody
      detail={detail()}
      position={position}
      saving={false}
      message={extra.message ?? ""}
      failed={extra.failed ?? false}
      onClose={noop}
      onTurn={noop}
      onNext={noop}
      onRetry={noop}
      closeRef={null}
      frontRef={null}
      answerRef={null}
      retryRef={null}
    />,
  );
}

describe("round position", () => {
  it("FR-21: «Neste kort» is not in the page before the turn, and shows after it", () => {
    expect(textOf(body())).not.toContain("Neste kort");
    expect(textOf(body())).not.toContain("Fullfør runden");
    expect(textOf(body(turn(startPosition)))).toContain("Neste kort");
  });

  it("FR-21: the last card says «Fullfør runden» instead", () => {
    const last = turn({ index: 2, turned: false });
    expect(isLast(last, 3)).toBe(true);
    expect(nextLabel(last, 3)).toBe("Fullfør runden");
    expect(textOf(body(last))).toContain("Fullfør runden");
    expect(textOf(body(last))).not.toContain("Neste kort");
  });

  it("FR-21: next goes on only after the turn, and a second press does nothing", () => {
    expect(next(startPosition, 3)).toBe(startPosition);
    const second = next(turn(startPosition), 3);
    expect(second).toEqual({ index: 1, turned: false });
    // The next card is not turned yet, so another press is ignored.
    expect(next(second, 3)).toBe(second);
  });

  it("FR-21: a turned card stays turned and the cards go in set order", () => {
    const turned = turn(startPosition);
    expect(turn(turned)).toBe(turned);
    expect(progressText({ index: 2, turned: false }, 3)).toBe("Kort 3 av 3");
    expect(nodesDone({ index: 2, turned: false }, 3, false)).toBe(2);
    expect(nodesDone({ index: 2, turned: true }, 3, true)).toBe(3);
  });
});

describe("round page", () => {
  it("FR-21, UX-DR24: close button, progress, hidden level track, label and the front button", () => {
    const html = body();
    expect(html).toContain('aria-label="Avslutt runden"');
    expect(textOf(html)).toContain("Kort 1 av 3");
    expect(html).toContain("Laget uten KI (testmodus).");
    expect(tags(html, "div").some((d) => d["aria-hidden"] === "true")).toBe(true);
    // The question names the single front button; progress and «Snu kortet» describe it.
    const front = tags(html, "button").find((b) => b["aria-labelledby"]);
    expect(front).toBeDefined();
    expect(front?.["aria-describedby"]).toMatch(/^\S+ \S+$/);
    expect(textOf(html)).toContain("Snu kortet");
    expect(textOf(html)).toContain("Neste kommer når du har sett svaret.");
    expect(textOf(html)).toContain("Trykk på kortet eller Space");
  });

  it("NFR-12: question, answer and quote carry the set's language", () => {
    const front = body();
    expect(front).toMatch(/<span[^>]*lang="nn"[^>]*>Spørsmål 1\?<\/span>/);
    const back = body(turn(startPosition));
    expect(back).toMatch(/<p[^>]*lang="nn"[^>]*>Spørsmål 1\?<\/p>/);
    expect(back).toMatch(/<div[^>]*tabindex="-1"[^>]*lang="nn"[^>]*>Svar 1<\/div>/);
    expect(back).toMatch(/<p[^>]*lang="nn"[^>]*>«Sitat 1 fra notatene\.»<\/p>/);
    expect(textOf(back)).toContain("Sitat fra notatene dine");
    expect(textOf(back)).toContain("Stemmer ikke svaret? Notatene dine gjelder.");
  });

  it("FR-21: the failure message sits in an alert that is always in the page, with «Prøv igjen»", () => {
    expect(body()).toMatch(/<div[^>]*role="alert"[^>]*><\/div>/);
    expect(textOf(body())).not.toContain("Prøv igjen");
    const failed = body(turn(startPosition), { message: networkErrorText, failed: true });
    expect(failed).toMatch(/role="alert"[^>]*>Fikk ikke kontakt med nettstedet\./);
    expect(textOf(failed)).toContain("Prøv igjen");
  });

  it("NFR-7: question, answer and quote are plain text, never HTML", () => {
    const html = renderToStaticMarkup(
      <Flashcard
        setName="<i>x</i>"
        number={1}
        progress="Kort 1 av 1"
        question="<script>alert(1)</script>"
        answer="<b>a</b>"
        quote="<u>q</u>"
        pageNo={null}
        lang="nb"
        turned={true}
        onTurn={noop}
        frontRef={null}
        answerRef={null}
      />,
    );
    expect(html).not.toContain("<script>alert");
    expect(html).not.toContain("<b>a</b>");
    expect(html).not.toContain("<u>q</u>");
  });
});

describe("evidence card", () => {
  it("FR-12: shows «side {n}» for a PDF and leaves the stamp out for pasted text", () => {
    expect(textOf(renderToStaticMarkup(<EvidenceCard quote="q" pageNo={6} lang="nb" />))).toContain(
      "side 6",
    );
    const pasted = renderToStaticMarkup(<EvidenceCard quote="q" pageNo={null} lang="nb" />);
    expect(textOf(pasted)).not.toContain("side");
    expect(textOf(pasted)).toContain("«q»");
  });
});

describe("level track", () => {
  it("UX-DR26: a quiz node is a mint check when right, a rose X when wrong, the next is current", () => {
    const html = renderToStaticMarkup(<LevelTrack total={4} done={0} marks={[true, false]} />);
    expect(html.match(/<svg/g) ?? []).toHaveLength(2);
    expect(html.match(/style="left:/g) ?? []).toHaveLength(4);
    expect(html).toContain('aria-hidden="true"');
    // Two answered, one current, one to do.
    expect(html.match(/class="[^"]*(?:right)[^"]*"/g) ?? []).toHaveLength(1);
    expect(html.match(/class="[^"]*(?:wrong)[^"]*"/g) ?? []).toHaveLength(1);
    expect(html.match(/class="[^"]*(?:current)[^"]*"/g) ?? []).toHaveLength(1);
  });

  it("UX-DR30: one node per card, hidden from screen readers, all done on the end screen", () => {
    const html = renderToStaticMarkup(<LevelTrack total={5} done={5} finished />);
    expect(html).toContain('aria-hidden="true"');
    expect(html.match(/style="left:/g) ?? []).toHaveLength(5);
  });
});

describe("end screen", () => {
  const html = renderToStaticMarkup(
    <RoundEnd id="set-9" name="Cellebiologi" total={15} firstToday={false} focusHeading={false} />,
  );

  it("FR-22, UX-DR27: heading, checkpoint, XP note and «Til hjem», no label and no streak numbers", () => {
    expect(html).toMatch(/<h1[^>]*tabindex="-1"[^>]*>Runden er ferdig!<\/h1>/);
    expect(textOf(html)).toContain("Sjekkpunkt nådd: i dag teller for rekken.");
    expect(textOf(html)).toContain(
      "Kortrunder gir ingen XP. Ta quizen for å samle XP på de samme kortene.",
    );
    expect(tags(html, "a").some((a) => a.href === "/")).toBe(true);
    expect(textOf(html)).toContain("Til hjem");
    expect(textOf(html)).not.toContain("Laget");
    // FR-23: «Ta quizen» opens the quiz of the same set.
    expect(tags(html, "a").some((a) => a.href === "/studiesett/set-9/quiz")).toBe(true);
    expect(textOf(html)).toContain("Ta quizen");
    expect(html).toContain('aria-hidden="true"');
  });
});

describe("completion request", () => {
  const result: CompletionResult = {
    kind: "round",
    correct: 0,
    total: 3,
    xp_earned: 0,
    first_today: true,
  };

  it("FR-26: a retry after a lost connection sends the same attempt_id", async () => {
    const sent: string[] = [];
    let lost = true;
    const send = async (id: string) => {
      sent.push(id);
      if (lost) throw new ApiError(0, { code: "server_error", field: null, params: null });
      return result;
    };
    const attemptId = newAttemptId();
    const first = await sendCompletion(attemptId, send);
    expect(first).toEqual({ kind: "failed", message: networkErrorText, network: true });
    lost = false;
    const second = await sendCompletion(attemptId, send);
    expect(second).toEqual({ kind: "done", result });
    expect(sent).toEqual([attemptId, attemptId]);
  });

  it("FR-4, AD-5: not found, not ready and a 401 are told apart from a failure", async () => {
    const fail = (status: number, code: ApiError["code"]) => async () => {
      throw new ApiError(status, { code, field: null, params: null });
    };
    expect(await sendCompletion("x", fail(404, "not_found"))).toEqual({ kind: "not_found" });
    expect(await sendCompletion("x", fail(409, "set_not_ready"))).toEqual({ kind: "not_ready" });
    expect(await sendCompletion("x", fail(401, "not_authenticated"))).toEqual({
      kind: "logged_out",
    });
    const crash = await sendCompletion("x", fail(500, "server_error"));
    expect(crash).toMatchObject({ kind: "failed", network: false });
  });

  it("FR-26: the attempt_id is a UUID v4, new for every round", () => {
    const a = newAttemptId();
    expect(a).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(newAttemptId()).not.toBe(a);
  });
});
