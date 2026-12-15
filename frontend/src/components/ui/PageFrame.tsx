import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import styles from "./PageFrame.module.css";

/**
 * The frame of a logged-out page: one <header> with the logo and the product
 * name (a link home), then one <main> in the 640 px inner column (UX-DR34).
 * Story 1.4/1.5 add the logged-in top bar.
 */
export function PageFrame({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          <Logo size={32} />
          <span>AI Study Buddy</span>
        </Link>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
