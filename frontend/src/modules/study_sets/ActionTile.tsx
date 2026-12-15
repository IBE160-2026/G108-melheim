import Link from "next/link";
import styles from "./ActionTile.module.css";

/**
 * An action tile on the set page (DESIGN.md `action-tile`): a title and a meta
 * line, as one link to the practice page.
 */
export function ActionTile({
  href,
  title,
  meta,
  tone = "secondary",
}: {
  href: string;
  title: string;
  meta: string;
  /** `primary` (coin) for the quiz, `secondary` for the flashcard round. */
  tone?: "primary" | "secondary";
}) {
  return (
    <Link href={href} className={`${styles.tile} ${tone === "primary" ? styles.primary : ""}`}>
      <span className={styles.title}>{title}</span>
      <span className={styles.meta}>{meta}</span>
    </Link>
  );
}
