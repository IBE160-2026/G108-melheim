"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { NotFoundContent } from "@/app/NotFoundView";
import type { SetDetail } from "@/modules/study_sets/api";
import type { CompletionResult } from "./api";
import { FlashcardRound } from "./FlashcardRound";
import { PracticeLoader } from "./PracticeLoader";
import { RoundEnd } from "./RoundEnd";

/** One round: the cards, then (when the round is stored) the end screen. */
function RoundSession({ detail }: { detail: SetDetail }) {
  const router = useRouter();
  const [result, setResult] = useState<CompletionResult | null>(null);
  const [gone, setGone] = useState(false);
  const id = detail.id;

  if (gone) {
    return (
      <>
        <title>Fant ikke siden – AI Study Buddy</title>
        <NotFoundContent loggedIn={true} />
      </>
    );
  }
  if (result) {
    return (
      <>
        <title>{`${detail.name} – AI Study Buddy`}</title>
        <RoundEnd id={id} name={detail.name} total={result.total} firstToday={result.first_today} />
      </>
    );
  }
  return (
    <>
      <title>{`${detail.name} – AI Study Buddy`}</title>
      <FlashcardRound
        key={detail.id}
        detail={detail}
        onDone={(done) => {
          window.history.replaceState(null, "", `${window.location.pathname}?fullfort=1`);
          setResult(done);
        }}
        onGone={(reason) => {
          if (reason === "not_ready") router.replace(`/lager/${id}`);
          else setGone(true);
        }}
        onLeave={() => router.push(`/studiesett/${id}`)}
      />
    </>
  );
}

/**
 * `/studiesett/{id}/kort`: loads the set and starts the round at once (FR-21). See
 * `PracticeLoader` for the not-ready, not-found and reload cases.
 */
export function RoundView() {
  const params = useParams<{ id: string }>();
  return (
    <PracticeLoader key={params.id} loadingText="Henter kortene …">
      {(detail) => <RoundSession detail={detail} />}
    </PracticeLoader>
  );
}
