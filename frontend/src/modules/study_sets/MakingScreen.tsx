import { HudPods, type PodNumbers } from "@/components/ui/HudPods";
import { InfoIcon } from "@/components/ui/Icons";
import { Notice } from "@/components/ui/Notice";
import { UtilityLink } from "@/components/ui/UtilityLink";
import { formatWaited } from "./making";
import styles from "./MakingScreen.module.css";

export const makingTexts = {
  title: "Lager studiesettet",
  test: "Vi lager kort og quiz fra setninger i notatene.",
  ai: "KI-en lager kort og quiz fra notatene, og vi sjekker at hvert sitat står i teksten.",
  aiTime: "Opptil 1:30 med KI",
  leaveTitle: "Du kan gå fra siden.",
  leaveBody: "Studiesettet dukker opp på hjemsiden når det er klart.",
  longWait: "Det tar lengre tid enn vanlig. Du kan fortsatt gå fra siden.",
  home: "Gå til hjem",
} as const;

export type MakingScreenProps = {
  /** `null` until the first status answer. */
  name: string | null;
  seconds: number;
  longWait: boolean;
  aiMode: boolean;
  /** For the HUD pods at the top right; `null` shows none. */
  progress?: PodNumbers | null;
};

/**
 * The making screen (mockup 07): a static fanned deck, the set name, a striped bar,
 * the time waited, the mode text and the «you can leave» notice. The bar and the
 * counter are hidden from screen readers; the only live text is the one-time long-wait
 * line, so nothing is announced every second.
 */
export function MakingScreen({
  name,
  seconds,
  longWait,
  aiMode,
  progress = null,
}: MakingScreenProps) {
  return (
    <div className={styles.view}>
      <HudPods progress={progress} />
      <div className={styles.head}>
        <Deck />
        <h1 className={styles.title}>{makingTexts.title}</h1>
        {name ? <p className={styles.name}>«{name}»</p> : null}
      </div>
      <div className={styles.progress}>
        <div className={styles.bar} aria-hidden="true">
          <div className={styles.fill} />
        </div>
        <p className={styles.waited} aria-hidden="true">
          Har ventet {formatWaited(seconds)}
        </p>
      </div>
      <div>
        <p className={styles.mode}>{aiMode ? makingTexts.ai : makingTexts.test}</p>
        {aiMode ? <p className={styles.mode}>{makingTexts.aiTime}</p> : null}
        {/* Always in the page, so the one long-wait line is announced when it is added. */}
        <div role="status" aria-live="polite" aria-atomic="true">
          {longWait ? <p className={styles.long}>{makingTexts.longWait}</p> : null}
        </div>
      </div>
      <Notice icon={<InfoIcon />} title={makingTexts.leaveTitle}>
        {makingTexts.leaveBody}
      </Notice>
      <UtilityLink href="/" className={styles.home}>
        {makingTexts.home}
      </UtilityLink>
    </div>
  );
}

/** Three cards fanned out: flame, mint and paper (DESIGN.md, making a study set). Decorative. */
function Deck() {
  return (
    <svg className={styles.deck} viewBox="0 0 220 190" aria-hidden="true" focusable="false">
      <g transform="rotate(-14 70 100)">
        <rect
          x="10"
          y="22"
          width="112"
          height="148"
          rx="16"
          fill="#ff7a35"
          stroke="#05070a"
          strokeWidth="3"
        />
      </g>
      <g transform="rotate(8 150 100)">
        <rect
          x="88"
          y="22"
          width="112"
          height="148"
          rx="16"
          fill="#3fd9c2"
          stroke="#05070a"
          strokeWidth="3"
        />
      </g>
      <g transform="rotate(-2 110 100)">
        <rect
          x="52"
          y="18"
          width="112"
          height="148"
          rx="16"
          fill="#f6f1e7"
          stroke="#05070a"
          strokeWidth="3"
        />
        <rect x="68" y="50" width="68" height="8" rx="4" fill="#3d4957" />
        <rect x="68" y="70" width="82" height="8" rx="4" fill="#3d4957" />
        <rect x="68" y="90" width="54" height="8" rx="4" fill="#3d4957" />
        <circle cx="140" cy="136" r="13" fill="#ffc93c" stroke="#05070a" strokeWidth="2.5" />
        <circle cx="140" cy="136" r="6.5" fill="none" stroke="#05070a" strokeWidth="2" />
      </g>
    </svg>
  );
}
