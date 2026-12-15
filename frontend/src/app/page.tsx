import type { Metadata } from "next";
import { LoggedInShell } from "@/modules/identity/LoggedInShell";
import { HomeLoader } from "@/modules/study_sets/HomeLoader";

export const metadata: Metadata = {
  title: "Hjem – AI Study Buddy",
};

// Home, for logged-in students only (src/proxy.ts sends visitors with no
// session to /logg-inn). The shell checks the session; the loader lists the
// student's study sets (Story 2.6).
export default function HomePage() {
  return (
    <LoggedInShell wide>
      <HomeLoader />
    </LoggedInShell>
  );
}
