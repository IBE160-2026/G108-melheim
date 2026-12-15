"use client";

import type { ChangeEvent } from "react";
import styles from "./SegmentedChoice.module.css";

type Option<T extends string> = { value: T; label: string };

type SegmentedChoiceProps<T extends string> = {
  legend: string;
  name: string;
  options: readonly Option<T>[];
  value: T;
  onChange: (value: T) => void;
};

/**
 * Segmented tabs (DESIGN.md, EXPERIENCE.md): native radio buttons in a fieldset with a
 * visible legend, drawn as segments. Arrow keys move between them natively, each segment
 * is at least 44 px tall and the whole half of the track is the hit area.
 */
export function SegmentedChoice<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
}: SegmentedChoiceProps<T>) {
  return (
    <fieldset className={styles.fieldset}>
      <legend className={styles.legend}>{legend}</legend>
      <div className={styles.track}>
        {options.map((option) => (
          <label key={option.value} className={styles.segment}>
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              className={styles.radio}
              onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value as T)}
            />
            <span className={styles.face}>{option.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
