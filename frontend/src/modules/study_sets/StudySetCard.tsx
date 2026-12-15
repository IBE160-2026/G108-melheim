import Link from "next/link";
import { PrimaryLink } from "@/components/ui/PrimaryLink";
import { SecondaryLink } from "@/components/ui/SecondaryLink";
import { GenerationLabel } from "@/components/ui/generation-label/GenerationLabel";
import type { SetSummary } from "./api";
import styles from "./StudySetCard.module.css";

const dayFormat = new Intl.DateTimeFormat("nb-NO", {
  day: "numeric",
  month: "short",
  timeZone: "Europe/Oslo",
});

/** «9. des»: the day and short month in Oslo time, without the dot after the month. */
export function shortDate(iso: string): string {
  const parts = dayFormat.formatToParts(new Date(iso));
  const day = parts.find((p) => p.type === "day")?.value ?? "";
  const month = (parts.find((p) => p.type === "month")?.value ?? "").replace(/\.$/, "");
  return `${day}. ${month}`;
}

/** «15 kort · 9. des» (UX-DR8). */
export function metaText(itemCount: number, createdAt: string): string {
  return `${itemCount} kort · ${shortDate(createdAt)}`;
}

/**
 * A study set on home (UX-DR8): the name links to the set page, then the meta line and the
 * generation label. Stacked on a phone, a wide row on desktop with the «Quiz» and «Kort»
 * buttons on the right. The name is plain text (NFR-7).
 */
export function StudySetCard({ summary }: { summary: SetSummary }) {
  return (
    <article className={styles.card}>
      <div className={styles.main}>
        <h3 className={styles.name}>
          <Link href={`/studiesett/${summary.id}`} className={styles.link}>
            {summary.name}
          </Link>
        </h3>
        <p className={styles.meta}>{metaText(summary.item_count, summary.created_at)}</p>
      </div>
      <div className={styles.label}>
        <GenerationLabel cause={summary.cause} />
      </div>
      <div className={styles.actions}>
        <PrimaryLink href={`/studiesett/${summary.id}/quiz`} aria-label={`Quiz: ${summary.name}`}>
          Quiz
        </PrimaryLink>
        <SecondaryLink href={`/studiesett/${summary.id}/kort`} aria-label={`Kort: ${summary.name}`}>
          Kort
        </SecondaryLink>
      </div>
    </article>
  );
}
