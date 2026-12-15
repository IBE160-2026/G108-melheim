import { DocumentIcon } from "@/components/ui/Icons";
import styles from "./EvidenceCard.module.css";

/**
 * The evidence card (DESIGN.md `evidence-card`): the quote from the student's own notes on
 * plain paper, with the page stamp for a PDF. The quote is plain text (NFR-7) and carries the
 * set's language, so a screen reader reads it right.
 */
export function EvidenceCard({
  quote,
  pageNo,
  lang,
}: {
  quote: string;
  /** `null` for pasted text: then there is no stamp. */
  pageNo: number | null;
  lang: string;
}) {
  return (
    <section className={styles.card} aria-labelledby="evidence-title">
      <div className={styles.top}>
        <h2 id="evidence-title" className={styles.title}>
          <DocumentIcon size={18} />
          Sitat fra notatene dine
        </h2>
        {pageNo !== null ? <span className={styles.stamp}>side {pageNo}</span> : null}
      </div>
      <p className={styles.quote} lang={lang}>
        «{quote}»
      </p>
      <p className={styles.note}>Stemmer ikke svaret? Notatene dine gjelder.</p>
    </section>
  );
}
