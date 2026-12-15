"use client";

import { useParams, useRouter } from "next/navigation";
import { PracticeLoader } from "./PracticeLoader";
import { QuizRound } from "./QuizRound";

/**
 * `/studiesett/{id}/quiz`: loads the set and starts the quiz at question 1 (FR-23). See
 * `PracticeLoader` for the not-ready, not-found and reload cases. Until Story 3.3 adds the
 * result, «Se resultatet» returns to the study set page.
 */
export function QuizView() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  return (
    <PracticeLoader key={id} loadingText="Henter spørsmålene …">
      {(detail) => (
        <>
          <title>{`${detail.name} – AI Study Buddy`}</title>
          <QuizRound
            key={detail.id}
            detail={detail}
            onFinished={() => router.push(`/studiesett/${id}`)}
            onLeave={() => router.push(`/studiesett/${id}`)}
          />
        </>
      )}
    </PracticeLoader>
  );
}
