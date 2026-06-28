/**
 * Confetti — a gentle dopamine burst when a micro-step is completed.
 *
 * NEURODIVERGENT RATIONALE:
 * ADHD is, in part, a dopamine-regulation difference: rewards that are immediate
 * and sensory land far better than abstract "you'll feel good later" payoffs.
 * A small, soft particle + glow burst the instant a step is checked delivers
 * that immediate, satisfying feedback — reinforcing follow-through. It's gentle
 * (pastel, brief, soft easing), not a slot-machine. Fully suppressed under
 * `prefers-reduced-motion`.
 */
import { useEffect, useMemo } from "react";
import { motion, useReducedMotion } from "framer-motion";

interface ConfettiProps {
  onDone?: () => void;
}

const COLORS = ["var(--c-sage)", "var(--c-lavender)", "var(--c-sand)", "var(--c-sage-deep)"];

export function Confetti({ onDone }: ConfettiProps) {
  const reduce = useReducedMotion();

  const particles = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => {
        const angle = (Math.PI * 2 * i) / 16 + Math.random() * 0.4;
        const dist = 40 + Math.random() * 60;
        return {
          id: i,
          x: Math.cos(angle) * dist,
          y: Math.sin(angle) * dist,
          color: COLORS[i % COLORS.length],
          size: 6 + Math.random() * 6,
          rotate: Math.random() * 240 - 120,
        };
      }),
    [],
  );

  useEffect(() => {
    const t = window.setTimeout(() => onDone?.(), reduce ? 250 : 1000);
    return () => window.clearTimeout(t);
  }, [onDone, reduce]);

  if (reduce) {
    // Calm static acknowledgement instead of motion.
    return (
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-sage/40"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="pointer-events-none absolute left-1/2 top-1/2 z-20"
    >
      {/* soft glow ring */}
      <motion.span
        className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ background: "radial-gradient(circle, rgb(var(--c-sage)/0.5), transparent 70%)" }}
        initial={{ width: 0, height: 0, opacity: 0.8 }}
        animate={{ width: 140, height: 140, opacity: 0 }}
        transition={{ duration: 0.9, ease: "easeOut" }}
      />
      {particles.map((p) => (
        <motion.span
          key={p.id}
          className="absolute rounded-[3px]"
          style={{
            width: p.size,
            height: p.size,
            background: `rgb(${p.color})`,
          }}
          initial={{ x: 0, y: 0, opacity: 1, rotate: 0, scale: 1 }}
          animate={{ x: p.x, y: p.y, opacity: 0, rotate: p.rotate, scale: 0.4 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        />
      ))}
    </span>
  );
}
