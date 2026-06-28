/**
 * BodyDouble — focus in quiet company with Flow.
 *
 * NEURODIVERGENT RATIONALE:
 * "Body doubling" — working alongside another presence — is one of the most
 * reliably effective ADHD strategies: a gentle social gravity that makes it
 * easier to start and to stay. Flow sits with you for a set stretch, breathing
 * calmly, with no check-ins or pressure. The point isn't surveillance; it's the
 * felt sense of "we're doing this together," which lowers the loneliness and
 * friction of starting alone.
 */
import { useEffect, useRef, useState } from "react";
import { useApp } from "../../state/AppContext";
import { useUI } from "../../state/ui";
import { playChime } from "../../lib/sound";
import { BuddyAvatar } from "../BuddyAvatar";
import { Chip } from "../ui/Chip";
import { Button } from "../ui/Button";

const DURATIONS = [15, 25, 45];

const PRESENCE = [
  "I'm right here, focusing alongside you.",
  "Still here. One thing at a time — we've got this.",
  "Doing great. No rush, just keep going gently.",
  "I'm with you. If you drift, just come back — no scolding here.",
];

function fmt(total: number): string {
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function BodyDouble() {
  const { state, dispatch } = useApp();
  const { openBuddy } = useUI();
  const [minutes, setMinutes] = useState(25);
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const [remaining, setRemaining] = useState(minutes * 60);
  const [line, setLine] = useState(0);
  const endsAt = useRef<number | null>(null);

  useEffect(() => {
    if (!running) setRemaining(minutes * 60);
  }, [minutes, running]);

  useEffect(() => {
    if (!running) return;
    dispatch({ type: "SET_BUDDY_MOOD", mood: "breathing" });
    const id = window.setInterval(() => {
      if (!endsAt.current) return;
      const left = Math.round((endsAt.current - Date.now()) / 1000);
      if (left <= 0) {
        finish();
      } else {
        setRemaining(left);
        setLine(Math.floor((minutes * 60 - left) / 300) % PRESENCE.length);
      }
    }, 500);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running]);

  function start() {
    endsAt.current = Date.now() + minutes * 60 * 1000;
    setRemaining(minutes * 60);
    setDone(false);
    setRunning(true);
  }

  function stop() {
    setRunning(false);
    endsAt.current = null;
    dispatch({ type: "SET_BUDDY_MOOD", mood: "idle" });
  }

  function finish() {
    setRunning(false);
    endsAt.current = null;
    setDone(true);
    dispatch({ type: "LOG_SESSION", minutes });
    if (state.settings.soundOn) playChime();
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-2 text-center">
        <BuddyAvatar mood="celebrating" size={84} />
        <p className="font-serif-display text-2xl text-ink">We did that together.</p>
        <p className="max-w-xs text-sm text-muted">
          {minutes} minutes of focus, side by side. However much you got done,
          showing up counts. Proud of you.
        </p>
        <div className="flex gap-3">
          <Button onClick={start}>Another round</Button>
          <Button variant="ghost" onClick={() => openBuddy("vent")}>
            Talk to Flow
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center gap-5 py-2">
      <BuddyAvatar mood={running ? "breathing" : "idle"} size={84} />

      {running ? (
        <>
          <div className="font-serif-display text-5xl tabular-nums text-ink">
            {fmt(remaining)}
          </div>
          <p className="min-h-[2.5rem] max-w-xs text-center text-sm text-sage-deep" aria-live="polite">
            {PRESENCE[line]}
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" onClick={stop}>
              End early
            </Button>
            <Button variant="ghost" onClick={() => openBuddy("refocus")}>
              I'm drifting
            </Button>
          </div>
        </>
      ) : (
        <>
          <p className="max-w-xs text-center text-sm text-muted">
            Pick a stretch and I'll focus quietly alongside you — no check-ins, no
            pressure. Just company.
          </p>
          <div className="flex gap-2">
            {DURATIONS.map((m) => (
              <Chip key={m} tone="sage" active={minutes === m} onClick={() => setMinutes(m)}>
                {m} min
              </Chip>
            ))}
          </div>
          <Button onClick={start}>Focus together</Button>
        </>
      )}
    </div>
  );
}
