"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ReactNode } from "react";
import { NotFoundContent } from "@/app/NotFoundView";
import { MessageView } from "@/components/ui/MessageView";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { UtilityLink } from "@/components/ui/UtilityLink";
import { ApiError, isNetworkError } from "@/lib/api/client";
import { crashPage, networkPage } from "@/lib/errors";
import { getStudySet, type SetDetail } from "@/modules/study_sets/api";
import styles from "@/modules/study_sets/StudySetPage.module.css";

type State =
  | { kind: "loading" }
  | { kind: "ready"; detail: SetDetail }
  | { kind: "not_found" }
  | { kind: "failed"; network: boolean };

/** `?fullfort=1`: the round was finished, so a reload goes to the set page (no new completion). */
function isFinishedUrl(): boolean {
  return new URLSearchParams(window.location.search).get("fullfort") === "1";
}

/**
 * Loads the set for a practice page (`/studiesett/{id}/kort` or `/quiz`) and hands it to
 * `children`. A set still being made goes to `/lager/{id}`; another student's or a deleted set
 * shows the not-found page; a reload of a finished round (`?fullfort=1`) goes to the set page.
 * Shared by the flashcard round and the quiz, so both treat these cases the same way.
 */
export function PracticeLoader({
  loadingText,
  children,
}: {
  /** The status line while the set loads, such as «Henter kortene …». */
  loadingText: string;
  children: (detail: SetDetail) => ReactNode;
}) {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const [state, setState] = useState<State>({ kind: "loading" });

  const fetchSet = useCallback(() => {
    if (isFinishedUrl()) {
      router.replace(`/studiesett/${id}`);
      return;
    }
    getStudySet(id)
      .then((detail) =>
        // A ready set always has items; without any there is nothing to practise.
        setState(detail.items.length > 0 ? { kind: "ready", detail } : { kind: "not_found" }),
      )
      .catch((error: unknown) => {
        // 401: apiFetch is already sending the browser to the log-in page.
        if (error instanceof ApiError && error.status === 401) return;
        if (error instanceof ApiError && error.code === "set_not_ready") {
          router.replace(`/lager/${id}`);
          return;
        }
        if (error instanceof ApiError && error.code === "not_found") {
          setState({ kind: "not_found" });
          return;
        }
        setState({ kind: "failed", network: isNetworkError(error) });
      });
  }, [id, router]);

  useEffect(() => {
    fetchSet();
  }, [fetchSet]);

  function retry() {
    setState({ kind: "loading" });
    fetchSet();
  }

  if (state.kind === "ready") return <>{children(state.detail)}</>;
  if (state.kind === "not_found") {
    return (
      <>
        <title>Fant ikke siden – AI Study Buddy</title>
        <NotFoundContent loggedIn={true} />
      </>
    );
  }
  if (state.kind === "failed") {
    return (
      <>
        <title>Noe gikk galt – AI Study Buddy</title>
        <MessageView message={state.network ? networkPage : crashPage}>
          <PrimaryButton onClick={retry}>Prøv igjen</PrimaryButton>
          <UtilityLink href="/">Til hjem</UtilityLink>
        </MessageView>
      </>
    );
  }
  return (
    <p role="status" className={styles.loading}>
      {loadingText}
    </p>
  );
}
