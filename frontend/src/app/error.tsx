"use client";

import { MessageView } from "@/components/ui/MessageView";
import { PageFrame } from "@/components/ui/PageFrame";
import { PrimaryButton } from "@/components/ui/PrimaryButton";
import { UtilityLink } from "@/components/ui/UtilityLink";
import { crashPage } from "@/lib/errors";

/**
 * Crash fallback page (NFR-11, UX-DR52) for an error while a page renders.
 * The error itself is never shown: no code, trace or path.
 */
export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <PageFrame>
      <title>Noe gikk galt – AI Study Buddy</title>
      <MessageView message={crashPage}>
        <PrimaryButton onClick={() => retry()}>Prøv igjen</PrimaryButton>
        <UtilityLink href="/" fullLoad>
          Til hjem
        </UtilityLink>
      </MessageView>
    </PageFrame>
  );
}
