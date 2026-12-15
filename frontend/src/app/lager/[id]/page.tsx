import type { Metadata } from "next";
import { LoggedInShell } from "@/modules/identity/LoggedInShell";
import { MakingView } from "@/modules/study_sets/MakingView";

export const metadata: Metadata = {
  title: "Lager studiesettet – AI Study Buddy",
};

export default function MakingRoute() {
  return (
    <LoggedInShell>
      <MakingView />
    </LoggedInShell>
  );
}
