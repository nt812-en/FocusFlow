/**
 * icons.tsx — the single, consistent line-icon set.
 *
 * NEURODIVERGENT / DESIGN RATIONALE:
 * Emoji render differently on every OS, carry inconsistent color and weight, and
 * read as "cheap" against a considered, editorial UI. One stroked icon family
 * (1.7px, currentColor, 24×24, round caps/joins) keeps the whole app visually
 * coherent and lets every glyph inherit the active theme/palette like the rest of
 * the chrome. Icons are decorative by default (aria-hidden) — the accessible name
 * always comes from adjacent text or an aria-label on the control.
 */
import type { SVGProps, ReactNode } from "react";

export interface IconProps extends Omit<SVGProps<SVGSVGElement>, "ref"> {
  size?: number;
}

function Base({
  size = 24,
  strokeWidth = 1.7,
  children,
  ...rest
}: IconProps & { children: ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth as number}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  );
}

/* ── Goals & dashboard ─────────────────────────────────────────────────────── */
export const Target = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="8.5" />
    <circle cx="12" cy="12" r="4.5" />
    <circle cx="12" cy="12" r="1" fill="currentColor" stroke="none" />
  </Base>
);

export const Leaf = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 19c0-7 5-13 14-14 0 9-5 14-14 14Z" />
    <path d="M5 19c3-4 6-6 10-7.5" />
  </Base>
);

export const Sunrise = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 18h18" />
    <path d="M8 18a4 4 0 0 1 8 0" />
    <path d="M12 3v3M4.5 8.5l1.5 1.5M19.5 8.5 18 10M2 14h1.5M20.5 14H22" />
  </Base>
);

export const Sparkle = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3c.4 3.8 2.2 5.6 6 6-3.8.4-5.6 2.2-6 6-.4-3.8-2.2-5.6-6-6 3.8-.4 5.6-2.2 6-6Z" />
    <path d="M18.5 3.5c.15 1.3.7 1.85 2 2-1.3.15-1.85.7-2 2-.15-1.3-.7-1.85-2-2 1.3-.15 1.85-.7 2-2Z" />
  </Base>
);

export const Moon = (p: IconProps) => (
  <Base {...p}>
    <path d="M20 14.2A8 8 0 1 1 9.8 4 6.3 6.3 0 0 0 20 14.2Z" />
  </Base>
);

export const Journal = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 3h11a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z" />
    <path d="M8 3v18M11 8h4M11 12h4" />
  </Base>
);

/* ── Companion / voice ─────────────────────────────────────────────────────── */
export const Mic = (p: IconProps) => (
  <Base {...p}>
    <rect x="9" y="3" width="6" height="11" rx="3" />
    <path d="M5 11a7 7 0 0 0 14 0M12 18v3" />
  </Base>
);

export const Waveform = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 10v4M8 7v10M12 4.5v15M16 7v10M20 10v4" />
  </Base>
);

export const Sun = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2.5M12 19.5V22M2 12h2.5M19.5 12H22M4.9 4.9l1.8 1.8M17.3 17.3l1.8 1.8M19.1 4.9l-1.8 1.8M6.7 17.3l-1.8 1.8" />
  </Base>
);

/* ── Actions & states ──────────────────────────────────────────────────────── */
export const Check = (p: IconProps) => (
  <Base {...p}>
    <path d="M20 6 9 17l-5-5" />
  </Base>
);

export const Refresh = (p: IconProps) => (
  <Base {...p}>
    <path d="M20 11.5A8 8 0 1 0 18 17M20 5v5h-5" />
  </Base>
);

export const ArrowRight = (p: IconProps) => (
  <Base {...p}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </Base>
);

export const ArrowLeft = (p: IconProps) => (
  <Base {...p}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </Base>
);

export const Close = (p: IconProps) => (
  <Base {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </Base>
);

export const Pause = (p: IconProps) => (
  <Base {...p}>
    <path d="M9 5v14M15 5v14" />
  </Base>
);

export const Play = (p: IconProps) => (
  <Base {...p}>
    <path d="M7 5l11 7-11 7V5Z" />
  </Base>
);

export const Heart = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 20S3.5 14.6 3.5 8.9A4.4 4.4 0 0 1 12 6.8a4.4 4.4 0 0 1 8.5 2.1C20.5 14.6 12 20 12 20Z" />
  </Base>
);

export const Bookmark = (p: IconProps) => (
  <Base {...p}>
    <path d="M6 3h12v18l-6-4-6 4V3Z" />
  </Base>
);

/* ── Explore tools & senses ────────────────────────────────────────────────── */
export const Timer = (p: IconProps) => (
  <Base {...p}>
    <path d="M9 2.5h6" />
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.5 2" />
  </Base>
);

