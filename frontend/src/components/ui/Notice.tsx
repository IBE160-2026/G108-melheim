import type { ReactNode } from "react";
import styles from "./Notice.module.css";

type NoticeProps = {
  /** Decorative icon at the start of the title (hidden from screen readers). */
  icon: ReactNode;
  title: string;
  children: ReactNode;
  /** Heading level of the title, so the page outline stays in order. */
  headingLevel?: 2 | 3;
};

/**
 * A quiet panel with an icon, a bold title and `muted` text (DESIGN.md,
 * `notice`). Used for the privacy notice, «Slik sjekker du et kort» and the
 * «fewer items» message. Not pressable, so it has no shadow.
 */
export function Notice({ icon, title, children, headingLevel = 2 }: NoticeProps) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    <section className={styles.notice}>
      <Heading className={styles.title}>
        <span className={styles.icon}>{icon}</span>
        {title}
      </Heading>
      <p className={styles.body}>{children}</p>
    </section>
  );
}
