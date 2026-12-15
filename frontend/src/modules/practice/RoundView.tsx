"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { NotFoundContent } from "@/app/NotFoundView";
import { MessageView } from "@/components/ui/MessageView";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { UtilityLink } from "@/components/ui/UtilityLink";
import { ApiError, isNetworkError } from "@/lib/api/client";
import { crashPage, networkPage } from "@/lib/errors";
import { getStudySet, type SetDetail } from "@/modules/study_sets/api";
import styles from "@/modules/study_sets/StudySetPage.module.css";
import type { CompletionResult } from "./api";
import { FlashcardRound } from "./FlashcardRound";
import { RoundEnd } from "./RoundEnd";

type State =
  | { kind: "loading" }
  | { kind: "round"; detail: SetDetail }
  | { kind: "end"; detail: SetDetail; result: CompletionResult }
  | { kind: "not_found" }
  | { kind: "failed"; network: boolean };

/** `?fullfort=1`: the round was finished, so a reload goes to the set page (no new completion). */
function isFinishedUrl(): boolean {
  return new URLSearchParams(window.location.search).get("fullfort") === "1";
}

/**
 * Loads the set for `/studiesett/{id}/kort` and starts the round at once (FR-21). A set still
 * being made goes to `/lager/{id}`; another student's or a deleted set shows the not-found
 * page. When the round is stored the URL becomes `?fullfort=1` and the end screen shows.
 */
export function RoundView() {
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
        // A ready set always has cards; without any there is nothing to practise.
        setState(detail.items.length > 0 ? { kind: "round", detail } : { kind: "not_found" }),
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

  if (state.kind === "round") {
    const { detail } = state;
    return (
      <>
        <title>{`${detail.name} – AI Study Buddy`}</title>
        <FlashcardRound
          key={detail.id}
          detail={detail}
          onDone={(result) => {
            window.history.replaceState(null, "", `${window.location.pathname}?fullfort=1`);
            setState({ kind: "end", detail, result });
          }}
          onGone={(reason) => {
            if (reason === "not_ready") router.replace(`/lager/${id}`);
            else setState({ kind: "not_found" });
          }}
          onLeave={() => router.push(`/studiesett/${id}`)}
        />
      </>
    );
  }
  if (state.kind === "end") {
    return (
      <>
        <title>{`${state.detail.name} – AI Study Buddy`}</title>
        <RoundEnd name={state.detail.name} total={state.result.total} />
      </>
    );
  }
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
      Henter kortene …
    </p>
  );
}
