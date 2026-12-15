import { DocumentIcon } from "@/components/ui/Icons";
import { PrimaryLink } from "@/components/ui/PrimaryLink";
import { UtilityLink } from "@/components/ui/UtilityLink";
import type { Progress } from "@/modules/progress/api";
import { HudPanel } from "@/modules/progress/HudPanel";
import type { SetSummary } from "./api";
import { DeletedNotice } from "./DeletedNotice";
import { EmptyState } from "./EmptyState";
import { StudySetCard } from "./StudySetCard";
import styles from "./HomeView.module.css";

/**
 * The home page content (FR-28): the student's study sets, newest first, or the empty
 * state when there are none, under the HUD panel (Story 3.4) with the numbers from
 * `GET /api/progress`. `deletedName` is the set just deleted (FR-29).
 */
export function HomeView({
  sets,
  progress = null,
  deletedName = null,
}: {
  /** `null` while the list is loading: the heading shows and the rest follows. */
  sets: SetSummary[] | null;
  /** `null` while loading or when the progress call failed: no HUD then. */
  progress?: Progress | null;
  deletedName?: string | null;
}) {
  return (
    <div className={styles.view}>
      <div className={styles.top}>
        <h1 className={styles.title}>Hjem</h1>
        {sets !== null && sets.length > 0 ? (
          <>
            <UtilityLink href="/legg-til" className={styles.addSmall}>
              Legg til
            </UtilityLink>
            <PrimaryLink href="/legg-til" className={styles.addBig}>
              Legg til notater
            </PrimaryLink>
          </>
        ) : null}
      </div>
      <div className={styles.columns}>
        {progress !== null && sets !== null ? (
          <HudPanel progress={progress} hasSets={sets.length > 0} />
        ) : null}
        <div
          className={
            progress !== null && sets !== null ? styles.main : `${styles.main} ${styles.mainFull}`
          }
        >
          {deletedName !== null ? <DeletedNotice name={deletedName} /> : null}
          {sets === null ? (
            <p role="status" className={styles.loading}>
              Henter studiesettene dine …
            </p>
          ) : sets.length === 0 ? (
            <EmptyState />
          ) : (
            <>
              <section className={styles.list} aria-labelledby="set-list-title">
                <h2 id="set-list-title" className={styles.listTitle}>
                  Studiesettene dine
                  <span className={styles.desktopOnly}>
                    {" "}
                    · {sets.length} studiesett. Nyeste først.
                  </span>
                </h2>
                <ul className={styles.cards} role="list">
                  {sets.map((summary) => (
                    <li key={summary.id}>
                      <StudySetCard summary={summary} />
                    </li>
                  ))}
                </ul>
              </section>
              <p className={styles.strip}>
                <span className={styles.stripIcon} aria-hidden="true">
                  <DocumentIcon size={20} />
                </span>
                <span>
                  Hvert kort viser et sitat fra notatene dine, med sidetall når notatene er en PDF.
                  <br />
                  Laget av KI? Sjekk sitatet før du stoler på svaret.
                </span>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
