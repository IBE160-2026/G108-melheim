import Link from "next/link";
import styles from "./ActionTile.module.css";

/**
 * An action tile on the set page (DESIGN.md `action-tile`, secondary): a title and a meta
 * line, as one link to the practice page.
 */
export function ActionTile({ href, title, meta }: { href: string; title: string; meta: string }) {
  return (
    <Link href={href} className={styles.tile}>
      <span className={styles.title}>{title}</span>
      <span className={styles.meta}>{meta}</span>
    </Link>
  );
}
