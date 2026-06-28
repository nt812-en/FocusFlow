/**
 * BottomNav — the app's fixed, four-stop map.
 *
 * NEURODIVERGENT RATIONALE:
 * A persistent bar that never rearranges removes wayfinding load: the user
 * builds one stable spatial memory and reaches for it without thinking. Large
 * 44px+ targets, clear labels (never icon-only), and a soft shared-layout glow
 * on the active stop make "where am I / where can I go" answerable at a glance.
 */
import { motion } from "framer-motion";
import type { TabId } from "../lib/nav";
import { TABS } from "../lib/nav";

function Icon({ id, active }: { id: TabId; active: boolean }) {
  const stroke = active ? "rgb(var(--c-on-accent))" : "rgb(var(--c-body))";
  const common = {
    viewBox: "0 0 24 24",
    fill: "none",
    stroke,
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    className: "h-5 w-5",
  };
  switch (id) {
    case "today":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 3v1.5M12 19.5V21M4.2 4.2l1 1M18.8 18.8l1 1M3 12h1.5M19.5 12H21M4.2 19.8l1-1M18.8 5.2l1-1" />
        </svg>
      );
    case "reflect":
      return (
        <svg {...common}>
          <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
          <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
        </svg>
      );
    case "explore":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" />
        </svg>
      );
    case "you":
      return (
        <svg {...common}>
          <circle cx="12" cy="8" r="3.5" />
          <path d="M5 20a7 7 0 0 1 14 0" />
        </svg>
      );
  }
}

interface BottomNavProps {
  value: TabId;
  onChange: (t: TabId) => void;
}

export function BottomNav({ value, onChange }: BottomNavProps) {
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2"
    >
      <div className="flex items-center gap-1 rounded-full border border-hairline bg-surface-card/85 p-1.5 shadow-calm-lg backdrop-blur-md">
        {TABS.map((tab) => {
          const active = value === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              aria-current={active ? "page" : undefined}
              className="relative flex min-h-[44px] items-center gap-2 rounded-full px-4 py-2 text-sm font-medium"
            >
              {active && (
                <motion.span
                  layoutId="bottom-nav-active"
                  className="absolute inset-0 rounded-full bg-sage-deep"
                  transition={{ type: "spring", stiffness: 280, damping: 28 }}
                />
              )}
              <span className="relative z-10 flex items-center gap-2">
                <Icon id={tab.id} active={active} />
                <span
                  className={`${active ? "text-on-accent" : "text-body"} hidden sm:inline`}
                >
                  {tab.label}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
