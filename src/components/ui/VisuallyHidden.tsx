/**
 * VisuallyHidden — content for screen readers only.
 *
 * ACCESSIBILITY: lets us give rich spoken context (e.g. live timer milestones,
 * decorative-icon labels) without adding visual clutter that could overwhelm.
 */
import type { ReactNode } from "react";

export function VisuallyHidden({ children }: { children: ReactNode }) {
  return (
    <span className="absolute h-px w-px overflow-hidden whitespace-nowrap border-0 p-0 [clip:rect(0,0,0,0)]">
      {children}
    </span>
  );
}
