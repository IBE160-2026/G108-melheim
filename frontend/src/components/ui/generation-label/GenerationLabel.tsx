import { DocumentIcon } from "@/components/ui/Icons";
import { causeLabels, type Cause } from "./labels";
import styles from "./GenerationLabel.module.css";

/**
 * Shows how a study set was made (FR-14, DESIGN.md `generation-label`): an
 * outline badge and two short lines. Calm, like a fact; it wraps at 360 px and
 * the wording is never shortened.
 */
export function GenerationLabel({ cause }: { cause: Cause }) {
  const label = causeLabels[cause];
  return (
    <div className={styles.label}>
      <span className={styles.badge} aria-hidden="true">
        {label.badge === "ki" ? "KI" : <DocumentIcon size={18} />}
      </span>
      <p className={styles.text}>
        <span className={styles.line1}>{label.line1}</span>
        {label.line2 ? <span className={styles.line2}>{label.line2}</span> : null}
      </p>
    </div>
  );
}
