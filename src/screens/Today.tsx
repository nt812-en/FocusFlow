/**
 * Today — the Calm Command Home: a spacious, OS-like landing.
 *
 * NEURODIVERGENT RATIONALE:
 * The first screen answers "what now?" before the user has to ask it — but calmly,
 * with ONE clear focal point rather than a dense dashboard of competing widgets
 * (which would re-create the overwhelm we're trying to lift). A time-aware
 * greeting and a single quiet reflection set a low-arousal tone; a prominent
 * "talk to Flow" orb invites thinking out loud; a tiny, optional mood read builds
 * self-signal; and the customized "flow for today" cards pre-decide a sensible
 * next move. The focus tools live below in a single-focus dock so only ONE is
 * ever on screen — the calm core of the original app, preserved.
 */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp, todayKey } from "../state/AppContext";
import { useUI } from "../state/ui";
import type { FocusView } from "../state/ui";
import { planCards } from "../lib/personalize";
import { dailyQuote } from "../lib/quotes";
import { fadeUp } from "../lib/motion";
import { BreathingPacer } from "../components/BreathingPacer";
import { CircularTimer } from "../components/CircularTimer";
import { MicroStepper } from "../components/MicroStepper";
import { FocusStats } from "../components/FocusStats";
import { FocusDock } from "../components/FocusDock";
import { Card } from "../components/ui/Card";
import { VoiceOrb } from "../components/voice/VoiceOrb";
import { ArrowRight } from "../components/icons";

const MOOD_LABELS = ["Rough", "Low", "Okay", "Good", "Great"];
const ENERGY_LABELS = ["Drained", "Low", "Steady", "Lively", "Buzzing"];

function greeting(): string {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}

function useClock(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(id);
  }, []);
  return now;
}

const VIEW_INTRO: Record<FocusView, { title: string; sub: string }> = {
  breathe: {
    title: "Let's settle first",
    sub: "One slow breath before anything else. There's no rush.",
  },
  plan: {
    title: "One thing at a time",
    sub: "Name what feels too big — I'll find the first tiny step.",
  },
  timer: {
    title: "A gentle stretch of focus",
    sub: "Watch time pass calmly. The ring drifts colour as it goes — no alarms.",
  },
};

const TONE_CLASS: Record<"sage" | "lavender" | "sand", string> = {
  sage: "from-sage-soft/70 to-sage/20 border-sage/40",
  lavender: "from-lavender-soft/70 to-lavender/20 border-lavender/40",
  sand: "from-sand-soft/70 to-sand/20 border-sand/40",
};

export function Today() {
  const { state } = useApp();
  const { navigate, todayFocus, setTodayFocus, openVoice } = useUI();
  const focusRef = useRef<HTMLDivElement>(null);
  const focusJustChanged = useRef(false);

  const now = useClock();
  const cards = planCards(state.profile).slice(0, 3);
  const intro = VIEW_INTRO[todayFocus];
  const name = state.profile.name.trim();
  const quote = dailyQuote(now);
  const todayMood = state.moods.find((m) => m.day === todayKey());

  useEffect(() => {
    if (focusJustChanged.current) {
      focusRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      focusJustChanged.current = false;
    }
  }, [todayFocus]);

  return (
    <div className="flex flex-col">
      {/* Greeting + live time */}
      <motion.div variants={fadeUp} initial="hidden" animate="show" className="text-center">
        <p className="text-xs uppercase tracking-[0.25em] text-muted">
          {now.toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric" })}
          {" · "}
          {now.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}
        </p>
        <h1 className="mt-3 font-serif-display text-4xl text-ink sm:text-5xl">
          {greeting()}
          {name ? `, ${name}.` : "."}
        </h1>
      </motion.div>

      {/* Daily reflection */}
      <motion.figure
        variants={fadeUp}
        initial="hidden"
        animate="show"
        className="mx-auto mt-7 max-w-md text-center"
      >
        <blockquote className="font-serif-display text-lg italic leading-relaxed text-body">
          “{quote.text}”
        </blockquote>
        <figcaption className="mt-2 text-xs uppercase tracking-[0.18em] text-muted">
          {quote.author}
        </figcaption>
      </motion.figure>

      {/* Talk to Flow — the hero */}
      <section aria-label="Talk to Flow" className="mt-10 flex flex-col items-center">
        <motion.button
          type="button"
          onClick={() => openVoice()}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          aria-label="Plan something with Flow, using your voice or by typing"
          className="rounded-full focus-visible:outline-none"
        >
          <VoiceOrb size={168} />
        </motion.button>
        <p className="mt-4 font-serif-display text-2xl text-ink">Plan it with Flow</p>
        <p className="mt-1 max-w-xs text-center text-sm text-body">
          Think out loud and I'll walk you through it, one small step at a time. Speak or type.
        </p>

        {/* Tiny, optional mood read */}
        <div className="mt-5">
          {todayMood ? (
            <div className="flex items-center gap-2 rounded-full border border-hairline bg-surface-card/60 px-4 py-2 text-xs text-body">
              <span>
                Mood <span className="text-ink">{MOOD_LABELS[todayMood.mood - 1]}</span>
              </span>
              <span className="h-3 w-px bg-hairline" />
              <span>
                Energy <span className="text-ink">{ENERGY_LABELS[todayMood.energy - 1]}</span>
              </span>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => navigate({ tab: "reflect" })}
              className="rounded-full border border-hairline bg-surface-raised/60 px-4 py-2 text-xs font-medium text-body hover:bg-surface-soft"
            >
              How are you arriving today?
            </button>
          )}
        </div>
      </section>

      {/* Customized quick actions */}
      <section aria-label="Your flow for today" className="mt-12">
        <h2 className="mb-3 font-serif-display text-2xl text-ink">Your flow for today</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {cards.map((c, i) => (
            <motion.button
              key={c.id}
              type="button"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 * i, type: "spring", stiffness: 120, damping: 18 }}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => {
                if ("focus" in c.intent) focusJustChanged.current = true;
                navigate(c.intent);
              }}
              className={`flex flex-col items-start gap-1 rounded-3xl border bg-gradient-to-br p-5 text-left shadow-calm ${TONE_CLASS[c.tone]}`}
            >
              <span className="font-serif-display text-xl text-ink">{c.title}</span>
              <span className="text-sm text-body">{c.blurb}</span>
              <span className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-ink">
                {c.actionLabel}
                <ArrowRight size={16} />
              </span>
            </motion.button>
          ))}
        </div>
      </section>

      {/* Quiet progress */}
      <div className="mt-10">
        <FocusStats />
      </div>

      {/* Focus tools */}
      <section ref={focusRef} aria-label="Focus tools" className="mt-12 scroll-mt-6">
        <div className="mb-4 text-center">
          <h2 className="font-serif-display text-2xl text-ink">{intro.title}</h2>
          <p className="mx-auto mt-1 max-w-md text-sm text-body">{intro.sub}</p>
        </div>

        <div className="flex justify-center">
          <FocusDock value={todayFocus} onChange={setTodayFocus} />
        </div>

        <main id="main" className="mt-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={todayFocus}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            >
              <Card as="section" ariaLabel={intro.title}>
                {todayFocus === "breathe" && <BreathingPacer />}
                {todayFocus === "plan" && <MicroStepper />}
                {todayFocus === "timer" && <CircularTimer />}
              </Card>
            </motion.div>
          </AnimatePresence>
        </main>
      </section>
    </div>
  );
}
