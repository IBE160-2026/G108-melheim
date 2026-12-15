import type { Metadata } from "next";
import { HomeView } from "@/modules/identity/HomeView";

export const metadata: Metadata = {
  title: "Hjem – AI Study Buddy",
};

// Home, for logged-in students only (src/proxy.ts sends visitors to
// /logg-inn). Story 1.5 replaces the view with the empty state.
export default function HomePage() {
  return <HomeView />;
}
