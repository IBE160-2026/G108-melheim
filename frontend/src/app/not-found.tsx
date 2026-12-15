import type { Metadata } from "next";
import { NotFoundView } from "./NotFoundView";

export const metadata: Metadata = {
  title: "Fant ikke siden – AI Study Buddy",
};

// Any unknown address (NFR-11, UX-DR52). In later stories also another
// student's study set, which the backend answers with the same 404 (AD-10).
export default function NotFound() {
  return <NotFoundView />;
}
