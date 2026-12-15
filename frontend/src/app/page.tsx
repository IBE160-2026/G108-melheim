import type { Metadata } from "next";
import { LoggedInShell } from "@/modules/identity/LoggedInShell";
import { HomeView } from "@/modules/study_sets/HomeView";

export const metadata: Metadata = {
  title: "Hjem – AI Study Buddy",
};

// Home, for logged-in students only (src/proxy.ts sends visitors with no
// session to /logg-inn). The shell checks the session; the view is the empty
// state until Story 2.6 lists study sets.
export default function HomePage() {
  return (
    <LoggedInShell>
      <HomeView />
    </LoggedInShell>
  );
}
