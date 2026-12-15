import { CheckIcon, CloseIcon } from "@/components/ui/Icons";
import styles from "./LevelTrack.module.css";

/**
 * The level track (DESIGN.md `level-track`): one node per card on a rail. Done nodes and the
 * done part of the rail are `ink`, to-do nodes have a `faint` border, the current node is a
 * coin ring with a coin dot. In a quiz answered nodes show a check or an X. Display only, so it is hidden from screen readers; the text
 * «Kort {i} av {n}» carries the position.
 */
export function LevelTrack({
  total,
  done: cardsDone = 0,
  finished = false,
  marks,
}: {
  total: number;
  /** Cards before the current one (flashcard round). Not used when `marks` is given. */
  done?: number;
  /** All nodes done and no current node (the end screen). */
  finished?: boolean;
  /**
   * Quiz: one entry per answered question, true for right. Answered nodes show a check (mint)
   * or an X (rose); `done` is then ignored and the first unanswered node is the current one.
   */
  marks?: boolean[];
}) {
  const done = marks ? marks.length : cardsDone;
  const last = Math.max(total - 1, 1);
  const at = (i: number) => `${(i / last) * 100}%`;
  const doneEnd = finished ? last : Math.min(done, last);
  return (
    <div className={styles.track} aria-hidden="true">
      <span className={styles.rail} />
      <span className={styles.railDone} style={{ width: at(doneEnd) }} />
      {Array.from({ length: total }, (_, i) => {
        if (marks && i < marks.length) {
          return (
            <span
              key={i}
              className={`${styles.node} ${marks[i] ? styles.right : styles.wrong}`}
              style={{ left: at(i) }}
            >
              {marks[i] ? <CheckIcon size={13} /> : <CloseIcon size={13} />}
            </span>
          );
        }
        const state =
          i < done || finished ? styles.done : i === done ? styles.current : styles.todo;
        return <span key={i} className={`${styles.node} ${state}`} style={{ left: at(i) }} />;
      })}
    </div>
  );
}
