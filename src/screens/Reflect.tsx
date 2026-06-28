/**
 * Reflect — mood/energy check-ins + journaling with a gentle AI reflection.
 *
 * NEURODIVERGENT RATIONALE:
 * ADHD brains often run with low interoception (hard to read your own state) and
 * a harsh inner narrator (RSD). A 10-second mood + energy check builds that
 * self-signal without effort, and the "energy" reading later tunes how hard Flow
 * suggests pushing. Journaling externalizes a racing mind; Flow's short, warm
 * reflection models the kind self-talk many users struggle to generate alone.
 * Everything is optional and never scored or judged.
 */
import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp, todayKey } from "../state/AppContext";
import type { JournalEntry, MoodCheckin } from "../state/AppContext";
import { useUI } from "../state/ui";
import { reflectOnEntry } from "../lib/ai";
import { Button } from "../components/ui/Button";
import { Refresh, Leaf, Trash } from "../components/icons";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : Math.random().toString(36).slice(2);

const MOOD_LABELS = ["Rough", "Low", "Okay", "Good", "Great"];
const ENERGY_LABELS = ["Drained", "Low", "Steady", "Lively", "Buzzing"];

const PROMPTS = [
  "What's one thing taking up space in your head right now?",
  "What went better than expected today — even slightly?",
  "What does your body need in this moment?",
  "Name one thing you're proud of, however small.",
  "What's draining you, and what's one boundary that might help?",
  "If today could be 5% kinder to you, what would change?",
  "What's a worry you can set down until tomorrow?",
  "What's something you're looking forward to, even a little?",
  "What's one small win from today that you almost overlooked?",
  "Where did you spend energy that you'd like back tomorrow?",
  "What would 'enough' look like for the rest of today?",
  "If a friend felt how you feel now, what would you tell them?",
];

export function Reflect() {
  return (
    <div className="flex flex-col gap-8">
      <header className="text-center">
        <h1 className="font-serif-display text-4xl text-ink sm:text-5xl">Reflect</h1>
        <p className="mx-auto mt-2 max-w-md text-body">
          A quiet moment to check in. No streak to protect, no score to chase —
          just you, noticing you.
        </p>
      </header>

      <MoodCheck />
      <MoodTrend />
      <Journal />
    </div>
  );
}

