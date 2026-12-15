import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./SecondaryLink.module.css";

/**
 * A link that looks like the secondary button (DESIGN.md, `button-secondary`), for a second
 * action that goes to another page, such as «Kort» on a study set card.
 */
export function SecondaryLink({ className, ...linkProps }: ComponentProps<typeof Link>) {
  return <Link {...linkProps} className={`${styles.link} ${className ?? ""}`} />;
}
