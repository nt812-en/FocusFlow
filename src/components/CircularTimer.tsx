/**
 * CircularTimer — a non-urgent countdown for time-blindness.
 *
 * NEURODIVERGENT RATIONALE:
 * Time-blindness (poor sense of elapsed/remaining time) is core to ADHD. A
 * shrinking ring makes the *abstract* passage of time *visible and physical*.
 * Crucially the ring drifts from calm SAGE → warm SAND as time passes — it
 * never turns alarm-red, because a red "running out!" cue triggers panic and
 * shutdown. The goal is gentle awareness, not pressure. One-tap preset chips
 * remove the friction of choosing a duration (decision fatigue).
 */
import { useEffect, useRef, useState } from "react";
import { useApp } from "../state/AppContext";
import type { TimerPreset } from "../state/AppContext";
import { lerpVarColor } from "../lib/tokens";
import { playChime } from "../lib/sound";
import { Chip } from "./ui/Chip";
import { Button } from "./ui/Button";

const PRESETS: TimerPreset[] = [
  { label: "15m Sprint", seconds: 15 * 60 },
  { label: "30m Dive", seconds: 30 * 60 },
  { label: "45m Deep Work", seconds: 45 * 60 },
  { label: "5m Reset", seconds: 5 * 60 },
];

const SIZE = 240;
const STROKE = 14;
const R = (SIZE - STROKE) / 2;
const CIRC = 2 * Math.PI * R;

function fmt(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function CircularTimer() {
  const { state, dispatch } = useApp();
  const { timer, settings } = state;
  const chimedRef = useRef(false);
  const [, force] = useState(0);

  // Authoritative remaining: derive from absolute endsAt while running.
  const liveRemaining =
    timer.status === "running" && timer.endsAt
      ? Math.max(0, Math.round((timer.endsAt - Date.now()) / 1000))
      : timer.remaining;

  // 1s heartbeat while running → re-render + completion handling.
  useEffect(() => {
    if (timer.status !== "running") return;
    chimedRef.current = false;
    const id = window.setInterval(() => {
      force((n) => n + 1);
      const left = timer.endsAt
        ? Math.round((timer.endsAt - Date.now()) / 1000)
        : 0;
      if (left <= 0 && !chimedRef.current) {
        chimedRef.current = true;
        dispatch({ type: "TIMER_COMPLETE" });
        if (settings.soundOn) playChime();
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [timer.status, timer.endsAt, settings.soundOn, dispatch]);

  // Persist the derived remaining when pausing happens elsewhere is handled by
  // the reducer; here we just visualize.
  const total = timer.preset.seconds;
  const elapsedFraction = total > 0 ? 1 - liveRemaining / total : 0;
  const dashoffset = CIRC * elapsedFraction;
  // Drift the ring from the calming primary accent → warm tertiary as time
  // passes, reading live theme variables so it matches the chosen palette.
  const strokeColor = lerpVarColor("--c-sage", "--c-sand-deep", elapsedFraction);

  const isRunning = timer.status === "running";
  const isPaused = timer.status === "paused";
  const isDone = timer.status === "done";

  const minutesLeft = Math.ceil(liveRemaining / 60);
  const spoken = isRunning
    ? `Focus timer running. About ${minutesLeft} minute${minutesLeft === 1 ? "" : "s"} left.`
    : isPaused
      ? "Focus timer paused."
      : isDone
        ? "Focus session complete. Nicely done."
        : "Focus timer ready.";

  return (
    <div className="flex flex-col items-center gap-6">
      {/* Preset chips — one tap starts a session */}
      <div className="flex flex-wrap justify-center gap-2" role="group" aria-label="Timer presets">
        {PRESETS.map((p) => (
          <Chip
            key={p.label}
            tone="sand"
            active={timer.preset.label === p.label && timer.status !== "idle"}
            ariaLabel={`Start a ${p.label} focus session`}
            onClick={() => dispatch({ type: "TIMER_START", preset: p })}
          >
            {p.label}
          </Chip>
        ))}
      </div>

      <div className="relative" style={{ width: SIZE, height: SIZE }}>
        <svg width={SIZE} height={SIZE} className="-rotate-90">
          {/* track */}
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            fill="none"
            stroke="rgb(var(--c-hairline))"
            strokeWidth={STROKE}
          />
          {/* progress (depletes), color drifts sage → sand */}
          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={R}
            fill="none"
            stroke={strokeColor}
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRC}
            strokeDashoffset={dashoffset}
            style={{ transition: "stroke-dashoffset 1s linear, stroke 1s linear" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="font-serif-display text-5xl tabular-nums text-ink">
            {fmt(liveRemaining)}
          </span>
          <span className="mt-1 text-sm text-muted">
            {isDone ? "complete" : timer.preset.label}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {isRunning ? (
          <Button variant="secondary" onClick={() => dispatch({ type: "TIMER_PAUSE" })}>
            Pause
          </Button>
        ) : isPaused ? (
          <Button onClick={() => dispatch({ type: "TIMER_RESUME" })}>Resume</Button>
        ) : (
          <Button onClick={() => dispatch({ type: "TIMER_START" })}>
            Start focus
          </Button>
        )}
        <Button variant="ghost" onClick={() => dispatch({ type: "TIMER_RESET" })}>
          Reset
        </Button>
      </div>

      {/* Polite, low-frequency announcements only (no per-second spam). */}
      <p className="sr-only" aria-live="polite">
        {spoken}
      </p>
    </div>
  );
}
