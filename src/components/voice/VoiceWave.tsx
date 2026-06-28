/**
 * VoiceWave — the small "voice is on" indicator: the Flow mark beside a soft
 * equalizer. Reskins the reference app's lightning+bars pill into FocusFlow's
 * own brand (the Flow logo, calm accent bars). Decorative; an aria-label on the
 * surrounding control carries meaning. Reduced-motion holds the bars steady.
 */
import { motion, useReducedMotion } from "framer-motion";
import { LogoMark } from "../Logo";

interface VoiceWaveProps {
  active?: boolean;
  /** Optional live loudness 0..1 to scale the bars when listening. */
  level?: number;
  showMark?: boolean;
  className?: string;
}

const BARS = [0.45, 0.8, 1, 0.7, 0.5];

export function VoiceWave({
  active = true,
  level = 0,
  showMark = true,
  className = "",
}: VoiceWaveProps) {
  const reduce = useReducedMotion();
  const gain = 0.5 + Math.min(level, 1) * 0.9;

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border border-hairline bg-surface-raised/70 px-2.5 py-1.5 ${className}`}
      aria-hidden="true"
    >
      {showMark && <LogoMark size={18} />}
      {showMark && <span className="h-3 w-px bg-hairline" />}
      <span className="flex h-4 items-center gap-[3px]">
        {BARS.map((peak, i) => {
          const max = peak * (active ? gain : 0.25);
          return (
            <motion.span
              key={i}
              className="w-[3px] rounded-full bg-sage-deep"
              style={{ height: `${30 + max * 70}%` }}
              animate={
                reduce || !active
                  ? { scaleY: active ? 0.6 : 0.3 }
                  : { scaleY: [0.4, 1, 0.4] }
              }
              transition={
                reduce || !active
                  ? { duration: 0.2 }
                  : {
                      duration: 0.9 + i * 0.12,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: i * 0.08,
                    }
              }
            />
          );
        })}
      </span>
    </span>
  );
}
