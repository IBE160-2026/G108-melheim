import type { CSSProperties } from "react";

/**
 * The logo mark from the mockups: two tilted study cards and a coin.
 * Decorative only: put the product name next to it as text.
 */
export function Logo({ size = 32, style }: { size?: number; style?: CSSProperties }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 38 38"
      aria-hidden="true"
      focusable="false"
      style={style}
    >
      <rect
        x="4"
        y="6"
        width="20"
        height="26"
        rx="4"
        fill="var(--color-flame)"
        stroke="var(--color-edge)"
        strokeWidth="2.5"
        transform="rotate(-12 14 19)"
      />
      <rect
        x="11"
        y="4"
        width="20"
        height="26"
        rx="4"
        fill="var(--color-ink)"
        stroke="var(--color-edge)"
        strokeWidth="2.5"
        transform="rotate(6 21 17)"
      />
      <circle
        cx="27"
        cy="27"
        r="8"
        fill="var(--color-coin)"
        stroke="var(--color-edge)"
        strokeWidth="2.5"
      />
      <circle cx="27" cy="27" r="3.6" fill="none" stroke="var(--color-edge)" strokeWidth="1.8" />
    </svg>
  );
}
