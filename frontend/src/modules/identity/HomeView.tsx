"use client";

import { LoggedInShell } from "./LoggedInShell";
import styles from "./HomeView.module.css";

/**
 * Home until Story 1.5 brings the empty state (from `src/modules/study_sets/`):
 * the heading and who is logged in, behind the logged-in check.
 */
export function HomeView() {
  return (
    <LoggedInShell>
      {(me) => (
        <div className={styles.view}>
          <h1 className={styles.title}>Hjem</h1>
          {/* Plain text: React escapes the username, never HTML (NFR-7). */}
          <p className={styles.who}>Du er logget inn som {me.username}.</p>
        </div>
      )}
    </LoggedInShell>
  );
}
