"use client";

import { useId, type Ref, type SelectHTMLAttributes } from "react";
import styles from "./TextField.module.css";
import selectStyles from "./SelectField.module.css";

type Option = { value: string; label: string };

type SelectFieldProps = Omit<SelectHTMLAttributes<HTMLSelectElement>, "className" | "id"> & {
  label: string;
  options: readonly Option[];
  ref?: Ref<HTMLSelectElement>;
};

/** A native select with a visible label, in the same box as `TextField`. */
export function SelectField({ label, options, ref, ...selectProps }: SelectFieldProps) {
  const id = useId();
  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <div className={styles.box}>
        <select
          {...selectProps}
          ref={ref}
          id={id}
          className={`${styles.input} ${selectStyles.select}`}
        >
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
