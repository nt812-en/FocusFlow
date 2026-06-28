/**
 * Button — primary/secondary/ghost actions.
 *
 * NEURODIVERGENT RATIONALE: a single, obvious primary action per view reduces
 * the "where do I even click" paralysis. Calm sage fill (never alarm-red),
 * comfortable 48px height, soft press feedback.
 */
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { motion } from "framer-motion";

type Variant = "primary" | "secondary" | "ghost";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: Variant;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-sage-deep text-on-accent hover:brightness-105 shadow-calm border border-transparent",
  secondary:
    "bg-surface-raised/70 text-ink border border-hairline hover:bg-surface-soft",
  ghost: "bg-transparent text-body hover:bg-surface-soft border border-transparent",
};

export function Button({
  children,
  variant = "primary",
  className = "",
  ...rest
}: ButtonProps) {
  return (
    <motion.button
      whileTap={{ scale: 0.97 }}
      {...(rest as React.ComponentProps<typeof motion.button>)}
      className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl px-5 py-3 text-sm font-medium transition-all disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
    >
      {children}
    </motion.button>
  );
}
