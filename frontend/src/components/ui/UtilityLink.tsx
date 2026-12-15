import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import styles from "./UtilityLink.module.css";

type UtilityLinkProps =
  | (ComponentProps<typeof Link> & { fullLoad?: false })
  | {
      /**
       * A plain `<a>` with a full page load instead of a client-side route
       * change, for example «Til hjem» from a crash fallback shown on home
       * itself. It takes only a string `href`, children and a class.
       */
      fullLoad: true;
      href: string;
      children: ReactNode;
      className?: string;
    };

/**
 * A minor control as a link (DESIGN.md, `button-utility`): panel fill, 2 px
 * `line` outline, no shadow, at least 44 × 44 px.
 */
export function UtilityLink(props: UtilityLinkProps) {
  const classes = `${styles.utility} ${props.className ?? ""}`;
  if (props.fullLoad) {
    return (
      <a href={props.href} className={classes}>
        {props.children}
      </a>
    );
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { fullLoad, className, ...linkProps } = props;
  return <Link {...linkProps} className={classes} />;
}
