"use client";

import { useCallback, useEffect, useState } from "react";
import { MessageView } from "@/components/ui/MessageView";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { UtilityLink } from "@/components/ui/UtilityLink";
import { ApiError, isNetworkError } from "@/lib/api/client";
import { crashPage, networkPage } from "@/lib/errors";
import { listStudySets, type SetSummary } from "./api";
import { takeDeletedName } from "./deletedName";
import { HomeView } from "./HomeView";
import homeStyles from "./HomeView.module.css";
import styles from "./StudySetPage.module.css";

type State =
  | { kind: "loading" }
  | { kind: "ready"; sets: SetSummary[] }
  | { kind: "failed"; network: boolean };

/** Loads the student's study sets for home and shows `HomeView` (FR-28). */
export function HomeLoader() {
  const [state, setState] = useState<State>({ kind: "loading" });
  const [deletedName, setDeletedName] = useState<string | null>(null);

  const load = useCallback(() => {
    listStudySets()
      .then((sets) => {
        // Read once (it is removed as it is read), so a reload does not show «er slettet» again.
        const name = takeDeletedName();
        if (name !== null) setDeletedName(name);
        setState({ kind: "ready", sets });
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

  if (state.kind === "ready") return <HomeView sets={state.sets} deletedName={deletedName} />;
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
  // Loading: the heading is already there, so focus after «Prøv igjen» has a place to go.
  return (
    <div className={homeStyles.view}>
      {/* Same structure as HomeView, so the <h1> stays the same element (and keeps focus). */}
      <div className={homeStyles.top}>
        <h1 className={homeStyles.title}>Hjem</h1>
      </div>
      <p role="status" className={styles.loading}>
        Henter studiesettene dine …
      </p>
    </div>
  );
}
