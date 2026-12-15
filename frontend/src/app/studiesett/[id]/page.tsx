import type { Metadata } from "next";
import { LoggedInShell } from "@/modules/identity/LoggedInShell";
import { StudySetView } from "@/modules/study_sets/StudySetView";

// The set's own name is put in <title> by the view once it has loaded.
export const metadata: Metadata = {
  title: "Studiesett – AI Study Buddy",
};

export default function StudySetRoute() {
  return (
    <LoggedInShell>
      <StudySetView />
    </LoggedInShell>
  );
}
