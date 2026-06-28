/**
 * Grounding — the 5-4-3-2-1 senses reset.
 *
 * NEURODIVERGENT RATIONALE:
 * When the mind is racing, spiralling, or pre-task panicking, abstract advice
 * ("just calm down") is useless. 5-4-3-2-1 hijacks attention with concrete
 * sensory tasks — name 5 things you see, 4 you can touch… — pulling the user out
 * of the thought-loop and into the body and the present. We reveal ONE sense at
 * a time (no wall of instructions) and let the user move at their own pace.
 */
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Button } from "../ui/Button";
import { Eye, Hand, Ear, Wind, Droplet, Leaf } from "../icons";

const STEPS = [
  { count: 5, sense: "see", prompt: "Look around and name 5 things you can see.", Icon: Eye },
  { count: 4, sense: "feel", prompt: "Notice 4 things you can feel or touch.", Icon: Hand },
  { count: 3, sense: "hear", prompt: "Listen for 3 sounds, near or far.", Icon: Ear },
  { count: 2, sense: "smell", prompt: "Find 2 things you can smell.", Icon: Wind },
  { count: 1, sense: "taste", prompt: "Notice 1 thing you can taste.", Icon: Droplet },
];

export function Grounding() {
  const [i, setI] = useState(-1); // -1 = intro
  const [done, setDone] = useState(false);

  if (done) {
    return (
      <div className="flex flex-col items-center gap-5 py-4 text-center">
        <Leaf size={40} className="text-sage-deep" />
        <p className="font-serif-display text-2xl text-ink">You're here, in this moment.</p>
        <p className="max-w-xs text-sm text-muted">
          Notice your breath. The spiral has loosened a little. That was you,
          bringing yourself back.
        </p>
        <Button
          onClick={() => {
            setDone(false);
            setI(-1);
          }}
        >
          Again
        </Button>
      </div>
    );
  }

  if (i === -1) {
    return (
      <div className="flex flex-col items-center gap-5 py-4 text-center">
        <p className="font-serif-display text-2xl text-ink">5 · 4 · 3 · 2 · 1</p>
        <p className="max-w-xs text-sm text-muted">
          A senses reset for a racing mind. We'll go one sense at a time, at your
          pace. No rush, no right answers.
        </p>
        <Button onClick={() => setI(0)}>Begin grounding</Button>
      </div>
    );
  }

  const step = STEPS[i];
  return (
    <div className="flex flex-col items-center gap-6 py-2">
      <div className="flex w-full items-center justify-center gap-2">
        {STEPS.map((s, idx) => (
          <span
            key={s.sense}
            className={`h-2 flex-1 rounded-full transition-colors ${
              idx <= i ? "bg-sage-deep" : "bg-hairline"
            }`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step.sense}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center gap-3 text-center"
        >
          <step.Icon size={48} className="text-sage-deep" />
          <p className="font-serif-display text-6xl text-sage-deep">{step.count}</p>
          <p className="max-w-xs text-base text-ink">{step.prompt}</p>
        </motion.div>
      </AnimatePresence>

      <Button
        onClick={() => {
          if (i >= STEPS.length - 1) setDone(true);
          else setI(i + 1);
        }}
      >
        {i >= STEPS.length - 1 ? "Done" : "Next"}
      </Button>
    </div>
  );
}
