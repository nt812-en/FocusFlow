/**
 * FocusDock — single-focus navigation.
 *
 * NEURODIVERGENT RATIONALE:
 * Showing the Planner, Timer, and Breathing tools all at once creates a busy
 * surface that invites task-switching and decision paralysis. The dock enforces
 * LAYOUT ISOLATION: exactly one tool is centered on screen at a time, so the
 * user's attention has a single, unambiguous home. The active tab slides with a
 * soft shared-layout animation so context switches feel smooth, not abrupt.
 */
import { motion } from "framer-motion";
import type { FocusView } from "../state/ui";

const TABS: { id: FocusView; label: string; hint: string }[] = [
  { id: "breathe", label: "Breathe", hint: "Settle first" },
  { id: "plan", label: "Plan", hint: "Break it down" },
  { id: "timer", label: "Focus", hint: "Gentle timer" },
];

interface FocusDockProps {
  value: FocusView;
  onChange: (v: FocusView) => void;
}

export function FocusDock({ value, onChange }: FocusDockProps) {
  return (
    <nav
      aria-label="Focus tools"
      className="mx-auto flex w-fit items-center gap-1 rounded-full border border-hairline bg-surface-card/70 p-1.5 backdrop-blur-sm"
    >
      {TABS.map((tab) => {
        const active = value === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            aria-current={active ? "page" : undefined}
            className="relative min-h-[44px] rounded-full px-5 py-2 text-sm font-medium transition-colors"
          >
            {active && (
              <motion.span
                layoutId="focus-dock-active"
                className="absolute inset-0 rounded-full bg-sage-deep"
                transition={{ type: "spring", stiffness: 280, damping: 28 }}
              />
            )}
            <span className={`relative z-10 ${active ? "text-on-accent" : "text-body"}`}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </nav>
  );
}

export { TABS as FOCUS_TABS };
