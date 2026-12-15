import Link from "next/link";
import type { ReactNode } from "react";
import { Logo } from "@/components/ui/Logo";
import styles from "./PageFrame.module.css";

type PageFrameProps = {
  children: ReactNode;
  /**
   * Controls at the right end of the header. Logged-in pages put «Logg ut»
   * here (the shared app header, Story 1.4); Story 1.5 adds the username.
   */
  headerActions?: ReactNode;
  /** Set while the page waits for data, so screen readers know it is loading. */
  busy?: boolean;
  /** Home only: from 1024 px the main area is as wide as the header (two columns, UX-DR7). */
  wide?: boolean;
};

/**
 * The frame of every page: one <header> with the logo and the product name
 * (a link home) and optional actions, then one <main> in the 640 px inner
 * column (UX-DR34).
 */
export function PageFrame({ children, headerActions, busy = false, wide = false }: PageFrameProps) {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          <Logo size={32} />
          <span>AI Study Buddy</span>
        </Link>
        {headerActions ? <div className={styles.actions}>{headerActions}</div> : null}
      </header>
      <main
        className={wide ? `${styles.main} ${styles.wide}` : styles.main}
        aria-busy={busy ? true : undefined}
      >
        {children}
      </main>
    </div>
  );
}
