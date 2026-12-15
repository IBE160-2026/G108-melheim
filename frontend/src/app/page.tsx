import type { Metadata } from "next";
import { CoinIcon, FlagIcon, FlameIcon } from "@/components/ui/Icons";
import { Logo } from "@/components/ui/Logo";
import { PageFrame } from "@/components/ui/PageFrame";
import { UtilityLink } from "@/components/ui/UtilityLink";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Start – AI Study Buddy",
};

// Start page in the Pocket Arcade style. Story 1.3 adds the link to sign-up;
// log-in arrives in Story 1.4 and the home page in Story 1.5.
export default function StartPage() {
  return (
    <PageFrame>
      <div className={styles.intro}>
        <Logo size={56} />
        <h1 className={styles.title}>AI Study Buddy</h1>
        <p className={styles.pitch}>Notatene dine blir kort og quiz. Øv fem minutter, samle XP.</p>
        {/* A teaser of the game, as on the log-in mockup: not interactive. */}
        <ul className={styles.chips} aria-hidden="true">
          <li className={styles.chip}>
            <CoinIcon />
            XP
          </li>
          <li className={styles.chip}>
            <FlameIcon />
            Rekke
          </li>
          <li className={styles.chip}>
            <FlagIcon />
            Sjekkpunkt
          </li>
        </ul>
        <UtilityLink href="/registrer" className={styles.signUp}>
          Lag en konto
        </UtilityLink>
      </div>
    </PageFrame>
  );
}
