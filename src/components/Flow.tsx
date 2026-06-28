/**
 * Flow — the floating, context-aware companion (formerly "Study Buddy").
 *
 * NEURODIVERGENT RATIONALE:
 * Asking for help has friction, and the *kind* of help needed shifts moment to
 * moment — sometimes a next step, sometimes just to be heard, sometimes a kinder
 * way to see yourself. So Flow has MODES (coach, listen, refocus, reframe, plan)
 * and reads the room: it knows your active task and progress, your last mood and
 * energy check-in, and the time of day, then suggests context-aware quick
 * replies so you rarely have to find the words. For anything bigger than a quick
 * exchange, "Work with me" opens the full voice planner. Replies stay short,
 * warm, and never shaming — and on a hard day, Flow gently points toward support.
 * (Named simply "Flow" — it's for everyone, not only students.)
 */
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp, todayKey } from "../state/AppContext";
import { useUI } from "../state/ui";
import type { BuddyContext, BuddyModeId } from "../lib/ai";
import { buddyChat } from "../lib/ai";
import { CHALLENGES } from "../lib/personalize";
import { BuddyAvatar } from "./BuddyAvatar";
import { Mic, Close, Send } from "./icons";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const MODES: { id: BuddyModeId; label: string }[] = [
  { id: "coach", label: "Coach" },
  { id: "vent", label: "Listen" },
  { id: "refocus", label: "Refocus" },
  { id: "reframe", label: "Reframe" },
  { id: "plan", label: "Plan day" },
];

interface Quick {
  label: string;
  mode: BuddyModeId;
  text: string;
}

