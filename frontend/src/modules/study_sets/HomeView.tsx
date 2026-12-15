import { EmptyState } from "./EmptyState";
import styles from "./HomeView.module.css";

/**
 * The home page content (FR-28). For now every student sees the empty state:
 * the study set list comes in Story 2.6 and the HUD in Story 3.4, so this page
 * shows no number the server did not send. The one button leads to /legg-til.
 */
export function HomeView() {
  return (
    <div className={styles.view}>
      <h1 className={styles.title}>Hjem</h1>
      <EmptyState />
    </div>
  );
}
