import { ChevronLeftIcon } from "@/components/ui/Icons";
import { UtilityLink } from "@/components/ui/UtilityLink";
import styles from "./BackLink.module.css";

/** The «‹ Hjem» link at the top left of inner pages (EXPERIENCE.md, Navigation). */
export function BackLink({ href = "/", children = "Hjem" }: { href?: string; children?: string }) {
  return (
    <UtilityLink href={href} className={styles.back}>
      <ChevronLeftIcon />
      {children}
    </UtilityLink>
  );
}
