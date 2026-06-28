/**
 * FocusStats — gentle, non-punishing progress.
 *
 * NEURODIVERGENT RATIONALE:
 * Traditional streak/stat mechanics weaponize guilt (the red "you broke your
 * streak!"), which for ADHD/RSD brains causes shame spirals and avoidance. Here,
 * stats only ever celebrate: completed steps, sessions, focus minutes, and a day
 * streak that quietly resets to a "fresh start" rather than zero. The framing is
 * always additive — proof that effort happened, never a debt to repay.
 */
import { useApp } from "../state/AppContext";

function Stat({ value, label }: { value: string | number; label: string }) {
  return (
    <div className="flex flex-col items-center px-3">
      <span className="font-serif-display text-3xl text-ink">{value}</span>
      <span className="text-xs text-muted">{label}</span>
    </div>
  );
}

export function FocusStats() {
  const { state } = useApp();
  const { stats } = state;

  return (
    <section
      aria-label="Your gentle progress"
      className="flex items-center justify-center gap-1 rounded-3xl border border-hairline bg-surface-card/60 px-2 py-4 backdrop-blur-sm sm:gap-3 sm:px-4"
    >
      <Stat value={stats.streak > 0 ? stats.streak : "—"} label="day streak" />
      <span className="h-8 w-px bg-hairline" aria-hidden="true" />
      <Stat value={stats.stepsDone} label="steps done" />
      <span className="h-8 w-px bg-hairline" aria-hidden="true" />
      <Stat value={stats.sessionsDone} label="focus sessions" />
      <span className="h-8 w-px bg-hairline" aria-hidden="true" />
      <Stat value={stats.focusMinutes} label="calm minutes" />
    </section>
  );
}
