import type { Metadata } from "next";
import { LoggedInShell } from "@/modules/identity/LoggedInShell";
import { AddNotesView } from "@/modules/notes/AddNotesView";

export const metadata: Metadata = {
  title: "Legg til notater – AI Study Buddy",
};

export default function AddNotesPage() {
  return (
    <LoggedInShell>
      <AddNotesView />
    </LoggedInShell>
  );
}
