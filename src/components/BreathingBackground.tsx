/**
 * BreathingBackground — the always-present ambient SVG layer.
 *
 * NEURODIVERGENT RATIONALE:
 * Soft, slow, predictable movement gives the eyes a low-stakes anchor and sets a
 * calm nervous-system baseline (sensory grounding) the moment the app loads —
 * before the user has to do anything. Motion is slow (8–14s loops) and pastel,
 * never flashing or fast (which can be dysregulating or seizure-risky). Honors
 * `prefers-reduced-motion` by rendering the same gradients, perfectly still.
 */
import { motion, useReducedMotion } from "framer-motion";

interface Blob {
  cx: string;
  cy: string;
  r: number;
  color: string;
  duration: number;
  delay: number;
}

const BLOBS: Blob[] = [
  { cx: "18%", cy: "22%", r: 280, color: "var(--c-sage)", duration: 11, delay: 0 },
  { cx: "82%", cy: "18%", r: 240, color: "var(--c-lavender)", duration: 13, delay: 1.5 },
  { cx: "72%", cy: "82%", r: 320, color: "var(--c-sand)", duration: 14, delay: 0.8 },
  { cx: "28%", cy: "78%", r: 220, color: "var(--c-lavender)", duration: 12, delay: 2.2 },
];

export function BreathingBackground() {
  const reduce = useReducedMotion();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <svg className="h-full w-full" preserveAspectRatio="xMidYMid slice">
        <defs>
          {BLOBS.map((b, i) => (
            <radialGradient id={`blob-${i}`} key={i}>
              <stop offset="0%" stopColor={`rgb(${b.color})`} stopOpacity="0.55" />
              <stop offset="100%" stopColor={`rgb(${b.color})`} stopOpacity="0" />
            </radialGradient>
          ))}
        </defs>
        {BLOBS.map((b, i) => (
          <motion.circle
            key={i}
            cx={b.cx}
            cy={b.cy}
            r={b.r}
            fill={`url(#blob-${i})`}
            initial={false}
            animate={
              reduce
                ? undefined
                : { scale: [1, 1.16, 1], opacity: [0.7, 1, 0.7] }
            }
            transition={
              reduce
                ? undefined
                : {
                    duration: b.duration,
                    delay: b.delay,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }
            }
            style={{ transformOrigin: `${b.cx} ${b.cy}` }}
          />
        ))}
      </svg>
      {/* Soft veil so foreground text always stays comfortably readable. */}
      <div className="absolute inset-0 bg-canvas/55" />
    </div>
  );
}
