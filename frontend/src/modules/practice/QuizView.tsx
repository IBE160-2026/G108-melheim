"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { NotFoundContent } from "@/app/NotFoundView";
import type { SetDetail } from "@/modules/study_sets/api";
import type { CompletionResult } from "./api";
import { PracticeLoader } from "./PracticeLoader";
import { QuizEnd } from "./QuizEnd";
import { QuizRound } from "./QuizRound";

/** One quiz: the questions, then (when the quiz is stored) the end screen. */
function QuizSession({ detail }: { detail: SetDetail }) {
  const router = useRouter();
  const [result, setResult] = useState<CompletionResult | null>(null);
  const [gone, setGone] = useState(false);
  // A new `attempt` remounts the quiz: question 1, a new attempt id, no picks.
  const [attempt, setAttempt] = useState(0);
  const id = detail.id;

  function retake() {
    window.history.replaceState(null, "", window.location.pathname);
    setResult(null);
    setAttempt((n) => n + 1);
  }

  if (gone) {
    return (
      <>
        <title>Fant ikke siden – AI Study Buddy</title>
        <NotFoundContent loggedIn={true} />
      </>
    );
  }
  return (
    <>
      <title>{`${detail.name} – AI Study Buddy`}</title>
      {result ? (
        <QuizEnd result={result} onRetake={retake} />
      ) : (
        <QuizRound
          key={attempt}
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
          onRetake={retake}
        />
      )}
    </>
  );
}

/**
 * `/studiesett/{id}/quiz`: loads the set and starts the quiz at question 1 (FR-23). See
 * `PracticeLoader` for the not-ready, not-found and reload cases.
 */
export function QuizView() {
  const params = useParams<{ id: string }>();
  return (
    <PracticeLoader key={params.id} loadingText="Henter spørsmålene …">
      {(detail) => <QuizSession detail={detail} />}
    </PracticeLoader>
  );
}
