/**
 * Core game icons from DESIGN.md (24 px grid, round joins). All are
 * decorative: the text next to them carries the meaning, so they are
 * hidden from screen readers.
 */
type IconProps = { size?: number };

const common = { "aria-hidden": true, focusable: false, viewBox: "-12 -12 24 24" } as const;

/** Coin with two rings: XP. */
export function CoinIcon({ size = 20 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <circle r="10.5" fill="var(--color-coin)" stroke="var(--color-edge)" strokeWidth="2.5" />
      <circle r="5.5" fill="none" stroke="var(--color-edge)" strokeWidth="2.2" />
    </svg>
  );
}

/** Flame with a coin-coloured core: the streak. `outline` is the empty flame of a streak of 0. */
export function FlameIcon({ size = 20, outline = false }: IconProps & { outline?: boolean }) {
  if (outline) {
    return (
      <svg {...common} width={size} height={size}>
        <path
          d="M0 -11.5 C3 -6.5 9.5 -3 9.5 3 C9.5 8.5 5 11.5 0 11.5 C-5 11.5 -9.5 8.5 -9.5 3 C-9.5 -1.5 -6.5 -3.5 -5 -7.5 C-3.5 -4.5 -2.5 -3.5 -1 -2.5 C-1.5 -6 -1 -9 0 -11.5 Z"
          fill="none"
          stroke="var(--color-faint)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg {...common} width={size} height={size}>
      <path
        d="M0 -11.5 C3 -6.5 9.5 -3 9.5 3 C9.5 8.5 5 11.5 0 11.5 C-5 11.5 -9.5 8.5 -9.5 3 C-9.5 -1.5 -6.5 -3.5 -5 -7.5 C-3.5 -4.5 -2.5 -3.5 -1 -2.5 C-1.5 -6 -1 -9 0 -11.5 Z"
        fill="var(--color-flame)"
        stroke="var(--color-edge)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M0 2 C2.2 4 4.3 5.3 4.3 7.8 C4.3 10 2.3 11.5 0 11.5 C-2.3 11.5 -4.3 10 -4.3 7.8 C-4.3 5.3 -2.2 4 0 2 Z"
        fill="var(--color-coin)"
      />
    </svg>
  );
}

/** Checkpoint flag: reached (mint with a check) or, with `reached={false}`, empty and grey. */
export function FlagIcon({ size = 20, reached = true }: IconProps & { reached?: boolean }) {
  if (!reached) {
    return (
      <svg {...common} width={size} height={size}>
        <path
          d="M-6 11.5 V-11"
          fill="none"
          stroke="var(--color-muted)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M-6 -10.5 H8 L4.5 -5 L8 0.5 H-6 Z"
          fill="var(--color-panel-raised)"
          stroke="var(--color-muted)"
          strokeWidth="2.2"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg {...common} width={size} height={size}>
      <path
        d="M-6 11.5 V-11"
        fill="none"
        stroke="var(--color-ink)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M-6 -10.5 H8 L4.5 -5 L8 0.5 H-6 Z"
        fill="var(--color-mint)"
        stroke="var(--color-edge)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M-2.2 -5 L0.3 -2.6 L4.4 -7.4"
        fill="none"
        stroke="var(--color-edge)"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Open eye: the password is hidden, pressing shows it. Colour from `currentColor`. */
export function EyeIcon({ size = 24 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <path
        d="M-10 0 C-6 -6.5 6 -6.5 10 0 C6 6.5 -6 6.5 -10 0 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle r="3" fill="currentColor" />
    </svg>
  );
}

/** Crossed-out eye: the password is shown, pressing hides it. */
export function EyeOffIcon({ size = 24 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <path
        d="M-10 0 C-6 -6.5 6 -6.5 10 0 C6 6.5 -6 6.5 -10 0 Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle r="3" fill="currentColor" />
      <path
        d="M-9 -9 L9 9"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Warning triangle next to a field error (rose fill, edge stroke). */
export function WarningIcon({ size = 20 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <path
        d="M0 -10.5 L11 9.5 H-11 Z"
        fill="var(--color-rose)"
        stroke="var(--color-edge)"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M0 -3.5 V3"
        fill="none"
        stroke="var(--color-edge)"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cy="6.3" r="1.5" fill="var(--color-edge)" />
    </svg>
  );
}

/** Chevron pointing left, for back links (mockup 02). */
export function ChevronLeftIcon({ size = 20 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <path
        d="M3.5 -7 L-3.5 0 L3.5 7"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Padlock, for the privacy notice (mockup 05). */
export function LockIcon({ size = 20 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <rect x="-7" y="-2" width="14" height="11" rx="2.5" {...stroke} />
      <path d="M-4 -2 V-5 A4 4 0 0 1 4 -5 V-2" {...stroke} />
    </svg>
  );
}

/** Page with a folded corner and two lines: notes, and «made without AI». */
export function DocumentIcon({ size = 20 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <path d="M-7 -10 H3 L8 -5 V10 H-7 Z M3 -10 V-5 H8 M-3.5 0 H4.5 M-3.5 4.5 H4.5" {...stroke} />
    </svg>
  );
}

/** Round «i», for notices that only inform. */
export function InfoIcon({ size = 20 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <circle r="10" {...stroke} />
      <path d="M0 -1 V6" {...stroke} />
      <circle cy="-5.5" r="1.4" fill="currentColor" />
    </svg>
  );
}

/** Cross, for the close button of the round and quiz pages (mockup 10). */
export function CloseIcon({ size = 20 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <path d="M-5 -5 L5 5 M5 -5 L-5 5" {...stroke} strokeWidth={3} />
    </svg>
  );
}

/** Circular arrow in coin colour: «Snu kortet» (mockup 10). */
export function TurnIcon({ size = 20 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <path
        d="M8.5 -1.5 A8.5 8.5 0 1 0 6 6 M9.5 -8 V-1 H2.5"
        fill="none"
        stroke="var(--color-coin)"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Check mark (right answer); colour from `currentColor`. */
export function CheckIcon({ size = 20 }: IconProps) {
  return (
    <svg {...common} width={size} height={size}>
      <path d="M-6 0 L-2 4.5 L6.5 -5" {...stroke} strokeWidth={3} />
    </svg>
  );
}