export const Users = (p: IconProps) => (
  <Base {...p}>
    <circle cx="9" cy="8" r="3" />
    <path d="M3.5 20a5.5 5.5 0 0 1 11 0" />
    <path d="M16 5.2a3 3 0 0 1 0 5.6M17.5 14.4A5.5 5.5 0 0 1 20.5 19.5" />
  </Base>
);

export const Brain = (p: IconProps) => (
  <Base {...p}>
    <path d="M11.5 4.5A3 3 0 0 0 6 6a2.8 2.8 0 0 0-1.8 4.6A3 3 0 0 0 5 16a3 3 0 0 0 4 2.7" />
    <path d="M12.5 4.5A3 3 0 0 1 18 6a2.8 2.8 0 0 1 1.8 4.6A3 3 0 0 1 19 16a3 3 0 0 1-4 2.7" />
    <path d="M12 4.2v15.4" />
  </Base>
);

export const Compass = (p: IconProps) => (
  <Base {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M15.5 8.5 13 13l-4.5 2.5L11 11Z" />
  </Base>
);

export const Square = (p: IconProps) => (
  <Base {...p}>
    <rect x="5" y="5" width="14" height="14" rx="3" />
    <circle cx="9" cy="9" r="1" fill="currentColor" stroke="none" />
  </Base>
);

export const Headphones = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 13a8 8 0 0 1 16 0" />
    <path d="M4 13v3.5a2.5 2.5 0 0 0 2.5 2.5H7a1 1 0 0 0 1-1v-4a1 1 0 0 0-1-1H4Z" />
    <path d="M20 13v3.5a2.5 2.5 0 0 1-2.5 2.5H17a1 1 0 0 1-1-1v-4a1 1 0 0 1 1-1h3Z" />
  </Base>
);

export const Waves = (p: IconProps) => (
  <Base {...p}>
    <path d="M2 8c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
    <path d="M2 14c2 0 2-2 4-2s2 2 4 2 2-2 4-2 2 2 4 2 2-2 4-2" />
  </Base>
);

export const Droplet = (p: IconProps) => (
  <Base {...p}>
    <path d="M12 3s6 6.5 6 10.5a6 6 0 0 1-12 0C6 9.5 12 3 12 3Z" />
  </Base>
);

export const Eye = (p: IconProps) => (
  <Base {...p}>
    <path d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z" />
    <circle cx="12" cy="12" r="2.8" />
  </Base>
);

export const Ear = (p: IconProps) => (
  <Base {...p}>
    <path d="M7 9a5 5 0 0 1 10 0c0 2.6-2 3.6-3.2 4.8-.9.9-1.3 1.6-1.3 2.7a2.5 2.5 0 0 1-5 0" />
    <path d="M9.7 9a2.3 2.3 0 0 1 4-1.4" />
  </Base>
);

export const Hand = (p: IconProps) => (
  <Base {...p}>
    <path d="M8 12V6a1.5 1.5 0 0 1 3 0v4.5" />
    <path d="M11 10.5V5a1.5 1.5 0 0 1 3 0v5.5" />
    <path d="M14 10.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6 5 5 0 0 1-3.7-1.6L5 17a1.6 1.6 0 0 1 2.3-2.2L8.5 16" />
  </Base>
);

export const Wind = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 8h9.5a2.5 2.5 0 1 0-2.5-2.5" />
    <path d="M3 16h12.5a2.5 2.5 0 1 1-2.5 2.5" />
    <path d="M3 12h17a2.5 2.5 0 1 0-2.5-2.5" />
  </Base>
);

export const Wind2 = Wind;

/* ── Misc UI ───────────────────────────────────────────────────────────────── */
export const Trash = (p: IconProps) => (
  <Base {...p}>
    <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
  </Base>
);

export const Send = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 12 20 4l-6 16-3-7-7-1Z" />
  </Base>
);

export const MicOff = (p: IconProps) => (
  <Base {...p}>
    <path d="M9 9v2a3 3 0 0 0 4.6 2.5M15 11V6a3 3 0 0 0-5.7-1.3" />
    <path d="M5 11a7 7 0 0 0 10.6 6M19 11a6.9 6.9 0 0 1-.6 2.8M12 18v3" />
    <path d="M3 3l18 18" />
  </Base>
);

export const SpeakerOn = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 9v6h3.5L13 19V5L7.5 9H4Z" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
  </Base>
);

export const SpeakerOff = (p: IconProps) => (
  <Base {...p}>
    <path d="M4 9v6h3.5L13 19V5L7.5 9H4Z" />
    <path d="M17 9.5l4 5M21 9.5l-4 5" />
  </Base>
);
