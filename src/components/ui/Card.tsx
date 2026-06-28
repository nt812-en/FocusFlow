/**
 * Card — the calm container primitive.
 *
 * NEURODIVERGENT RATIONALE: high corner rounding (rounded-3xl) + generous
 * padding + soft, rare shadows read as "soft and safe," not clinical. Each card
 * visually isolates one concern, which supports single-tasking (layout
 * isolation curbs task-switching overwhelm).
 */
import type { ReactNode } from "react";

interface CardProps {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
  ariaLabel?: string;
}

export function Card({
  children,
  className = "",
  as = "div",
  ariaLabel,
}: CardProps) {
  const Tag = as;
  return (
    <Tag
      aria-label={ariaLabel}
      className={`rounded-3xl border border-hairline bg-surface-card/70 p-6 shadow-calm backdrop-blur-sm sm:p-8 ${className}`}
    >
      {children}
    </Tag>
  );
}
