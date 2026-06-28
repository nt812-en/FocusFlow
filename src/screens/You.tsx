/**
 * You — profile + the sensory control room.
 *
 * NEURODIVERGENT RATIONALE:
 * Needs change by the hour and by the season, so every onboarding choice must be
 * reversible in one obvious place. Customization (colour, light, motion, text
 * size, sound) is itself an accessibility accommodation for ADHD — being able to
 * retune the environment on demand keeps the app usable on a bad sensory day.
 * Data stays on-device; the user can wipe everything, no questions asked.
 */
import { useState } from "react";
import { useApp } from "../state/AppContext";
import type {
  MotionPref,
  PaletteId,
  Settings,
  TextScale,
  ThemeMode,
} from "../state/AppContext";
import { PALETTES } from "../lib/theme";
import { CHALLENGES, GOALS, RHYTHMS } from "../lib/personalize";
import { Logo } from "../components/Logo";

export function You() {
  const { state, dispatch } = useApp();
  const { profile, settings } = state;
  const [confirmReset, setConfirmReset] = useState(false);

  const set = (s: Partial<Settings>) =>
    dispatch({ type: "UPDATE_SETTINGS", settings: s });

  const challengeLabel = CHALLENGES.find((c) => c.id === profile.challenge)?.label;
  const rhythmLabel = RHYTHMS.find((r) => r.id === profile.rhythm)?.label;
  const goalLabels = GOALS.filter((g) => profile.goals.includes(g.id)).map((g) => g.label);

  function resetEverything() {
    try {
      window.localStorage.removeItem("focusflow:v2");
    } catch {
      /* ignore */
    }
    window.location.reload();
  }

  return (
    <div className="flex flex-col gap-8">
      <header className="text-center">
        <div className="flex justify-center">
          <Logo size={48} tagline wordmarkClass="text-3xl" />
        </div>
        {profile.name && (
          <p className="mt-4 text-body">
            Hi {profile.name} — this space is yours to tune.
          </p>
        )}
      </header>

      {/* Profile summary */}
      <Section title="Your setup">
        <div className="space-y-2 text-sm text-body">
          {goalLabels.length > 0 && (
            <Line label="Goals" value={goalLabels.join(", ")} />
          )}
          {challengeLabel && <Line label="Hardest part" value={challengeLabel} />}
          {rhythmLabel && <Line label="Work rhythm" value={rhythmLabel} />}
        </div>
        <button
          type="button"
          onClick={() => set({ onboarded: false })}
          className="mt-4 rounded-full border border-hairline bg-surface-raised/60 px-4 py-2 text-sm font-medium text-ink hover:bg-surface-soft"
        >
          Redo my setup
        </button>
      </Section>

      {/* Appearance */}
      <Section title="Colour mood">
        <div className="grid grid-cols-2 gap-2.5">
          {PALETTES.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => set({ palette: p.id as PaletteId })}
              aria-pressed={settings.palette === p.id}
              className={`flex flex-col gap-2 rounded-2xl border p-3 text-left transition-colors ${
                settings.palette === p.id
                  ? "border-sage-deep bg-surface-soft"
                  : "border-hairline bg-surface-raised/60 hover:bg-surface-soft"
              }`}
            >
              <span className="flex gap-1.5">
                {p.swatch.map((c) => (
                  <span key={c} className="h-5 w-5 rounded-full" style={{ background: c }} />
                ))}
              </span>
              <span className="text-sm font-medium text-ink">{p.label}</span>
            </button>
          ))}
        </div>
      </Section>

      <Section title="Light & motion">
        <div className="space-y-3">
          <Control label="Theme" hint="Warm dark cuts blue-light glare at night.">
            <Seg<ThemeMode>
              value={settings.theme}
              onChange={(v) => set({ theme: v })}
              options={[
                ["light", "Light"],
                ["dark", "Dark"],
              ]}
            />
          </Control>
          <Control label="Motion" hint="Hold animations still if they distract.">
            <Seg<MotionPref>
              value={settings.motion === "reduced" ? "reduced" : "system"}
              onChange={(v) => set({ motion: v })}
              options={[
                ["system", "Gentle"],
                ["reduced", "Still"],
              ]}
            />
          </Control>
          <Control label="Text size" hint="Larger text eases visual fatigue.">
            <Seg<TextScale>
              value={settings.textScale}
              onChange={(v) => set({ textScale: v })}
              options={[
                ["default", "Default"],
                ["large", "Large"],
              ]}
            />
          </Control>
          <Control label="Ambient sound" hint="Quiet background texture, opt-in.">
            <Seg<boolean>
              value={settings.soundOn}
              onChange={(v) => set({ soundOn: v })}
              options={[
                [false, "Off"],
                [true, "On"],
              ]}
            />
          </Control>
        </div>
      </Section>

      {/* Data */}
      <Section title="Your data">
        <p className="text-sm text-body">
          Everything you do here stays on this device — no account, no servers,
          no tracking. The AI features call NVIDIA NIM only when you use them.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="mt-4 rounded-full border border-hairline px-4 py-2 text-sm font-medium text-body hover:bg-surface-soft"
          >
            Reset everything
          </button>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <span className="text-sm text-ink">This clears all your data. Sure?</span>
            <button
              type="button"
              onClick={resetEverything}
              className="rounded-full bg-sand-deep px-4 py-2 text-sm font-medium text-on-accent"
            >
              Yes, reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-full border border-hairline px-4 py-2 text-sm text-body hover:bg-surface-soft"
            >
              Keep my data
            </button>
          </div>
        )}
      </Section>

      <p className="text-center text-xs text-muted">
        FocusFlow · made calm, on purpose · your data stays on this device.
      </p>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-hairline bg-surface-card/60 p-6 backdrop-blur-sm">
      <h2 className="mb-4 font-serif-display text-2xl text-ink">{title}</h2>
      {children}
    </section>
  );
}

function Line({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-muted">{label}</span>
      <span className="text-right text-ink">{value}</span>
    </div>
  );
}

function Control({
  label,
  hint,
  children,
}: {
  label: string;
  hint: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-2xl border border-hairline bg-surface-raised/40 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="text-sm font-medium text-ink">{label}</p>
        <p className="text-xs text-muted">{hint}</p>
      </div>
      {children}
    </div>
  );
}

function Seg<T extends string | boolean>({
  value,
  onChange,
  options,
}: {
  value: T;
  onChange: (v: T) => void;
  options: [T, string][];
}) {
  return (
    <div className="flex gap-1 rounded-full border border-hairline bg-surface-soft/60 p-1">
      {options.map(([v, label]) => (
        <button
          key={String(v)}
          type="button"
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className={`min-h-[36px] rounded-full px-4 text-sm font-medium transition-colors ${
            value === v ? "bg-sage-deep text-on-accent" : "text-body hover:bg-surface-soft"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
