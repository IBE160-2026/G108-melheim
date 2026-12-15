import type { Metadata } from "next";
import { LoggedInShell } from "@/modules/identity/LoggedInShell";
import { QuizView } from "@/modules/practice/QuizView";

// The set's own name is put in <title> by the view once it has loaded.
export const metadata: Metadata = {
  title: "Quiz – AI Study Buddy",
};

export default function QuizRoute() {
  return (
    <LoggedInShell>
      <QuizView />
    </LoggedInShell>
  );
}
