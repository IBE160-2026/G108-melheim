"use client";

import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { MessageView } from "@/components/ui/MessageView";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { UtilityLink } from "@/components/ui/UtilityLink";
import { ApiError, isNetworkError } from "@/lib/api/client";
import { crashPage, networkPage } from "@/lib/errors";
import { NotFoundContent } from "@/app/NotFoundView";
import { useProgress } from "@/modules/progress/useProgress";
import { getStudySet, type SetDetail } from "./api";
import { StudySetPage } from "./StudySetPage";
import styles from "./StudySetPage.module.css";

type State =
  | { kind: "loading" }
  | { kind: "ready"; detail: SetDetail }
  | { kind: "not_found" }
  | { kind: "failed"; network: boolean };

/**
 * Loads one study set for `/studiesett/{id}` and shows it, the not-found page
 * (also for another student's set, FR-4) or a crash message with «Prøv igjen».
 */
export function StudySetView() {
  const router = useRouter();
  const params = useParams<{ id: string }>();
  const id = params.id;
  const progress = useProgress();
  const [state, setState] = useState<State>({ kind: "loading" });

  const fetchSet = useCallback(() => {
    getStudySet(id)
      .then((detail) => setState({ kind: "ready", detail }))
      .catch((error: unknown) => {
        // 401: apiFetch is already sending the browser to the log-in page.
        if (error instanceof ApiError && error.status === 401) return;
        // Still being made: the set is never shown half-made (AD-5).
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

  if (state.kind === "ready")
    return (
      <StudySetPage
        detail={state.detail}
        progress={progress}
        onDeleted={() => router.replace("/")}
      />
    );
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
  // Loading: a short status line, so a screen reader does not meet an empty page.
  return (
    <p role="status" className={styles.loading}>
      Henter studiesettet …
    </p>
  );
}
