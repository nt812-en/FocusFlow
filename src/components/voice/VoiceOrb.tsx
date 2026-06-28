/**
 * VoiceOrb — the living centrepiece of the voice companion.
 *
 * NEURODIVERGENT / DESIGN RATIONALE:
 * A single, soft, breathing focal point (not a busy waveform) gives the eyes one
 * calm place to rest while talking — important when speaking already takes
 * effort. It swells gently with your voice (presence: "I'm hearing you"), pulses
 * warmly while Flow is speaking, and simply breathes when idle. Built from the
 * live theme accents so it re-tones with the chosen palette (sage→lavender, or
 * sage→gold in Midnight). Fully reduced-motion aware: it holds still as a soft
 * glow instead of animating.
 */
import { motion, useReducedMotion } from "framer-motion";

interface VoiceOrbProps {
  /** Smoothed mic loudness 0..1 (drives the swell while listening). */
  level?: number;
  speaking?: boolean;
  listening?: boolean;
  thinking?: boolean;
  size?: number;
}

export function VoiceOrb({
  level = 0,
  speaking = false,
  listening = false,
  thinking = false,
  size = 220,
}: VoiceOrbProps) {
  const reduce = useReducedMotion();

  // The orb's resting breath; voice adds a responsive swell on top.
  const swell = listening ? 1 + Math.min(level, 1) * 0.22 : 1;

  const coreAnimate = reduce
    ? { scale: swell }
    : speaking
      ? { scale: [swell * 0.99, swell * 1.05, swell * 0.99] }
      : thinking
        ? { scale: [swell, swell * 1.03, swell] }
        : { scale: [swell * 0.985, swell * 1.015, swell * 0.985] };

  const coreTransition = reduce
    ? { type: "tween" as const, duration: 0.2 }
    : speaking
      ? { duration: 1.4, repeat: Infinity, ease: "easeInOut" as const }
      : thinking
        ? { duration: 1.0, repeat: Infinity, ease: "easeInOut" as const }
        : { duration: 5, repeat: Infinity, ease: "easeInOut" as const };

  const haloOpacity = reduce
    ? 0.45
    : speaking || thinking
      ? [0.4, 0.8, 0.4]
      : [0.28, 0.5, 0.28];

  return (
    <div
      className="relative grid place-items-center"
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {/* Outer halo */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: size,
          height: size,
          background:
            "radial-gradient(circle, rgb(var(--c-sage) / 0.5), rgb(var(--c-lavender) / 0.18) 55%, transparent 72%)",
          filter: "blur(6px)",
        }}
        animate={{ opacity: haloOpacity }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Soft accent ring that reacts to the voice */}
      <motion.div
        className="absolute rounded-full border"
        style={{
          width: size * 0.78,
          height: size * 0.78,
          borderColor: "rgb(var(--c-sage) / 0.4)",
        }}
        animate={{ scale: reduce ? swell : swell * 1.0 }}
        transition={{ type: "spring", stiffness: 120, damping: 18 }}
      />

      {/* Core orb */}
      <motion.div
        className="relative rounded-full shadow-calm-lg"
        style={{
          width: size * 0.6,
          height: size * 0.6,
          background:
            "radial-gradient(circle at 38% 32%, rgb(var(--c-surface-raised)) 0%, rgb(var(--c-sage) / 0.55) 42%, rgb(var(--c-lavender) / 0.6) 100%)",
        }}
        animate={coreAnimate}
        transition={coreTransition}
      >
        {/* gentle inner sheen */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background:
              "radial-gradient(circle at 36% 30%, rgb(255 255 255 / 0.35), transparent 45%)",
          }}
        />
      </motion.div>
    </div>
  );
}
