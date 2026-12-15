import type { Metadata } from "next";
import Link from "next/link";
import { CoinIcon, FlagIcon, FlameIcon } from "@/components/ui/icons";
import { Logo } from "@/components/ui/Logo";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: "Start – AI Study Buddy",
};

// Start page in the Pocket Arcade style. Log-in and sign-up arrive in
// Stories 1.3 and 1.4; until then this page only introduces the site.
export default function StartPage() {
  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link href="/" className={styles.brand}>
          <Logo size={32} />
          <span>AI Study Buddy</span>
        </Link>
      </header>
      <main className={styles.main}>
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
      </main>
    </div>
  );
}
