/**
 * Chip — a tappable pill (timer presets, Study Buddy quick replies).
 *
 * NEURODIVERGENT RATIONALE: pre-made choices remove the friction of generating
 * options from scratch (decision fatigue). Large tap targets (>=44px) and clear
 * `aria-pressed` states make it fully keyboard- and screen-reader-operable.
 */
import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface ChipProps {
  children: ReactNode;
  onClick: () => void;
  active?: boolean;
  disabled?: boolean;
  /** Visual accent family. */
  tone?: "sage" | "lavender" | "sand";
  ariaLabel?: string;
}

const toneActive: Record<NonNullable<ChipProps["tone"]>, string> = {
  sage: "bg-sage-deep text-on-accent border-sage-deep",
  lavender: "bg-lavender-deep text-on-accent border-lavender-deep",
  sand: "bg-sand-deep text-on-accent border-sand-deep",
};

export function Chip({
  children,
  onClick,
  active = false,
  disabled = false,
  tone = "sage",
  ariaLabel,
}: ChipProps) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-pressed={active}
      aria-label={ariaLabel}
      whileTap={{ scale: 0.96 }}
      whileHover={{ y: -1 }}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        active
          ? toneActive[tone]
          : "border-hairline bg-surface-raised/60 text-body hover:bg-surface-soft"
      }`}
    >
      {children}
    </motion.button>
  );
}
