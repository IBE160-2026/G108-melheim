import { PrimaryLink } from "@/components/ui/PrimaryLink";
import styles from "./EmptyState.module.css";

/** The three first steps (UX-DR37), in order. */
export const firstSteps = [
  { title: "Legg til notater", detail: "PDF med tekst eller innlimt tekst" },
  { title: "Øv med kort eller quiz", detail: "Fem minutter holder" },
  { title: "Samle XP og bygg rekke", detail: "10 XP per riktig quizsvar" },
] as const;

/**
 * Home before the first study set (UX-DR37, mockup 03): what to do first,
 * as a short path of three steps. The step numbers are drawn markers; the
 * ordered list already tells a screen reader the order.
 */
export function EmptyState() {
  return (
    <section className={styles.empty} aria-labelledby="empty-state-title">
      <h2 id="empty-state-title" className={styles.heading}>
        Første steg: notatene dine
      </h2>
      <p className={styles.body}>
        Last opp en PDF eller lim inn tekst. Vi lager kort og quiz, og hvert spørsmål viser sitatet
        fra notatene det bygger på.
      </p>
      {/* role="list": Safari drops list meaning when list-style is none. */}
      <ol className={styles.steps} role="list">
        {firstSteps.map((step, index) => (
          <li key={step.title} className={styles.step}>
            <span className={styles.marker} aria-hidden="true">
              {index + 1}
            </span>
            <span className={styles.text}>
              <span className={styles.stepTitle}>{step.title}</span>{" "}
              <span className={styles.stepDetail}>{step.detail}</span>
            </span>
          </li>
        ))}
      </ol>
      <PrimaryLink href="/legg-til" className={styles.cta}>
        Legg til notater
      </PrimaryLink>
    </section>
  );
}
