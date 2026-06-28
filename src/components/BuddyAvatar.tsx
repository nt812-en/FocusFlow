/**
 * BuddyAvatar — "Flow", a friendly vector sprout companion.
 *
 * NEURODIVERGENT RATIONALE:
 * A warm, non-judgmental character lowers the social/emotional stakes of asking
 * for help (many people mask or avoid asking). Its mood states give gentle,
 * legible feedback: it *breathes* while idle (calming presence), *glows* when
 * thinking with you, and *celebrates* your wins — externalizing encouragement
 * that ADHD brains often don't generate internally. Decorative only → aria-hidden.
 */
import { motion, useReducedMotion } from "framer-motion";
import type { BuddyMood } from "../state/AppContext";

interface BuddyAvatarProps {
  mood: BuddyMood;
  size?: number;
}

export function BuddyAvatar({ mood, size = 96 }: BuddyAvatarProps) {
  const reduce = useReducedMotion();

  const bodyAnim =
    reduce
      ? {}
      : mood === "celebrating"
        ? { y: [0, -10, 0], rotate: [0, -4, 4, 0] }
        : mood === "glowing"
          ? { scale: [1, 1.04, 1] }
          : { y: [0, -4, 0] }; // idle / breathing gentle float

  const bodyTransition =
    mood === "celebrating"
      ? { duration: 0.7, repeat: 2, ease: "easeInOut" as const }
      : { duration: mood === "glowing" ? 2 : 4, repeat: Infinity, ease: "easeInOut" as const };

  return (
    <motion.div
      aria-hidden="true"
      className="relative"
      style={{ width: size, height: size }}
      animate={bodyAnim}
      transition={bodyTransition}
    >
      {/* glow halo */}
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background:
            "radial-gradient(circle, rgb(var(--c-sage)/0.55), transparent 68%)",
        }}
        animate={
          reduce
            ? { opacity: 0.5 }
            : {
                opacity:
                  mood === "glowing" || mood === "celebrating"
                    ? [0.4, 0.9, 0.4]
                    : [0.25, 0.45, 0.25],
              }
        }
        transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
      />
      <svg viewBox="0 0 100 100" className="relative h-full w-full">
        {/* sprout stem + leaf on top */}
        <path
          d="M50 30 C50 18 56 12 64 10 C62 20 58 26 50 30 Z"
          fill="rgb(var(--c-sage-deep))"
        />
        <line
          x1="50"
          y1="42"
          x2="50"
          y2="28"
          stroke="rgb(var(--c-sage-deep))"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* body */}
        <circle cx="50" cy="62" r="30" fill="rgb(var(--c-sage))" />
        <circle cx="50" cy="62" r="30" fill="rgb(var(--c-lavender)/0.25)" />
        {/* eyes */}
        <circle cx="40" cy="60" r="4" fill="rgb(var(--c-ink))" />
        <circle cx="60" cy="60" r="4" fill="rgb(var(--c-ink))" />
        {/* cheeks when celebrating */}
        {mood === "celebrating" && (
          <>
            <circle cx="34" cy="68" r="4" fill="rgb(var(--c-sand))" opacity="0.8" />
            <circle cx="66" cy="68" r="4" fill="rgb(var(--c-sand))" opacity="0.8" />
          </>
        )}
        {/* mouth: smile, bigger when celebrating */}
        <path
          d={mood === "celebrating" ? "M40 70 Q50 82 60 70" : "M42 71 Q50 77 58 71"}
          fill="none"
          stroke="rgb(var(--c-ink))"
          strokeWidth="3"
          strokeLinecap="round"
        />
      </svg>
    </motion.div>
  );
}