export function Flow() {
  const { state, dispatch } = useApp();
  const { buddyOpen, openBuddy, closeBuddy, buddyMode, setBuddyMode, openVoice } =
    useUI();
  const [thinking, setThinking] = useState(false);
  const [text, setText] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  const activeTask =
    state.tasks.find((t) => t.id === state.activeTaskId) ?? state.tasks[0] ?? null;
  const todayMood = state.moods.find((m) => m.day === todayKey());

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [state.chat, thinking, buddyOpen]);

  function buildContext(): BuddyContext {
    const hour = new Date().getHours();
    const timeOfDay = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
    const done = activeTask?.steps.filter((s) => s.done).length ?? 0;
    const total = activeTask?.steps.length ?? 0;
    return {
      name: state.profile.name.trim() || undefined,
      taskTitle: activeTask?.title,
      taskProgress: total > 0 ? { done, total } : undefined,
      mood: todayMood?.mood,
      energy: todayMood?.energy,
      timeOfDay,
      challenge: CHALLENGES.find((c) => c.id === state.profile.challenge)?.label,
    };
  }

  function workWithMe() {
    closeBuddy();
    openVoice();
  }

  // Context-aware quick replies.
  const quicks: Quick[] = [];
  if (activeTask && activeTask.steps.length > 0)
    quicks.push({ label: "I'm stuck on a step", mode: "coach", text: "I'm stuck on a step of my task." });
  else if (activeTask)
    quicks.push({ label: "Break it down more", mode: "coach", text: "Can you help me break this down smaller?" });
  if (state.timer.status === "running")
    quicks.push({ label: "I'm getting distracted", mode: "refocus", text: "I keep getting distracted." });
  if (todayMood && todayMood.mood <= 2)
    quicks.push({ label: "I feel overwhelmed", mode: "vent", text: "I'm feeling really overwhelmed right now." });
  quicks.push({ label: "Plan my day", mode: "plan", text: "Help me plan a realistic day." });
  quicks.push({ label: "I'm being hard on myself", mode: "reframe", text: "I'm being really hard on myself." });
  if (quicks.length < 4)
    quicks.push({ label: "Encourage me", mode: "vent", text: "I could use a little encouragement." });
  const shownQuicks = quicks.slice(0, 4);

  async function send(mode: BuddyModeId, userText: string) {
    if (thinking) return;
    setBuddyMode(mode);
    const history = state.chat.map((m) => ({ role: m.role, text: m.text }));
    history.push({ role: "user", text: userText });

    dispatch({ type: "ADD_CHAT", message: { id: uid(), role: "user", text: userText } });
    setThinking(true);
    dispatch({ type: "SET_BUDDY_MOOD", mood: "glowing" });

    const { text: reply } = await buddyChat({
      mode,
      history,
      context: buildContext(),
    });

    dispatch({ type: "ADD_CHAT", message: { id: uid(), role: "buddy", text: reply } });
    dispatch({ type: "SET_BUDDY_MOOD", mood: "idle" });
    setThinking(false);
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const t = text.trim();
    if (!t) return;
    setText("");
    void send(buddyMode, t);
  }

  return (
    <>
      {/* Floating trigger (FAB) */}
      <motion.button
        type="button"
        onClick={() => (buddyOpen ? closeBuddy() : openBuddy())}
        aria-expanded={buddyOpen}
        aria-label={buddyOpen ? "Close Flow" : "Open Flow, your companion"}
        whileTap={{ scale: 0.94 }}
        className="fixed bottom-24 right-5 z-40 flex h-16 w-16 items-center justify-center rounded-full bg-surface-raised/90 shadow-calm-lg backdrop-blur"
      >
        <BuddyAvatar mood={state.buddyMood} size={52} />
      </motion.button>

      <AnimatePresence>
        {buddyOpen && (
          <motion.aside
            key="buddy-panel"
            role="dialog"
            aria-label="Flow, your companion"
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 24, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 200, damping: 24 }}
            className="fixed bottom-44 right-5 z-40 flex max-h-[68vh] w-[min(380px,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-3xl border border-hairline bg-surface-card/95 shadow-calm-lg backdrop-blur-md"
          >
            {/* Header */}
            <header className="flex items-center gap-3 border-b border-hairline px-5 py-4">
              <BuddyAvatar mood={state.buddyMood} size={52} />
              <div className="flex-1">
                <p className="font-serif-display text-xl text-ink">Flow</p>
                <p className="text-xs text-muted">
                  {state.profile.name ? `here with ${state.profile.name}` : "your calm companion"}
                </p>
              </div>
              <button
                type="button"
                onClick={closeBuddy}
                aria-label="Close"
                className="rounded-full p-1.5 text-muted hover:bg-surface-soft hover:text-ink"
              >
                <Close size={20} />
              </button>
            </header>

            {/* Work with me — opens the full voice planner */}
            <button
              type="button"
              onClick={workWithMe}
              className="mx-3 mt-3 flex items-center gap-3 rounded-2xl border border-sage/40 bg-gradient-to-br from-sage-soft/70 to-sage/15 px-4 py-3 text-left transition-colors hover:from-sage-soft/90"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage-deep text-on-accent">
                <Mic size={18} />
              </span>
              <span className="flex flex-col">
                <span className="text-sm font-medium text-ink">Work with me</span>
                <span className="text-xs text-muted">Plan it out loud — I'll walk you through every step.</span>
              </span>
            </button>

            {/* Mode selector */}
            <div className="flex gap-1 overflow-x-auto border-b border-hairline px-3 py-2 calm-scroll">
              {MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setBuddyMode(m.id)}
                  aria-pressed={buddyMode === m.id}
                  className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                    buddyMode === m.id
                      ? "bg-sage-deep text-on-accent"
                      : "bg-surface-raised/60 text-body hover:bg-surface-soft"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            {/* Transcript */}
            <div
              ref={scrollRef}
              className="calm-scroll flex-1 space-y-3 overflow-y-auto px-5 py-4"
              aria-live="polite"
            >
              {state.chat.map((m) => (
                <div
                  key={m.id}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <p
                    className={`max-w-[85%] rounded-2xl px-4 py-2 text-sm ${
                      m.role === "user"
                        ? "bg-lavender-deep text-on-accent"
                        : "bg-surface-soft text-body"
                    }`}
                  >
                    {m.text}
                  </p>
                </div>
              ))}
              {thinking && (
                <div className="flex items-center gap-2 text-sm text-muted">
                  <motion.span
                    className="h-2 w-2 rounded-full bg-sage-deep"
                    animate={{ opacity: [0.3, 1, 0.3] }}
                    transition={{ duration: 1.1, repeat: Infinity }}
                  />
                  Flow is thinking with you…
                </div>
              )}
            </div>

            {/* Context-aware quick replies */}
            <div className="flex flex-wrap gap-2 px-5 pb-3">
              {shownQuicks.map((q) => (
                <button
                  key={q.label}
                  type="button"
                  disabled={thinking}
                  onClick={() => void send(q.mode, q.text)}
                  className="min-h-[38px] rounded-full border border-hairline bg-surface-raised/60 px-3.5 py-1.5 text-xs font-medium text-body transition-colors hover:bg-surface-soft disabled:opacity-50"
                >
                  {q.label}
                </button>
              ))}
            </div>

            {/* Free text */}
            <form onSubmit={onSubmit} className="flex gap-2 border-t border-hairline p-3">
              <label className="sr-only" htmlFor="buddy-input">
                Message Flow
              </label>
              <button
                type="button"
                onClick={workWithMe}
                aria-label="Talk to Flow with your voice"
                className="flex min-h-[44px] w-11 shrink-0 items-center justify-center rounded-xl border border-hairline bg-surface-raised/70 text-body hover:bg-surface-soft"
              >
                <Mic size={18} />
              </button>
              <input
                id="buddy-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Tell Flow what's going on…"
                autoComplete="off"
                className="min-h-[44px] flex-1 rounded-xl border border-hairline bg-surface-raised/70 px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-sage-deep"
              />
              <button
                type="submit"
                disabled={thinking || !text.trim()}
                aria-label="Send message"
                className="flex min-h-[44px] items-center justify-center rounded-xl bg-sage-deep px-3 text-sm font-medium text-on-accent disabled:opacity-50"
              >
                <Send size={18} />
              </button>
            </form>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
