/**
 * Pomodoro — focus/break cycles, tuned for an ADHD attention span.
 *
 * NEURODIVERGENT RATIONALE:
 * Standard Pomodoro is one-size-fits-all; ADHD focus isn't. So intervals are
 * choosable (short bursts, classic, or long hyperfocus dives), breaks are
 * protected (rest is the point, not a reward you must earn), and the cue to
 * switch is a soft chime + colour, never an alarm. A row of round dots makes
 * invisible progress visible (time-blindness), and finished focus blocks quietly
 * credit your calm-minutes — additive, never punishing.
 */
import { useEffect, useRef, useState } from "react";
import { useApp } from "../../state/AppContext";
import { playChime } from "../../lib/sound";
import { Chip } from "../ui/Chip";
import { Button } from "../ui/Button";

type Phase = "focus" | "break" | "long";

interface Config {
  label: string;
  focus: number;
  brk: number;
  long: number;
  rounds: number;
}

const CONFIGS: Config[] = [
  { label: "Short 15/3", focus: 15, brk: 3, long: 12, rounds: 4 },
  { label: "Classic 25/5", focus: 25, brk: 5, long: 15, rounds: 4 },
  { label: "Deep 50/10", focus: 50, brk: 10, long: 25, rounds: 3 },
];

const PHASE_COPY: Record<Phase, { title: string; sub: string }> = {
  focus: { title: "Focus", sub: "One thing, gently. I'll watch the clock." },
  break: { title: "Break", sub: "Step away. Stretch, sip, breathe — you earned nothing-to-do." },
  long: { title: "Long break", sub: "A real rest. Come back when you're ready." },
};

function fmt(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function Pomodoro() {
  const { state, dispatch } = useApp();
  const [cfg, setCfg] = useState<Config>(CONFIGS[1]);
  const [phase, setPhase] = useState<Phase>("focus");
  const [round, setRound] = useState(1);
  const [running, setRunning] = useState(false);
  const [remaining, setRemaining] = useState(cfg.focus * 60);
  const endsAt = useRef<number | null>(null);

  const phaseSeconds = (p: Phase) =>
    (p === "focus" ? cfg.focus : p === "break" ? cfg.brk : cfg.long) * 60;

  // Reset visible time when config/phase changes while idle.
  useEffect(() => {
    if (!running) setRemaining(phaseSeconds(phase));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg, phase]);

  // Tick: keep `remaining` in sync from the absolute end time.
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      if (!endsAt.current) return;
      const left = Math.max(0, Math.round((endsAt.current - Date.now()) / 1000));
      setRemaining(left);
    }, 250);
    return () => window.clearInterval(id);
  }, [running]);

  // Completion is handled here (fresh closure → correct phase/round each time).
  useEffect(() => {
    if (running && remaining <= 0) advance();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remaining, running]);

  function start(p: Phase = phase) {
    setPhase(p);
    const secs = phaseSeconds(p);
    setRemaining(secs);
    endsAt.current = Date.now() + secs * 1000;
    setRunning(true);
  }

  function resume() {
    endsAt.current = Date.now() + remaining * 1000;
    setRunning(true);
  }

  function pause() {
    setRunning(false);
    endsAt.current = null;
  }

  function reset() {
    setRunning(false);
    endsAt.current = null;
    setPhase("focus");
    setRound(1);
    setRemaining(cfg.focus * 60);
  }

  function advance() {
    if (state.settings.soundOn) playChime();
    if (phase === "focus") {
      dispatch({ type: "LOG_SESSION", minutes: cfg.focus });
      const isLong = round % cfg.rounds === 0;
      start(isLong ? "long" : "break");
    } else {
      if (phase === "long") setRound(1);
      else setRound((r) => r + 1);
      start("focus");
    }
  }

  const copy = PHASE_COPY[phase];
  const total = phaseSeconds(phase);
  const pct = total ? (1 - remaining / total) * 100 : 0;

  return (
    <div className="flex flex-col items-center gap-6">
      <div className="flex flex-wrap justify-center gap-2">
        {CONFIGS.map((c) => (
          <Chip
            key={c.label}
            tone="sand"
            active={cfg.label === c.label}
            onClick={() => {
              if (running) return;
              setCfg(c);
              setPhase("focus");
              setRound(1);
            }}
          >
            {c.label}
          </Chip>
        ))}
      </div>

      <div className="text-center">
        <p className="text-sm uppercase tracking-[0.2em] text-muted">{copy.title}</p>
        <div
          className={`mt-1 font-serif-display text-6xl tabular-nums ${
            phase === "focus" ? "text-ink" : "text-sage-deep"
          }`}
        >
          {fmt(remaining)}
        </div>
      </div>

      {/* progress line */}
      <div className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-surface-soft">
        <div
          className="h-full rounded-full bg-gradient-to-r from-sage to-sage-deep transition-[width] duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>

      {/* round dots */}
      <div className="flex items-center gap-2" aria-label={`Round ${round} of ${cfg.rounds}`}>
        {Array.from({ length: cfg.rounds }).map((_, i) => (
          <span
            key={i}
            className={`h-2.5 w-2.5 rounded-full ${
              i < (round - 1) % cfg.rounds || (phase !== "focus" && i === (round - 1) % cfg.rounds)
                ? "bg-sage-deep"
                : i === (round - 1) % cfg.rounds
                  ? "bg-sage"
                  : "bg-hairline"
            }`}
          />
        ))}
      </div>

      <p className="max-w-xs text-center text-sm text-muted">{copy.sub}</p>

      <div className="flex items-center gap-3">
        {running ? (
          <Button variant="secondary" onClick={pause}>
            Pause
          </Button>
        ) : remaining < phaseSeconds(phase) ? (
          <Button onClick={resume}>Resume</Button>
        ) : (
          <Button onClick={() => start()}>Start {copy.title.toLowerCase()}</Button>
        )}
        <Button variant="ghost" onClick={advance}>
          Skip
        </Button>
        <Button variant="ghost" onClick={reset}>
          Reset
        </Button>
      </div>
    </div>
  );
}
