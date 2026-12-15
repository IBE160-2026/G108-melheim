import { HudPods } from "@/components/ui/HudPods";
import { BackLink } from "@/components/ui/BackLink";
import { InfoIcon } from "@/components/ui/Icons";
import { Notice } from "@/components/ui/Notice";
import { GenerationLabel } from "@/components/ui/generation-label/GenerationLabel";
import { fewerItemsText, showsFewerItems } from "@/components/ui/generation-label/labels";
import type { Progress } from "@/modules/progress/api";
import type { SetDetail } from "./api";
import { ActionTile } from "./ActionTile";
import { DeleteSetControl } from "./DeleteSetControl";
import styles from "./StudySetPage.module.css";

const dateFormat = new Intl.DateTimeFormat("nb-NO", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "Europe/Oslo",
});

/** «12 kort» / «1 kort»: the item count as shown under the name. */
export function itemCountText(n: number): string {
  return `${n} kort`;
}

/**
 * The study set page (FR-13, FR-14): name, count and date, the generation
 * label, the «fewer items» notice and «Slik sjekker du et kort». The name is
 * plain text: React escapes it (NFR-7). «Start quiz» and «Start kortrunde» open the quiz and the
 * flashcard round (FR-21, FR-23).
 */
export function StudySetPage({
  detail,
  progress = null,
  onDeleted,
}: {
  detail: SetDetail;
  /** For the HUD pods and the numbers in the delete dialog; `null` when not loaded. */
  progress?: Progress | null;
  /** Called after «Slett studiesett» worked; the view sends the browser home. */
  onDeleted: () => void;
}) {
  return (
    <div className={styles.view}>
      {/* React puts it in <head>, over the page's own title. */}
      <title>{`${detail.name} – AI Study Buddy`}</title>
      <HudPods progress={progress} />
      <BackLink />
      <div className={styles.head}>
        <h1 className={styles.title}>{detail.name}</h1>
        <p className={styles.meta}>
          {itemCountText(detail.item_count)} · {dateFormat.format(new Date(detail.created_at))}
        </p>
      </div>
      <GenerationLabel cause={detail.cause} />
      <ActionTile
        href={`/studiesett/${detail.id}/quiz`}
        title="Start quiz"
        meta={`${detail.item_count} spørsmål · 10 XP per riktig svar`}
        tone="primary"
      />
      <ActionTile
        href={`/studiesett/${detail.id}/kort`}
        title="Start kortrunde"
        meta={`${itemCountText(detail.item_count)} · teller for rekken`}
      />
      {showsFewerItems(detail.item_count) ? (
        <Notice icon={<InfoIcon />} title="Færre kort enn vanlig">
          {fewerItemsText(detail.cause, detail.item_count)}
        </Notice>
      ) : null}
      <Notice icon={<InfoIcon />} title="Slik sjekker du et kort">
        Hvert kort og spørsmål viser et sitat fra notatene dine, med sidetall når notatene er en
        PDF. Ser noe rart ut? Les sitatet. Notatene dine gjelder.
      </Notice>
      <DeleteSetControl
        id={detail.id}
        name={detail.name}
        itemCount={detail.item_count}
        progress={progress}
        onDeleted={onDeleted}
      />
    </div>
  );
}
