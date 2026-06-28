/**
 * Logo — the FocusFlow mark + wordmark.
 *
 * The mark is a sun rising over two interlocking flowing waves — a soft
 * yin-yang of "focus" and "balance." It is drawn with the live theme accent
 * variables, so it re-tones with whichever calming palette the user chose
 * (sage, coastal, lavender, dawn) and works in light or dark mode. Decorative,
 * so the SVG is aria-hidden and the accessible name comes from the wordmark.
 */
import { useId } from "react";

interface LogoMarkProps {
  size?: number;
  className?: string;
}

export function LogoMark({ size = 40, className = "" }: LogoMarkProps) {
  // Unique ids so multiple logos on a page never clash on clip/gradient refs.
  const id = useId().replace(/:/g, "");
  const clip = `ff-clip-${id}`;
  const sun = `ff-sun-${id}`;
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      aria-hidden="true"
      className={className}
    >
      <defs>
        <clipPath id={clip}>
          <circle cx="50" cy="50" r="46" />
        </clipPath>
        <radialGradient id={sun} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="rgb(var(--c-sand-soft))" />
          <stop offset="100%" stopColor="rgb(var(--c-sand-deep))" />
        </radialGradient>
      </defs>

      <g clipPath={`url(#${clip})`}>
        <rect width="100" height="100" fill="rgb(var(--c-surface-raised))" />
        {/* Left wave (secondary accent) */}
        <path
          d="M50 5 A45 45 0 0 0 50 95 A22.5 22.5 0 0 0 50 50 A22.5 22.5 0 0 1 50 5 Z"
          fill="rgb(var(--c-lavender))"
        />
        {/* Right wave (primary accent) */}
        <path
          d="M50 5 A45 45 0 0 1 50 95 A22.5 22.5 0 0 1 50 50 A22.5 22.5 0 0 0 50 5 Z"
          fill="rgb(var(--c-sage))"
        />
        {/* Rising sun */}
        <circle cx="62" cy="32" r="11" fill="url(#ff-sun)" />
      </g>

      {/* Soft containing ring */}
      <circle
        cx="50"
        cy="50"
        r="46"
        fill="none"
        stroke="rgb(var(--c-hairline))"
        strokeWidth="1.5"
      />
    </svg>
  );
}

interface LogoProps {
  size?: number;
  className?: string;
  /** Show the small "focus · balance · you" tagline beneath the wordmark. */
  tagline?: boolean;
  /** Wordmark text size in rem-ish Tailwind classes. */
  wordmarkClass?: string;
}

export function Logo({
  size = 36,
  className = "",
  tagline = false,
  wordmarkClass = "text-2xl",
}: LogoProps) {
  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark size={size} />
      <div className="flex flex-col leading-none">
        <span className={`font-serif-display ${wordmarkClass} text-ink`}>
          Focus<span className="text-sage-deep">Flow</span>
        </span>
        {tagline && (
          <span className="mt-1 text-[0.6rem] uppercase tracking-[0.25em] text-muted">
            focus · balance · you
          </span>
        )}
      </div>
    </div>
  );
}
