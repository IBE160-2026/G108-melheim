import type { Metadata } from "next";
import { LoggedInShell } from "@/modules/identity/LoggedInShell";
import { RoundView } from "@/modules/practice/RoundView";

// The set's own name is put in <title> by the view once it has loaded.
export const metadata: Metadata = {
  title: "Kortrunde – AI Study Buddy",
};

export default function RoundRoute() {
  return (
    <LoggedInShell>
      <RoundView />
    </LoggedInShell>
  );
}
