"use client";

import { useEffect, useRef, type ReactNode } from "react";
import type { PageMessage } from "@/lib/errors";
import styles from "./MessageView.module.css";

type MessageViewProps = {
  message: PageMessage;
  /** The ways on, such as «Prøv igjen» and «Til hjem». */
  children?: ReactNode;
};

/**
 * The content of a full-page message: the not-found page and the crash
 * fallback (UX-DR52). The `<h1>` gets focus when the view appears, so a screen
 * reader starts at the message. It never shows a code, trace or path.
 */
export function MessageView({ message, children }: MessageViewProps) {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    heading.current?.focus();
  }, [message.title]);

  return (
    <div className={styles.view}>
      <h1 ref={heading} tabIndex={-1} className={styles.title}>
        {message.title}
      </h1>
      <p className={styles.body}>{message.body}</p>
      {children ? <div className={styles.actions}>{children}</div> : null}
    </div>
  );
}
