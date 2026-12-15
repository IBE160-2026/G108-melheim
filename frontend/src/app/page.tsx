import type { Metadata } from "next";

// Plain start page. Story 1.2 adds the Pocket Arcade styling.
export const metadata: Metadata = {
  title: "Start – AI Study Buddy",
};

export default function StartPage() {
  return (
    <main>
      <h1>AI Study Buddy</h1>
    </main>
  );
}
