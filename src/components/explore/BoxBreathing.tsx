/**
 * BoxBreathing — a 4-4-4-4 "box" breath with a moving guide.
 *
 * NEURODIVERGENT RATIONALE:
 * Equal-count box breathing (in 4 · hold 4 · out 4 · hold 4) is used by people
 * who need steady regulation rather than the steep down-shift of 4-7-8. A dot
 * travelling the edges of a square gives an external pace to follow, so the user
 * never has to hold a count in working memory. Slow, predictable, stoppable.
 */
import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "../ui/Button";

type Phase = 0 | 1 | 2 | 3;
const SECONDS = 4;
const LABELS = ["Breathe in", "Hold", "Breathe out", "Hold"];
// Corner positions (%) for the travelling dot, clockwise from top-left.
const CORNERS = [
  { x: "0%", y: "0%" },
  { x: "100%", y: "0%" },
  { x: "100%", y: "100%" },
  { x: "0%", y: "100%" },
];

export function BoxBreathing() {
  const reduce = useReducedMotion();
  const [active, setActive] = useState(false);
  const [phase, setPhase] = useState<Phase>(0);
  const [count, setCount] = useState(SECONDS);
  const tick = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!active) return;
    setCount(SECONDS);
    tick.current = window.setInterval(() => {
      setCount((c) => {
        if (c <= 1) {
          setPhase((p) => ((p + 1) % 4) as Phase);
          return SECONDS;
        }
        return c - 1;
      });
    }, 1000);
    return () => window.clearInterval(tick.current);
  }, [active, phase]);

  function toggle() {
    if (active) {
      setActive(false);
      setPhase(0);
      setCount(SECONDS);
    } else {
      setPhase(0);
      setCount(SECONDS);
      setActive(true);
    }
  }

  // Dot target = the corner we're heading toward (end of the current edge).
  const target = CORNERS[(phase + 1) % 4];

  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <div className="relative h-44 w-44">
        <div className="absolute inset-0 rounded-2xl border-2 border-sage/40 bg-gradient-to-br from-sage-soft/40 to-lavender-soft/30" />
        {/* travelling guide dot */}
        <motion.span
          aria-hidden
          className="absolute h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sage-deep shadow-calm"
          animate={active && !reduce ? { left: target.x, top: target.y } : { left: "0%", top: "0%" }}
          transition={{ duration: active && !reduce ? SECONDS : 0.4, ease: "linear" }}
        />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center" aria-live="polite">
          <p className="font-serif-display text-xl text-ink">
            {active ? LABELS[phase] : "Box breath"}
          </p>
          {active && (
            <p className="mt-1 text-3xl font-semibold tabular-nums text-sage-deep">{count}</p>
          )}
        </div>
      </div>

      <Button variant={active ? "secondary" : "primary"} onClick={toggle}>
        {active ? "Stop" : "Start box breathing"}
      </Button>
      <p className="max-w-xs text-center text-sm text-muted">
        In for 4, hold 4, out 4, hold 4. Follow the dot around the square.
      </p>
    </div>
  );
}
