/**
 * BreathingPacer — a guided 4-7-8 breathing exercise.
 *
 * NEURODIVERGENT RATIONALE:
 * The 4-7-8 pattern (inhale 4s, hold 7s, exhale 8s) down-regulates the nervous
 * system and is a fast way to interrupt overwhelm/anxiety spikes before a focus
 * session. The expanding/contracting ring gives a *visual* pace to follow so the
 * user doesn't have to count in their head (offloading working memory). Calm,
 * optional, and stoppable at any time.
 */
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "./ui/Button";

type Phase = "inhale" | "hold" | "exhale";

const SEQUENCE: { phase: Phase; label: string; seconds: number; scale: number }[] = [
  { phase: "inhale", label: "Breathe in…", seconds: 4, scale: 1.5 },
  { phase: "hold", label: "Hold…", seconds: 7, scale: 1.5 },
  { phase: "exhale", label: "Breathe out…", seconds: 8, scale: 1 },
];

export function BreathingPacer() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(false);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(SEQUENCE[0].seconds);
  const tick = useRef<number | undefined>(undefined);

  const current = SEQUENCE[index];

  useEffect(() => {
    if (!active) return;
    setCount(current.seconds);
    tick.current = window.setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          setIndex((i) => (i + 1) % SEQUENCE.length);
          return SEQUENCE[(index + 1) % SEQUENCE.length].seconds;
        }
        return c - 1;
      });
    }, 1000);
    return () => window.clearInterval(tick.current);
    // re-arm whenever the phase changes
  }, [active, index, current.seconds]);

  function toggle() {
    if (active) {
      setActive(false);
      setIndex(0);
      setCount(SEQUENCE[0].seconds);
    } else {
      setIndex(0);
      setCount(SEQUENCE[0].seconds);
      setActive(true);
    }
  }

  return (
    <div className="flex flex-col items-center gap-5">
      <div className="relative flex h-44 w-44 items-center justify-center">
        {/* Halo ring that scales with the breath */}
        <motion.span
          aria-hidden="true"
          className="absolute h-28 w-28 rounded-full bg-gradient-to-br from-sage/70 to-lavender/60 blur-[2px]"
          animate={
            active && !reduce
              ? { scale: current.scale, opacity: current.phase === "hold" ? 0.95 : 0.8 }
              : { scale: 1, opacity: 0.7 }
          }
          transition={{ duration: active ? current.seconds : 0.6, ease: "easeInOut" }}
        />
        <motion.span
          aria-hidden="true"
          className="absolute h-28 w-28 rounded-full border-2 border-sage-deep/40"
          animate={
            active && !reduce ? { scale: current.scale } : { scale: 1 }
          }
          transition={{ duration: active ? current.seconds : 0.6, ease: "easeInOut" }}
        />
        <div className="relative z-10 text-center" aria-live="polite">
          <p className="font-serif-display text-2xl text-ink">
            {active ? current.label : "4 · 7 · 8"}
          </p>
          {active && (
            <p className="mt-1 text-3xl font-semibold tabular-nums text-sage-deep">
              {count}
            </p>
          )}
        </div>
      </div>

      <Button variant={active ? "secondary" : "primary"} onClick={toggle}>
        {active ? "Stop" : "Start breathing"}
      </Button>
      <p className="max-w-xs text-center text-sm text-muted">
        A 4-7-8 breath to settle before you start. Follow the ring — no need to
        count.
      </p>
    </div>
  );
}