// ── Mood + energy check-in ───────────────────────────────────────────────────
function Scale({
  value,
  onChange,
  labels,
}: {
  value: number;
  onChange: (v: number) => void;
  labels: string[];
}) {
  return (
    <div className="flex items-end justify-between gap-1.5">
      {labels.map((label, i) => {
        const v = i + 1;
        const active = value === v;
        return (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            aria-pressed={active}
            aria-label={label}
            className="group flex flex-1 flex-col items-center gap-1.5"
          >
            <span
              className={`h-9 w-full rounded-xl border transition-colors ${
                active
                  ? "border-sage-deep bg-sage-deep"
                  : "border-hairline bg-surface-raised/60 group-hover:bg-surface-soft"
              }`}
              style={{ opacity: active ? 1 : 0.5 + i * 0.1 }}
            />
            <span className={`text-[0.7rem] ${active ? "text-ink" : "text-muted"}`}>
              {label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function MoodCheck() {
  const { state, dispatch } = useApp();
  const today = todayKey();
  const existing = state.moods.find((m) => m.day === today) ?? null;

  const [mood, setMood] = useState(existing?.mood ?? 3);
  const [energy, setEnergy] = useState(existing?.energy ?? 3);
  const [note, setNote] = useState(existing?.note ?? "");
  const [saved, setSaved] = useState(false);

  function save() {
    const checkin: MoodCheckin = {
      id: existing?.id ?? uid(),
      day: today,
      createdAt: Date.now(),
      mood,
      energy,
      note: note.trim() || undefined,
    };
    dispatch({ type: "ADD_MOOD", checkin });
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  }

  return (
    <section className="rounded-3xl border border-hairline bg-surface-card/70 p-6 shadow-calm backdrop-blur-sm sm:p-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-serif-display text-2xl text-ink">How are you, right now?</h2>
        {existing && (
          <span className="rounded-full bg-surface-soft px-3 py-1 text-xs text-muted">
            checked in today
          </span>
        )}
      </div>

      <div className="space-y-5">
        <div>
          <p className="mb-2 text-sm font-medium text-ink">Mood</p>
          <Scale value={mood} onChange={setMood} labels={MOOD_LABELS} />
        </div>
        <div>
          <p className="mb-2 text-sm font-medium text-ink">Energy</p>
          <Scale value={energy} onChange={setEnergy} labels={ENERGY_LABELS} />
        </div>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Anything you want to name? (optional)"
          autoComplete="off"
          className="min-h-[44px] w-full rounded-2xl border border-hairline bg-surface-raised/70 px-4 py-2.5 text-sm text-ink placeholder:text-muted focus:border-sage-deep"
        />
      </div>

      <div className="mt-5 flex items-center gap-3">
        <Button onClick={save}>{existing ? "Update check-in" : "Save check-in"}</Button>
        <AnimatePresence>
          {saved && (
            <motion.span
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className="text-sm text-sage-deep"
            >
              Noted. Thank you for checking in.
            </motion.span>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}

// ── Last 7 days trend ────────────────────────────────────────────────────────
function MoodTrend() {
  const { state } = useApp();
  const days = useMemo(() => {
    const out: { day: string; label: string; mood?: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const day = d.toISOString().slice(0, 10);
      const m = state.moods.find((x) => x.day === day);
      out.push({
        day,
        label: d.toLocaleDateString(undefined, { weekday: "narrow" }),
        mood: m?.mood,
      });
    }
    return out;
  }, [state.moods]);

  const hasAny = days.some((d) => typeof d.mood === "number");
  if (!hasAny) return null;

  return (
    <section className="rounded-3xl border border-hairline bg-surface-card/50 px-6 py-5">
      <p className="mb-3 text-sm font-medium text-ink">Your last 7 days</p>
      <div className="flex items-end justify-between gap-2" style={{ height: 72 }}>
        {days.map((d) => (
          <div key={d.day} className="flex flex-1 flex-col items-center gap-1.5">
            <div className="flex h-12 w-full items-end justify-center">
              {typeof d.mood === "number" ? (
                <div
                  className="w-3 rounded-full bg-gradient-to-t from-sage to-sage-deep"
                  style={{ height: `${(d.mood / 5) * 100}%` }}
                  title={`${MOOD_LABELS[d.mood - 1]}`}
                />
              ) : (
                <div className="h-1.5 w-3 rounded-full bg-hairline" />
              )}
            </div>
            <span className="text-[0.7rem] text-muted">{d.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── Journal ──────────────────────────────────────────────────────────────────
function Journal() {
  const { state, dispatch } = useApp();
  const { openBuddy } = useUI();
  const [promptIdx, setPromptIdx] = useState(() =>
    Math.floor(Math.random() * PROMPTS.length),
  );
  const [text, setText] = useState("");
  const [askFlow, setAskFlow] = useState(true);
  const [busy, setBusy] = useState(false);

  const prompt = PROMPTS[promptIdx];

  async function save() {
    const body = text.trim();
    if (!body || busy) return;
    const entry: JournalEntry = {
      id: uid(),
      createdAt: Date.now(),
      prompt,
      text: body,
    };
    dispatch({ type: "ADD_JOURNAL", entry });
    setText("");

    if (askFlow) {
      setBusy(true);
      const { text: reflection } = await reflectOnEntry(body);
      dispatch({ type: "SET_JOURNAL_REFLECTION", id: entry.id, reflection });
      setBusy(false);
    }
    setPromptIdx((i) => (i + 1) % PROMPTS.length);
  }

  return (
    <section className="rounded-3xl border border-hairline bg-surface-card/70 p-6 shadow-calm backdrop-blur-sm sm:p-8">
      <div className="mb-3 flex items-start justify-between gap-3">
        <h2 className="font-serif-display text-2xl text-ink">Journal</h2>
        <button
          type="button"
          onClick={() => setPromptIdx((i) => (i + 1) % PROMPTS.length)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-hairline bg-surface-raised/60 px-3 py-1.5 text-xs text-body hover:bg-surface-soft"
        >
          New prompt
          <Refresh size={14} />
        </button>
      </div>
      <p className="mb-3 text-sm italic text-muted">{prompt}</p>

      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Let it out — spelling, grammar, and making sense are all optional."
        rows={5}
        className="calm-scroll w-full resize-y rounded-2xl border border-hairline bg-surface-raised/70 px-4 py-3 text-ink placeholder:text-muted focus:border-sage-deep"
      />

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <label className="flex items-center gap-2 text-sm text-body">
          <input
            type="checkbox"
            checked={askFlow}
            onChange={(e) => setAskFlow(e.target.checked)}
            className="h-4 w-4 accent-sage-deep"
          />
          Ask Flow to reflect back
        </label>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={() => openBuddy("vent")}>
            Talk it out with Flow
          </Button>
          <Button onClick={save} disabled={!text.trim() || busy}>
            {busy ? "Flow is reading…" : "Save entry"}
          </Button>
        </div>
      </div>

      {/* Past entries */}
      {state.journal.length > 0 && (
        <div className="mt-6 space-y-3">
          <p className="text-sm font-medium text-ink">Past entries</p>
          {state.journal.slice(0, 8).map((e) => (
            <JournalCard key={e.id} entry={e} onRemove={() => dispatch({ type: "REMOVE_JOURNAL", id: e.id })} />
          ))}
        </div>
      )}
    </section>
  );
}

function JournalCard({ entry, onRemove }: { entry: JournalEntry; onRemove: () => void }) {
  const [open, setOpen] = useState(false);
  const date = new Date(entry.createdAt).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
  return (
    <div className="rounded-2xl border border-hairline bg-surface-raised/50 p-4">
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="flex-1 text-left"
          aria-expanded={open}
        >
          <span className="text-xs text-muted">{date}</span>
          <p className={`mt-1 text-sm text-body ${open ? "" : "line-clamp-2"}`}>{entry.text}</p>
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Delete entry"
          className="shrink-0 rounded-full p-1.5 text-muted hover:bg-surface-soft hover:text-ink"
        >
          <Trash size={16} />
        </button>
      </div>
      {entry.reflection && (
        <div className="mt-3 flex gap-2 rounded-xl bg-sage-soft/50 px-3 py-2">
          <Leaf size={16} className="mt-0.5 shrink-0 text-sage-deep" />
          <p className="text-sm text-body">{entry.reflection}</p>
        </div>
      )}
    </div>
  );
}
