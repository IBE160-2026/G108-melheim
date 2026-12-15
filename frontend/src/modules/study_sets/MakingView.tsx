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
import { getSetStatus } from "./api";
import { startPolling, startWaitClock } from "./making";
import { MakingScreen } from "./MakingScreen";

type State =
  | { kind: "making"; name: string | null; aiMode: boolean }
  | { kind: "not_found" }
  | { kind: "failed"; network: boolean };

/**
 * `/lager/{id}`: polls the set's status and opens the study set page by itself when it is
 * ready (FR-15). A reload shows the same wait, or goes straight on if the set is ready.
 * Another student's set gives the not-found page.
 */
export function MakingView() {
  const router = useRouter();
  const id = useParams<{ id: string }>().id;
  const progress = useProgress();
  const [state, setState] = useState<State>({ kind: "making", name: null, aiMode: false });
  const [seconds, setSeconds] = useState(0);
  const [longWait, setLongWait] = useState(false);
  // Counts retries, so the effect starts again after «Prøv igjen».
  const [attempt, setAttempt] = useState(0);

  // Set from the first status answer, so the wait counts from the set's creation.
  const [startedAt, setStartedAt] = useState<number | null>(null);

  useEffect(() => {
    if (startedAt === null) return;
    return startWaitClock({ onSecond: setSeconds, onLongWait: () => setLongWait(true), startedAt });
  }, [startedAt]);

  useEffect(() => {
    return startPolling({
      fetchStatus: () => getSetStatus(id),
      onStatus: (status) => {
        setStartedAt((current) => current ?? Date.parse(status.created_at));
        // Same name and mode: keep the state, so the screen does not re-render every poll.
        setState((current) =>
          current.kind === "making" &&
          current.name === status.name &&
          current.aiMode === status.ai_mode
            ? current
            : { kind: "making", name: status.name, aiMode: status.ai_mode },
        );
      },
      // No «ready» announcement: the new page's title and <h1> say where the student is.
      onReady: () => router.replace(`/studiesett/${id}`),
      onError: (error) => {
        if (error instanceof ApiError && error.code === "not_found") {
          setState({ kind: "not_found" });
          return;
        }
        setState({ kind: "failed", network: isNetworkError(error) });
      },
    });
  }, [id, router, attempt]);

  const retry = useCallback(() => {
    setState({ kind: "making", name: null, aiMode: false });
    setAttempt((n) => n + 1);
  }, []);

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
    <MakingScreen
      name={state.name}
      seconds={seconds}
      longWait={longWait}
      aiMode={state.aiMode}
      progress={progress}
    />
  );
}
