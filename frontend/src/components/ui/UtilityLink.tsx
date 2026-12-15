import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./UtilityLink.module.css";

/**
 * A minor control as a link (DESIGN.md, `button-utility`): panel fill, 2 px
 * `line` outline, no shadow, at least 44 × 44 px.
 */
export function UtilityLink({ className, ...linkProps }: ComponentProps<typeof Link>) {
  return <Link {...linkProps} className={`${styles.utility} ${className ?? ""}`} />;
}
