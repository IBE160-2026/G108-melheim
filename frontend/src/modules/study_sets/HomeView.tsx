import { EmptyState } from "./EmptyState";
import styles from "./HomeView.module.css";

/**
 * The home page content (FR-28). For now every student sees the empty state:
 * the study set list comes in Story 2.6, the «Legg til notater» button in
 * Story 2.1 and the HUD in Story 3.4, so this page has no dead link and shows
 * no number the server did not send.
 */
export function HomeView() {
  return (
    <div className={styles.view}>
      <h1 className={styles.title}>Hjem</h1>
      <EmptyState />
    </div>
  );
}
