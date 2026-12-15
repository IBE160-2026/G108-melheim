import type { Metadata } from "next";
import { PageFrame } from "@/components/ui/PageFrame";
import { SignUpView } from "@/modules/identity/SignUpView";

export const metadata: Metadata = {
  title: "Lag en konto – AI Study Buddy",
};

export default function SignUpPage() {
  return (
    <PageFrame>
      <SignUpView />
    </PageFrame>
  );
}
