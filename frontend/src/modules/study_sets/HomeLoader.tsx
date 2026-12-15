"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageView } from "@/components/ui/MessageView";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { UtilityLink } from "@/components/ui/UtilityLink";
import { ApiError, isNetworkError } from "@/lib/api/client";
import { crashPage, networkPage } from "@/lib/errors";
import { getProgress, type Progress } from "@/modules/progress/api";
import { listStudySets, type SetSummary } from "./api";
import { takeDeletedName } from "./deletedName";
import { HomeView } from "./HomeView";

type State =
  | { kind: "loading" }
  | { kind: "ready"; sets: SetSummary[]; progress: Progress | null }
  | { kind: "failed"; network: boolean };

/** Loads the student's study sets for home and shows `HomeView` (FR-28). */
export function HomeLoader() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [deletedName, setDeletedName] = useState<string | null>(null);

  const load = useCallback(() => {
    // The HUD is a bonus on home: if only the progress call fails, the list still shows.
    Promise.all([listStudySets(), getProgress().catch(() => null)])
      .then(([sets, progress]) => {
        // Read once (it is removed as it is read), so a reload does not show «er slettet» again.
        const name = takeDeletedName();
        if (name !== null) setDeletedName(name);
        setState({ kind: "ready", sets, progress });
      })
      .catch((error: unknown) => {
        // 401: apiFetch is already sending the browser to the log-in page.
        if (error instanceof ApiError && error.status === 401) return;
        setState({ kind: "failed", network: isNetworkError(error) });
      });
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  if (state.kind === "ready")
    return <HomeView sets={state.sets} progress={state.progress} deletedName={deletedName} />;
  if (state.kind === "failed") {
    return (
      <>
        <title>Noe gikk galt – AI Study Buddy</title>
        <MessageView message={state.network ? networkPage : crashPage}>
          <PrimaryButton
            onClick={() => {
              setState({ kind: "loading" });
              load();
            }}
          >
            Prøv igjen
          </PrimaryButton>
          <UtilityLink href="/" fullLoad>
            Til hjem
          </UtilityLink>
        </MessageView>
      </>
    );
  }
  // Loading: the same view with no list yet, so the <h1> stays one element and keeps focus.
  return <HomeView sets={null} />;
}
