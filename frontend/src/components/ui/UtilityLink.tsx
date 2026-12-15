import Link from "next/link";
import type { ComponentProps } from "react";
import styles from "./UtilityLink.module.css";

type UtilityLinkProps = ComponentProps<typeof Link> & {
  /**
   * A plain `<a>` with a full page load instead of a client-side route
   * change, for example «Til hjem» from a crash fallback shown on home itself.
   * Takes only `href` and `children` then; `href` must be a string.
   */
  fullLoad?: boolean;
};

/**
 * A minor control as a link (DESIGN.md, `button-utility`): panel fill, 2 px
 * `line` outline, no shadow, at least 44 × 44 px.
 */
export function UtilityLink({ className, fullLoad = false, ...linkProps }: UtilityLinkProps) {
  const classes = `${styles.utility} ${className ?? ""}`;
  if (fullLoad) {
    return (
      <a href={String(linkProps.href)} className={classes}>
        {linkProps.children}
      </a>
    );
  }
  return <Link {...linkProps} className={classes} />;
}
