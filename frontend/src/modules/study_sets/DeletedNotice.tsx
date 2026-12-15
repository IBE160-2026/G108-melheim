"use client";

import { useEffect, useRef } from "react";
import { deletedText } from "./deletedName";
import styles from "./DeletedNotice.module.css";

/**
 * «{navn} er slettet.» at the top of home. It takes focus once (`tabindex="-1"`), so a
 * keyboard or screen reader user hears it. The name is plain text (NFR-7).
 */
export function DeletedNotice({ name }: { name: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    ref.current?.focus();
  }, []);
  return (
    <p ref={ref} tabIndex={-1} role="status" className={styles.notice}>
      {deletedText(name)}
    </p>
  );
}
