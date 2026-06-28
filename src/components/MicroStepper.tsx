/**
 * MicroStepper — turns one daunting task into tiny, checkable steps.
 *
 * NEURODIVERGENT RATIONALE:
 * This is the heart of FocusFlow. A big task ("study for the exam") is a wall;
 * the brain can't find the door, so it freezes (task paralysis). We:
 *  1. Ask the AI to break it into 3–6 tiny steps (externalized planning).
 *  2. Reveal them ONE AT A TIME with a soft stagger, so the user is never hit
 *     with a wall of text at once (graded exposure → less overwhelm).
 *  3. Reward each checkmark with an immediate confetti + glow + gentle shake +
 *     optional chime (immediate dopamine → reinforces follow-through).
 *  4. Show a calm progress bar so partial progress always feels visible & valid.
 */
import { useState } from "react";
import {
  AnimatePresence,
  motion,
  useAnimationControls,
} from "framer-motion";
import { useApp } from "../state/AppContext";
import type { MicroStep, Task } from "../state/AppContext";
import { breakdownTask } from "../lib/ai";
import { playChime } from "../lib/sound";
import { staggerContainer, stepItem, gentleShake, fadeUp } from "../lib/motion";
import { Confetti } from "./Confetti";
import { Button } from "./ui/Button";
import { Chip } from "./ui/Chip";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export function MicroStepper() {
  const { state, dispatch } = useApp();
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [source, setSource] = useState<"ai" | "fallback" | null>(null);
  const [burstStepId, setBurstStepId] = useState<string | null>(null);
  const shake = useAnimationControls();

  const activeTask =
    state.tasks.find((t) => t.id === state.activeTaskId) ?? state.tasks[0] ?? null;

  async function handleBreakdown(e: React.FormEvent) {
    e.preventDefault();
    const title = draft.trim();
    if (!title || loading) return;

    const task: Task = { id: uid(), title, steps: [], createdAt: Date.now() };
    dispatch({ type: "ADD_TASK", task });
    dispatch({ type: "SET_BUDDY_MOOD", mood: "breathing" });
    setDraft("");
    setLoading(true);
    setSource(null);

    const { steps, source: src } = await breakdownTask(title);
    const microSteps: MicroStep[] = steps.map((text) => ({
      id: uid(),
      text,
      done: false,
    }));
    dispatch({ type: "SET_TASK_STEPS", taskId: task.id, steps: microSteps });
    dispatch({ type: "SET_BUDDY_MOOD", mood: "glowing" });
    setSource(src);
    setLoading(false);
  }

  function toggle(step: MicroStep) {
    const willBeDone = !step.done;
    dispatch({ type: "TOGGLE_STEP", taskId: activeTask!.id, stepId: step.id });
    if (willBeDone) {
      setBurstStepId(step.id);
      void shake.start(gentleShake);
      if (state.settings.soundOn) playChime();
    }
  }

  const done = activeTask?.steps.filter((s) => s.done).length ?? 0;
  const total = activeTask?.steps.length ?? 0;
  const pct = total ? Math.round((done / total) * 100) : 0;
  const allDone = total > 0 && done === total;

  return (
    <motion.div animate={shake} className="flex flex-col gap-6">
      {/* Task input */}
      <form onSubmit={handleBreakdown} className="flex flex-col gap-3">
        <label htmlFor="task-input" className="text-sm font-medium text-ink">
          What feels too big right now?
        </label>
        <div className="flex flex-col gap-2 sm:flex-row">
          <input
            id="task-input"
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="e.g. write my history essay"
            autoComplete="off"
            className="min-h-[48px] flex-1 rounded-2xl border border-hairline bg-surface-raised/70 px-4 py-3 text-ink placeholder:text-muted focus:border-sage-deep"
          />
          <Button type="submit" disabled={loading || !draft.trim()}>
            {loading ? "Breaking it down…" : "Break it into steps"}
          </Button>
        </div>
        <p className="text-xs text-muted">
          I'll split it into a few tiny, doable steps — the first one is always
          easy.
        </p>
      </form>

      {/* Other tasks switcher */}
      {state.tasks.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Your tasks">
          {state.tasks.map((t) => (
            <Chip
              key={t.id}
              tone="lavender"
              active={t.id === activeTask?.id}
              ariaLabel={`Switch to task: ${t.title}`}
              onClick={() => dispatch({ type: "SET_ACTIVE_TASK", id: t.id })}
            >
              {t.title.length > 22 ? t.title.slice(0, 22) + "…" : t.title}
            </Chip>
          ))}
        </div>
      )}

      {/* Loading shimmer */}
      {loading && (
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="show"
          className="flex items-center gap-3 text-muted"
        >
          <motion.span
            className="h-3 w-3 rounded-full bg-sage-deep"
            animate={{ scale: [1, 1.6, 1], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
          />
          Thinking of the smallest first step…
        </motion.div>
      )}

      {/* Active task + steps */}
      {activeTask && activeTask.steps.length > 0 && (
        <div className="flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="font-serif-display text-2xl text-ink">
              {activeTask.title}
            </h3>
            {source && (
              <span className="shrink-0 rounded-full bg-surface-soft px-3 py-1 text-xs text-muted">
                {source === "ai" ? "planned with AI" : "planned offline"}
              </span>
            )}
          </div>

          {/* Progress */}
          <div>
            <div className="mb-1 flex justify-between text-xs text-muted">
              <span>
                {done} of {total} done
              </span>
              <span>{pct}%</span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full bg-surface-soft"
              role="progressbar"
              aria-valuenow={pct}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`${activeTask.title} progress`}
            >
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-sage to-sage-deep"
                animate={{ width: `${pct}%` }}
                transition={{ type: "spring", stiffness: 120, damping: 20 }}
              />
            </div>
          </div>

          {/* Steps — staggered reveal */}
          <motion.ul
            variants={staggerContainer}
            initial="hidden"
            animate="show"
            className="flex flex-col gap-2"
          >
            {activeTask.steps.map((step) => (
              <motion.li key={step.id} variants={stepItem} className="relative">
                <button
                  type="button"
                  onClick={() => toggle(step)}
                  aria-pressed={step.done}
                  className={`flex w-full items-center gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${
                    step.done
                      ? "border-sage/40 bg-sage-soft/60"
                      : "border-hairline bg-surface-raised/60 hover:bg-surface-soft"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`relative flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      step.done
                        ? "border-sage-deep bg-sage-deep text-on-accent"
                        : "border-hairline"
                    }`}
                  >
                    {step.done && (
                      <motion.svg
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: "spring", stiffness: 300, damping: 16 }}
                        viewBox="0 0 24 24"
                        className="h-4 w-4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </motion.svg>
                    )}
                    <AnimatePresence>
                      {burstStepId === step.id && (
                        <Confetti onDone={() => setBurstStepId(null)} />
                      )}
                    </AnimatePresence>
                  </span>
                  <span
                    className={`text-base ${
                      step.done ? "text-muted line-through" : "text-ink"
                    }`}
                  >
                    {step.text}
                  </span>
                </button>
              </motion.li>
            ))}
          </motion.ul>

          <AnimatePresence>
            {allDone && (
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="rounded-2xl bg-sage-soft/60 px-4 py-3 text-center text-sm text-ink"
              >
                Every step done. That was real work — be proud of how you
                showed up.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Empty state */}
      {!loading && (!activeTask || activeTask.steps.length === 0) && (
        <p className="rounded-2xl border border-dashed border-hairline px-4 py-6 text-center text-sm text-muted">
          Nothing on your plate yet. Type one thing above — even a vague one —
          and I'll find the first tiny step for you.
        </p>
      )}
    </motion.div>
  );
}
