/**
 * FlowVoice — "Work with Flow", the full-screen voice & interactive planner.
 *
 * NEURODIVERGENT RATIONALE:
 * This is the app's most direct executive-function support: instead of a blank
 * box, Flow sits with you, listens (live transcription), and walks you through a
 * task one tiny step at a time — brainstorming when you're stuck, confirming each
 * step out loud, and quietly saving them into a real plan. A single calm orb is
 * the only thing to look at, so speaking never feels like performing. Voice is
 * preferred but never required: you can type, mute Flow's voice, pause the mic,
 * and every failure mode (no Web Speech, denied mic, NIM offline) degrades into a
 * gentle typed conversation that still produces a plan.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "../../state/AppContext";
import type { MicroStep, Task } from "../../state/AppContext";
import { useUI } from "../../state/ui";
import { useSpeechRecognition } from "../../lib/useSpeechRecognition";
import { useMicLevel } from "../../lib/useMicLevel";
import { speak, cancelSpeak, speechSupported } from "../../lib/speech";
import {
  interactivePlanTurn,
  planOpener,
  type PlanPhase,
  type PlanTurn,
} from "../../lib/interactivePlan";
import { stepItem, staggerContainer } from "../../lib/motion";
import { VoiceOrb } from "./VoiceOrb";
import { VoiceWave } from "./VoiceWave";
import {
  Mic,
  MicOff,
  Close,
  Send,
  SpeakerOn,
  SpeakerOff,
  Check,
  ArrowRight,
} from "../icons";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

export function FlowVoice() {
  const { state, dispatch } = useApp();
  const { voiceOpen, voiceSeed, closeVoice, navigate } = useUI();
  const name = state.profile.name.trim() || undefined;

  // ── Session state ──────────────────────────────────────────────────────────
  const [steps, setSteps] = useState<MicroStep[]>([]);
  const [phase, setPhase] = useState<PlanPhase>("intro");
  const [flowSay, setFlowSay] = useState("");
  const [thinking, setThinking] = useState(false);
  const [done, setDone] = useState(false);
  const [typed, setTyped] = useState("");
  const [ttsOn, setTtsOn] = useState(speechSupported());
  const [micPaused, setMicPaused] = useState(false);

  const turnsRef = useRef<PlanTurn[]>([]);
  const goalRef = useRef("");
  const stepsRef = useRef<MicroStep[]>([]);
  const phaseRef = useRef<PlanPhase>("intro");
  const thinkingRef = useRef(false);
  const ttsRef = useRef(ttsOn);
  const taskIdRef = useRef<string | null>(null);
  ttsRef.current = ttsOn;

  const { level, start: startMic, stop: stopMic } = useMicLevel();

  // Resume listening once Flow has finished speaking (avoids hearing itself).
  const speech = useSpeechRecognition({
    onFinal: (text) => void handleUserUtterance(text),
  });
  const speechRef = useRef(speech);
  speechRef.current = speech;

  const listening = speech.listening && !micPaused;
  const canVoice = speech.supported && speech.error !== "denied";

  // ── Core conversational turn ───────────────────────────────────────────────
  const persistSteps = useCallback(
    (next: MicroStep[]) => {
      const title = goalRef.current.trim() || "My plan";
      if (!taskIdRef.current) {
        const task: Task = {
          id: uid(),
          title,
          steps: next,
          createdAt: Date.now(),
        };
        taskIdRef.current = task.id;
        dispatch({ type: "ADD_TASK", task });
      } else {
        dispatch({ type: "SET_TASK_STEPS", taskId: taskIdRef.current, steps: next });
      }
    },
    [dispatch],
  );

  const runTurn = useCallback(async () => {
    if (thinkingRef.current) return;
    thinkingRef.current = true;
    setThinking(true);
    // Pause listening while Flow thinks & speaks so it never transcribes itself.
    try {
      speechRef.current.stop();
    } catch {
      /* ignore */
    }

    const result = await interactivePlanTurn({
      goal: goalRef.current,
      history: turnsRef.current,
      steps: stepsRef.current.map((s) => s.text),
      phase: phaseRef.current,
    });

    turnsRef.current = [...turnsRef.current, { role: "flow", text: result.say }];
    setFlowSay(result.say);
    phaseRef.current = result.phase;
    setPhase(result.phase);

    if (result.addSteps.length) {
      const added = result.addSteps.map((t) => ({ id: uid(), text: t, done: false }));
      const next = [...stepsRef.current, ...added];
      stepsRef.current = next;
      setSteps(next);
      persistSteps(next);
    }

    thinkingRef.current = false;
    setThinking(false);

    const finish = () => {
      // Resume listening for the next reply unless we're done or paused.
      if (canVoiceRef.current && !micPausedRef.current && !result.done) {
        try {
          speechRef.current.start();
        } catch {
          /* ignore */
        }
      }
    };

    if (result.done) setDone(true);
    speak(result.say, { enabled: ttsRef.current, onEnd: finish });
  }, [persistSteps]);

  // Keep a couple of refs fresh for use inside async callbacks.
  const canVoiceRef = useRef(canVoice);
  canVoiceRef.current = canVoice;
  const micPausedRef = useRef(micPaused);
  micPausedRef.current = micPaused;

  const handleUserUtterance = useCallback(
    async (text: string) => {
      const clean = text.trim();
      if (!clean || thinkingRef.current) return;
      if (!goalRef.current) {
        goalRef.current = clean;
      }
      turnsRef.current = [...turnsRef.current, { role: "user", text: clean }];
      await runTurn();
    },
    [runTurn],
  );

  // ── Open / close lifecycle ─────────────────────────────────────────────────
  useEffect(() => {
    if (!voiceOpen) return;
    // Fresh session each open.
    const seed = voiceSeed?.trim() || "";
    goalRef.current = seed;
    turnsRef.current = [];
    stepsRef.current = [];
    phaseRef.current = seed ? "brainstorm" : "intro";
    taskIdRef.current = null;
    thinkingRef.current = false;
    setSteps([]);
    setPhase(seed ? "brainstorm" : "intro");
    setDone(false);
    setThinking(false);
    setTyped("");
    setMicPaused(false);

    const opener = planOpener(name, seed || undefined);
    turnsRef.current = [{ role: "flow", text: opener }];
    setFlowSay(opener);

    void startMic();

    const startListening = () => {
      if (canVoiceRef.current) {
        try {
          speechRef.current.start();
        } catch {
          /* ignore */
        }
      }
    };
    speak(opener, { enabled: ttsRef.current, onEnd: startListening });

    return () => {
      cancelSpeak();
      try {
        speechRef.current.stop();
      } catch {
        /* ignore */
      }
      stopMic();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceOpen]);

  // Esc closes.
  useEffect(() => {
    if (!voiceOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeVoice();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [voiceOpen, closeVoice]);

  function toggleMic() {
    if (micPaused) {
      setMicPaused(false);
      void startMic();
      try {
        speechRef.current.start();
      } catch {
        /* ignore */
      }
    } else {
      setMicPaused(true);
      stopMic();
      try {
        speechRef.current.stop();
      } catch {
        /* ignore */
      }
    }
  }

  function toggleTts() {
    setTtsOn((on) => {
      const next = !on;
      if (!next) cancelSpeak();
      return next;
    });
  }

  function submitTyped(e: React.FormEvent) {
    e.preventDefault();
    const t = typed.trim();
    if (!t) return;
    setTyped("");
    void handleUserUtterance(t);
  }

  function seePlan() {
    closeVoice();
    if (taskIdRef.current) dispatch({ type: "SET_ACTIVE_TASK", id: taskIdRef.current });
    navigate({ tab: "today", focus: "plan" });
  }

  const interim = listening ? speech.interim : "";

  return (
    <AnimatePresence>
      {voiceOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Work with Flow"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-[60] flex flex-col bg-canvas/95 backdrop-blur-xl"
        >
          {/* Ambient wash */}
          <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
            <div className="absolute left-1/2 top-1/4 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-sage/15 blur-3xl" />
            <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-lavender/15 blur-3xl" />
          </div>

          {/* Header */}
          <header className="flex items-center justify-between px-5 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
            <div className="flex items-center gap-2.5">
              <VoiceWave active={listening} level={level} />
              <span className="text-xs uppercase tracking-[0.2em] text-muted">
                {phase === "done" || done
                  ? "Your plan"
                  : listening
                    ? "Listening"
                    : thinking
                      ? "Thinking with you"
                      : "Work with Flow"}
              </span>
            </div>
            <button
              type="button"
              onClick={closeVoice}
              aria-label="Close Work with Flow"
              className="rounded-full border border-hairline bg-surface-raised/70 p-2 text-muted hover:text-ink"
            >
              <Close size={20} />
            </button>
          </header>

          {/* Stage */}
          <div className="calm-scroll flex flex-1 flex-col items-center overflow-y-auto px-5 py-4 text-center sm:px-8">
            <div className="mt-2 sm:mt-6">
              <VoiceOrb
                level={level}
                listening={listening}
                speaking={false}
                thinking={thinking}
                size={208}
              />
            </div>

            {/* Flow's current line */}
            <motion.p
              key={flowSay}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-6 max-w-xl font-serif-display text-2xl leading-snug text-ink sm:text-3xl"
              aria-live="polite"
            >
              {flowSay}
            </motion.p>

            {/* Live transcript / status */}
            <div className="mt-3 min-h-[1.5rem] max-w-lg text-sm text-muted" aria-live="polite">
              {thinking
                ? "…"
                : interim
                  ? interim
                  : !canVoice
                    ? speech.error === "denied"
                      ? "Mic access is off — you can type below and we'll keep going."
                      : "Voice isn't available in this browser — type below and Flow will walk you through it."
                    : micPaused
                      ? "Mic paused — tap the mic to talk, or type below."
                      : listening
                        ? "Listening — just say it out loud."
                        : ""}
            </div>

            {/* The plan, building live */}
            {steps.length > 0 && (
              <motion.ul
                variants={staggerContainer}
                initial="hidden"
                animate="show"
                className="mt-7 w-full max-w-md space-y-2 text-left"
              >
                <AnimatePresence initial={false}>
                  {steps.map((s, i) => (
                    <motion.li
                      key={s.id}
                      variants={stepItem}
                      initial="hidden"
                      animate="show"
                      className="flex items-start gap-3 rounded-2xl border border-hairline bg-surface-card/70 px-4 py-3 shadow-calm"
                    >
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-sage-deep text-sage-deep">
                        <span className="text-[0.7rem] font-medium">{i + 1}</span>
                      </span>
                      <span className="text-sm text-ink">{s.text}</span>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            )}

            {done && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-7 flex flex-col items-center gap-3"
              >
                <p className="flex items-center gap-2 text-sm text-sage-deep">
                  <Check size={16} /> Saved to your plan.
                </p>
                <button
                  type="button"
                  onClick={seePlan}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-2xl bg-sage-deep px-5 text-sm font-medium text-on-accent"
                >
                  See my plan <ArrowRight size={16} />
                </button>
              </motion.div>
            )}
          </div>

          {/* Controls */}
          <div className="border-t border-hairline px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 sm:px-8">
            <div className="mx-auto flex w-full max-w-xl flex-col gap-3">
              <div className="flex items-center justify-center gap-3">
                {canVoice && (
                  <button
                    type="button"
                    onClick={toggleMic}
                    aria-label={micPaused ? "Resume microphone" : "Pause microphone"}
                    aria-pressed={!micPaused}
                    className={`flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                      listening
                        ? "border-transparent bg-sage-deep text-on-accent"
                        : "border-hairline bg-surface-raised/70 text-body"
                    }`}
                  >
                    {micPaused ? <MicOff size={20} /> : <Mic size={20} />}
                  </button>
                )}
                {speechSupported() && (
                  <button
                    type="button"
                    onClick={toggleTts}
                    aria-label={ttsOn ? "Mute Flow's voice" : "Unmute Flow's voice"}
                    aria-pressed={ttsOn}
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface-raised/70 text-body"
                  >
                    {ttsOn ? <SpeakerOn size={19} /> : <SpeakerOff size={19} />}
                  </button>
                )}
              </div>

              {/* Type instead — always available */}
              <form onSubmit={submitTyped} className="flex items-center gap-2">
                <label htmlFor="voice-typed" className="sr-only">
                  Type to Flow
                </label>
                <input
                  id="voice-typed"
                  value={typed}
                  onChange={(e) => setTyped(e.target.value)}
                  placeholder={canVoice ? "…or type instead" : "Type to Flow"}
                  autoComplete="off"
                  className="min-h-[48px] flex-1 rounded-2xl border border-hairline bg-surface-raised/70 px-4 text-ink placeholder:text-muted focus:border-sage-deep"
                />
                <button
                  type="submit"
                  disabled={!typed.trim() || thinking}
                  aria-label="Send"
                  className="flex h-12 w-12 items-center justify-center rounded-2xl bg-sage-deep text-on-accent disabled:opacity-50"
                >
                  <Send size={20} />
                </button>
              </form>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
