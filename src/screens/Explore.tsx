/**
 * Explore — a calm library of wellness tools, opened one at a time.
 *
 * NEURODIVERGENT RATIONALE:
 * Beyond getting things done, an ADHD nervous system needs ways to start, to
 * settle, to ground, and to not work alone. Rather than scatter these across the
 * UI, Explore gathers them in one browsable place — but opens exactly ONE at a
 * time in a focused view (layout isolation), so discovering tools never becomes
 * its own overwhelming wall of buttons.
 */
import type { ComponentType } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useUI } from "../state/ui";
import type { ExploreToolId } from "../lib/nav";
import { Pomodoro } from "../components/explore/Pomodoro";
import { BodyDouble } from "../components/explore/BodyDouble";
import { BrainDump } from "../components/explore/BrainDump";
import { Grounding } from "../components/explore/Grounding";
import { BoxBreathing } from "../components/explore/BoxBreathing";
import { Soundscape } from "../components/explore/Soundscape";
import type { IconProps } from "../components/icons";
import { Timer, Users, Brain, Compass, Square, Headphones, Mic, ArrowRight } from "../components/icons";

interface Tool {
  id: ExploreToolId;
  title: string;
  blurb: string;
  Icon: ComponentType<IconProps>;
  tone: "sage" | "lavender" | "sand";
  Component: ComponentType;
}

const TOOLS: Tool[] = [
  {
    id: "pomodoro",
    title: "Pomodoro",
    blurb: "Focus & break cycles, sized for your attention.",
    Icon: Timer,
    tone: "sand",
    Component: Pomodoro,
  },
  {
    id: "bodydouble",
    title: "Body Double",
    blurb: "Focus quietly alongside Flow — never alone.",
    Icon: Users,
    tone: "sage",
    Component: BodyDouble,
  },
  {
    id: "braindump",
    title: "Brain Dump",
    blurb: "Empty your head; let Flow sort the pile.",
    Icon: Brain,
    tone: "lavender",
    Component: BrainDump,
  },
  {
    id: "grounding",
    title: "5-4-3-2-1 Grounding",
    blurb: "A senses reset for a racing mind.",
    Icon: Compass,
    tone: "sage",
    Component: Grounding,
  },
  {
    id: "box",
    title: "Box Breathing",
    blurb: "Steady 4-4-4-4 breath with a moving guide.",
    Icon: Square,
    tone: "lavender",
    Component: BoxBreathing,
  },
  {
    id: "soundscape",
    title: "Soundscapes",
    blurb: "Pick a gentle background texture — or silence.",
    Icon: Headphones,
    tone: "sand",
    Component: Soundscape,
  },
];

const TONE_ICON: Record<"sage" | "lavender" | "sand", string> = {
  sage: "text-sage-deep",
  lavender: "text-lavender-deep",
  sand: "text-sand-deep",
};

const TONE_CLASS: Record<"sage" | "lavender" | "sand", string> = {
  sage: "from-sage-soft/70 to-sage/15 border-sage/40",
  lavender: "from-lavender-soft/70 to-lavender/15 border-lavender/40",
  sand: "from-sand-soft/70 to-sand/15 border-sand/40",
};

export function Explore() {
  const { exploreTool, setExploreTool, openVoice } = useUI();
  const active = TOOLS.find((t) => t.id === exploreTool) ?? null;

  return (
    <div className="flex flex-col">
      <AnimatePresence mode="wait">
        {active ? (
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            <button
              type="button"
              onClick={() => setExploreTool(null)}
              className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface-raised/60 px-3 py-1.5 text-sm text-body hover:bg-surface-soft"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M11 6l-6 6 6 6" />
              </svg>
              All tools
            </button>
            <div className="mb-5 flex flex-col items-center text-center">
              <active.Icon size={30} className={TONE_ICON[active.tone]} />
              <h1 className="mt-2 font-serif-display text-3xl text-ink">{active.title}</h1>
              <p className="mx-auto mt-1 max-w-md text-sm text-body">{active.blurb}</p>
            </div>
            <div className="rounded-3xl border border-hairline bg-surface-card/70 p-6 shadow-calm backdrop-blur-sm sm:p-8">
              <active.Component />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="grid"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <header className="mb-8 text-center">
              <h1 className="font-serif-display text-4xl text-ink sm:text-5xl">Explore</h1>
              <p className="mx-auto mt-2 max-w-md text-body">
                Tools for starting, settling, grounding, and not working alone.
                Open one whenever you need it.
              </p>
            </header>

            {/* Featured: Work with Flow (opens the voice planner) */}
            <motion.button
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ type: "spring", stiffness: 120, damping: 18 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => openVoice()}
              className="mb-3 flex w-full items-center gap-4 rounded-3xl border border-sage/40 bg-gradient-to-br from-sage-soft/70 to-sage/15 p-5 text-left shadow-calm"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-sage-deep text-on-accent">
                <Mic size={22} />
              </span>
              <span className="flex flex-1 flex-col">
                <span className="font-serif-display text-xl text-ink">Work with Flow</span>
                <span className="text-sm text-body">
                  Talk a task through out loud — Flow builds the plan with you, step by step.
                </span>
              </span>
              <ArrowRight size={20} className="shrink-0 text-sage-deep" />
            </motion.button>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {TOOLS.map((t, i) => (
                <motion.button
                  key={t.id}
                  type="button"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i, type: "spring", stiffness: 120, damping: 18 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setExploreTool(t.id)}
                  className={`flex items-start gap-3 rounded-3xl border bg-gradient-to-br p-5 text-left shadow-calm ${TONE_CLASS[t.tone]}`}
                >
                  <t.Icon size={24} className={`mt-0.5 shrink-0 ${TONE_ICON[t.tone]}`} />
                  <span className="flex flex-col">
                    <span className="font-serif-display text-xl text-ink">{t.title}</span>
                    <span className="text-sm text-body">{t.blurb}</span>
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
