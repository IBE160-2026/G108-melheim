import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./PrimaryLink.module.css";

/**
 * A link that looks like the primary button (DESIGN.md, `button-primary`),
 * for a main action that goes to another page, such as «Til hjem».
 */
export function PrimaryLink({ className, ...linkProps }: ComponentProps<typeof Link>) {
  return <Link {...linkProps} className={`${styles.link} ${className ?? ""}`} />;
}
