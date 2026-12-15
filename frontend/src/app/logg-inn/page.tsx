import type { Metadata } from "next";
import { PageFrame } from "@/components/ui/PageFrame";
import { LogInView } from "@/modules/identity/LogInView";

export const metadata: Metadata = {
  title: "Logg inn – AI Study Buddy",
};

export default function LogInPage() {
  return (
    <PageFrame>
      <LogInView />
    </PageFrame>
  );
}
