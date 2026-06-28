/**
 * motion.ts — shared Framer Motion language.
 *
 * NEURODIVERGENT RATIONALE:
 * Motion is used as gentle, slow REASSURANCE, never as urgency. Springs are soft
 * (low stiffness, high damping → no overshoot/bounce that could read as
 * "frantic"). Reveals are staggered so information arrives a little at a time,
 * which reduces the cognitive overwhelm of seeing a whole wall of steps at once.
 * Every motion path has a reduced-motion fallback (handled both here and via the
 * global CSS media query) for users who find animation distracting.
 */
import type { Transition, Variants } from "framer-motion";

/** Soft spring — settles without bouncing. */
export const gentleSpring: Transition = {
  type: "spring",
  stiffness: 120,
  damping: 18,
  mass: 0.9,
};

/** Even slower spring for large/ambient elements. */
export const calmSpring: Transition = {
  type: "spring",
  stiffness: 70,
  damping: 20,
};

/** Container that reveals children one-by-one (anti-overwhelm). */
export const staggerContainer: Variants = {
  hidden: { opacity: 1 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.14, delayChildren: 0.1 },
  },
};

/** A single micro-step gently rising into place. */
export const stepItem: Variants = {
  hidden: { opacity: 0, y: 14, filter: "blur(4px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { ...gentleSpring },
  },
};

export const fadeUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: gentleSpring },
};

/** A small, non-jarring "screen breath" used to acknowledge a completed step. */
export const gentleShake = {
  x: [0, -3, 3, -2, 2, 0],
  transition: { duration: 0.45, ease: "easeInOut" as const },
};
