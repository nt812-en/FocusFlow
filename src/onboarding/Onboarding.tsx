/**
 * Onboarding — a warm, calm, sensory-aware welcome that CUSTOMIZES the app.
 *
 * NEURODIVERGENT RATIONALE:
 * First impressions set the nervous-system baseline. Instead of dropping the
 * user into a blank productivity tool, we ask a few gentle questions — goals,
 * the one thing that's hardest, preferred working rhythm, and (critically)
 * sensory preferences. ADHD brains differ enormously in what soothes vs.
 * over-arouses them: some settle with cool sage or ocean tones, some with soft
 * lavender, some need a warm dark surface and total silence; others focus best
 * with gentle ambient sound. We let them choose — and PREVIEW the choice live —
 * so by the time they arrive, the whole app already feels like theirs. Nothing
 * is required; every field can be skipped (forced inputs are their own barrier).
 */
import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "../state/AppContext";
import type {
  ChallengeId,
  EnergyTime,
  GoalId,
  LifeContext,
  MotionPref,
  PaletteId,
  Profile,
  Settings,
  ThemeMode,
  WorkRhythm,
} from "../state/AppContext";
import { PALETTES, applyTheme } from "../lib/theme";
import {
  GOALS,
  CHALLENGES,
  RHYTHMS,
  CONTEXTS,
  contextPhrase,
  buddyGreeting,
} from "../lib/personalize";
import { Logo, LogoMark } from "../components/Logo";
import { Button } from "../components/ui/Button";
import { Check } from "../components/icons";

/** One-tap sensory presets that set palette + theme together. */
const VIBES: {
  id: string;
  label: string;
  blurb: string;
  palette: PaletteId;
  theme: ThemeMode;
}[] = [
  { id: "bright", label: "Soft & bright", blurb: "Light, airy pastels", palette: "dawn", theme: "light" },
  { id: "natural", label: "Grounded & natural", blurb: "Calm sage & cream", palette: "sage", theme: "light" },
  { id: "dark", label: "Calm & dark", blurb: "Warm charcoal & gold", palette: "midnight", theme: "dark" },
];

const ENERGY: { id: EnergyTime; label: string }[] = [
  { id: "morning", label: "Mornings" },
  { id: "afternoon", label: "Afternoons" },
  { id: "evening", label: "Evenings" },
  { id: "varies", label: "It varies" },
];

const STEP_COUNT = 6;

export function Onboarding() {
  const { state, dispatch } = useApp();
  const [step, setStep] = useState(0);

  // Draft profile
  const [name, setName] = useState(state.profile.name);
  const [goals, setGoals] = useState<GoalId[]>(state.profile.goals);
  const [challenge, setChallenge] = useState<ChallengeId | null>(
    state.profile.challenge,
  );
  const [rhythm, setRhythm] = useState<WorkRhythm>(state.profile.rhythm);
  const [energyTime, setEnergyTime] = useState<EnergyTime>(
    state.profile.energyTime,
  );
  const [context, setContext] = useState<LifeContext | null>(
    state.profile.context ?? null,
  );

  // Draft sensory settings (seeded from any existing prefs)
  const [palette, setPalette] = useState<PaletteId>(state.settings.palette);
  const [theme, setTheme] = useState<ThemeMode>(state.settings.theme);
  const [motionPref, setMotionPref] = useState<MotionPref>(state.settings.motion);
  const [textScale, setTextScale] = useState(state.settings.textScale);
  const [soundOn, setSoundOn] = useState(state.settings.soundOn);

  const draftSettings: Settings = useMemo(
    () => ({
      onboarded: false,
      theme,
      palette,
      soundOn,
      soundscape: state.settings.soundscape,
      motion: motionPref,
      textScale,
    }),
    [theme, palette, soundOn, motionPref, textScale, state.settings.soundscape],
  );

  // Live preview: the app re-tones as the user explores sensory choices.
  useEffect(() => {
    applyTheme(draftSettings);
  }, [draftSettings]);

  function toggleGoal(id: GoalId) {
    setGoals((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]));
  }

  function finish() {
    const profile: Profile = {
      name: name.trim(),
      goals,
      challenge,
      rhythm,
      energyTime,
      context,
    };
    dispatch({ type: "COMPLETE_ONBOARDING", profile, settings: draftSettings });
    dispatch({ type: "RESET_CHAT" });
    dispatch({
      type: "ADD_CHAT",
      message: { id: "greeting", role: "buddy", text: buddyGreeting(profile) },
    });
  }

  const next = () => setStep((s) => Math.min(STEP_COUNT - 1, s + 1));
  const back = () => setStep((s) => Math.max(0, s - 1));

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Ambient wash */}
      <div aria-hidden className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute -left-24 top-10 h-72 w-72 rounded-full bg-sage/30 blur-3xl" />
        <div className="absolute -right-16 top-1/3 h-72 w-72 rounded-full bg-lavender/30 blur-3xl" />
        <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-sand/30 blur-3xl" />
      </div>

      <div className="mx-auto flex min-h-screen max-w-xl flex-col px-5 py-8">
        {/* Progress */}
        <div className="mb-8 flex items-center gap-2" aria-hidden>
          {Array.from({ length: STEP_COUNT }).map((_, i) => (
            <span
              key={i}
              className={`h-1.5 flex-1 rounded-full transition-colors duration-500 ${
                i <= step ? "bg-sage-deep" : "bg-hairline"
              }`}
            />
          ))}
        </div>

        <div className="flex flex-1 flex-col">
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-1 flex-col"
            >
              {/* ── Step 0: Welcome ─────────────────────────────────────── */}
              {step === 0 && (
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 160, damping: 18 }}
                  >
                    <LogoMark size={92} />
                  </motion.div>
                  <h1 className="mt-6 font-serif-display text-4xl text-ink sm:text-5xl">
                    Welcome to FocusFlow
                  </h1>
                  <p className="mt-3 max-w-sm text-body">
                    A calm home for an ADHD mind — focus, balance, and a buddy who
                    never nags. Let's tune it to <em>your</em> brain. Two minutes,
                    no wrong answers.
                  </p>
                  <div className="mt-8 w-full max-w-xs">
                    <label
                      htmlFor="ob-name"
                      className="mb-2 block text-sm font-medium text-ink"
                    >
                      What should Flow call you? <span className="text-muted">(optional)</span>
                    </label>
                    <input
                      id="ob-name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your name or a nickname"
                      autoComplete="off"
                      className="min-h-[48px] w-full rounded-2xl border border-hairline bg-surface-raised/70 px-4 py-3 text-center text-ink placeholder:text-muted focus:border-sage-deep"
                    />
                  </div>
                </div>
              )}

              {/* ── Step 1: Goals ───────────────────────────────────────── */}
              {step === 1 && (
                <StepHead
                  title={name ? `What brings you here, ${name}?` : "What brings you here?"}
                  sub="Pick any that fit. This shapes what we put front and center."
                >
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {GOALS.map((g) => (
                      <SelectCard
                        key={g.id}
                        active={goals.includes(g.id)}
                        onClick={() => toggleGoal(g.id)}
                        multi
                      >
                        <g.icon size={20} className="shrink-0 text-sage-deep" />
                        <span className="text-sm font-medium text-ink">{g.label}</span>
                      </SelectCard>
                    ))}
                  </div>

                  <p className="mb-2 mt-6 text-sm font-medium text-ink">
                    And where will Flow help most?{" "}
                    <span className="font-normal text-muted">(optional)</span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {CONTEXTS.map((c) => (
                      <Pill
                        key={c.id}
                        active={context === c.id}
                        onClick={() => setContext(context === c.id ? null : c.id)}
                      >
                        {c.label}
                      </Pill>
                    ))}
                  </div>
                </StepHead>
              )}

              {/* ── Step 2: Challenge ───────────────────────────────────── */}
              {step === 2 && (
                <StepHead
                  title="What's the hardest part?"
                  sub="The one thing that trips you up most. We'll lead with the antidote."
                >
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                    {CHALLENGES.map((c) => (
                      <SelectCard
                        key={c.id}
                        active={challenge === c.id}
                        onClick={() => setChallenge(c.id)}
                      >
                        <span className="flex flex-col">
                          <span className="text-sm font-medium text-ink">{c.label}</span>
                          <span className="text-xs text-muted">{c.blurb}</span>
                        </span>
                      </SelectCard>
                    ))}
                  </div>
                </StepHead>
              )}

              {/* ── Step 3: Work style ──────────────────────────────────── */}
              {step === 3 && (
                <StepHead
                  title="How do you like to work?"
                  sub="We'll set your default focus block to match — change it anytime."
                >
                  <div className="flex flex-col gap-2.5">
                    {RHYTHMS.map((r) => (
                      <SelectCard
                        key={r.id}
                        active={rhythm === r.id}
                        onClick={() => setRhythm(r.id)}
                      >
                        <span className="flex flex-col">
                          <span className="text-sm font-medium text-ink">{r.label}</span>
                          <span className="text-xs text-muted">{r.blurb}</span>
                        </span>
                      </SelectCard>
                    ))}
                  </div>

                  <p className="mb-2 mt-6 text-sm font-medium text-ink">
                    When's your energy usually best?
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {ENERGY.map((e) => (
                      <Pill
                        key={e.id}
                        active={energyTime === e.id}
                        onClick={() => setEnergyTime(e.id)}
                      >
                        {e.label}
                      </Pill>
                    ))}
                  </div>
                </StepHead>
              )}

              {/* ── Step 4: Sensory ─────────────────────────────────────── */}
              {step === 4 && (
                <StepHead
                  title="Make it feel right"
                  sub="Colour, light, motion and sound change everything for a sensitive nervous system. This previews live."
                >
                  {/* One-tap vibe presets (set palette + theme together) */}
                  <p className="mb-2 text-sm font-medium text-ink">How should it feel?</p>
                  <div className="mb-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {VIBES.map((v) => {
                      const active = palette === v.palette && theme === v.theme;
                      return (
                        <button
                          key={v.id}
                          type="button"
                          onClick={() => {
                            setPalette(v.palette);
                            setTheme(v.theme);
                          }}
                          aria-pressed={active}
                          className={`flex flex-col gap-0.5 rounded-2xl border px-4 py-3 text-left transition-colors ${
                            active
                              ? "border-sage-deep bg-sage-soft/60"
                              : "border-hairline bg-surface-raised/60 hover:bg-surface-soft"
                          }`}
                        >
                          <span className="text-sm font-medium text-ink">{v.label}</span>
                          <span className="text-xs text-muted">{v.blurb}</span>
                        </button>
                      );
                    })}
                  </div>

                  {/* Palette */}
                  <p className="mb-2 text-sm font-medium text-ink">Or fine-tune the colour</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {PALETTES.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => setPalette(p.id)}
                        aria-pressed={palette === p.id}
                        className={`flex flex-col gap-2 rounded-2xl border p-3 text-left transition-colors ${
                          palette === p.id
                            ? "border-sage-deep bg-surface-soft"
                            : "border-hairline bg-surface-raised/60 hover:bg-surface-soft"
                        }`}
                      >
                        <span className="flex gap-1.5">
                          {p.swatch.map((c) => (
                            <span
                              key={c}
                              className="h-5 w-5 rounded-full"
                              style={{ background: c }}
                            />
                          ))}
                        </span>
                        <span className="text-sm font-medium text-ink">{p.label}</span>
                        <span className="text-xs leading-snug text-muted">{p.blurb}</span>
                      </button>
                    ))}
                  </div>

                  {/* Light / dark */}
                  <div className="mt-5 grid grid-cols-2 gap-2.5">
                    <Toggle2
                      label="Light & airy"
                      active={theme === "light"}
                      onClick={() => setTheme("light")}
                    />
                    <Toggle2
                      label="Warm & dark"
                      active={theme === "dark"}
                      onClick={() => setTheme("dark")}
                    />
                  </div>

                  {/* Motion + text + sound */}
                  <div className="mt-5 space-y-3">
                    <Row label="Motion" hint="Gentle animation, or hold things still.">
                      <Pill active={motionPref !== "reduced"} onClick={() => setMotionPref("system")}>
                        Gentle
                      </Pill>
                      <Pill active={motionPref === "reduced"} onClick={() => setMotionPref("reduced")}>
                        Calm & still
                      </Pill>
                    </Row>
                    <Row label="Text size" hint="Bump it up if dense text is tiring.">
                      <Pill active={textScale === "default"} onClick={() => setTextScale("default")}>
                        Default
                      </Pill>
                      <Pill active={textScale === "large"} onClick={() => setTextScale("large")}>
                        Larger
                      </Pill>
                    </Row>
                    <Row label="Sound" hint="Ambient texture helps some, overwhelms others.">
                      <Pill active={!soundOn} onClick={() => setSoundOn(false)}>
                        Silence
                      </Pill>
                      <Pill active={soundOn} onClick={() => setSoundOn(true)}>
                        Gentle ambient
                      </Pill>
                    </Row>
                  </div>
                </StepHead>
              )}

              {/* ── Step 5: Summary ─────────────────────────────────────── */}
              {step === 5 && (
                <div className="flex flex-1 flex-col items-center justify-center text-center">
                  <motion.div
                    initial={{ scale: 0.85, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: "spring", stiffness: 160, damping: 18 }}
                  >
                    <Logo size={56} tagline wordmarkClass="text-3xl" />
                  </motion.div>
                  <h1 className="mt-7 font-serif-display text-3xl text-ink sm:text-4xl">
                    {name ? `You're all set, ${name}.` : "You're all set."}
                  </h1>
                  <p className="mt-3 max-w-sm text-body">
                    Your space is tuned to you. Flow already knows where to start —
                    and remembers, so you never have to set this up again.
                  </p>
                  <ul className="mt-6 space-y-2 text-left text-sm text-body">
                    {goals.length > 0 && (
                      <SummaryLine>
                        Front-and-centre for {goals.length} goal
                        {goals.length > 1 ? "s" : ""} you chose
                      </SummaryLine>
                    )}
                    {context && (
                      <SummaryLine>Here for {contextPhrase(context)}</SummaryLine>
                    )}
                    <SummaryLine>
                      Focus blocks sized for {rhythm === "short" ? "short bursts" : rhythm === "long" ? "deep dives" : "balanced sessions"}
                    </SummaryLine>
                    <SummaryLine>
                      {PALETTES.find((p) => p.id === palette)?.label} ·{" "}
                      {theme === "dark" ? "warm dark" : "light"} ·{" "}
                      {soundOn ? "ambient sound" : "silence"}
                    </SummaryLine>
                  </ul>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Footer nav */}
        <div className="mt-8 flex items-center justify-between gap-3">
          {step > 0 ? (
            <Button variant="ghost" onClick={back}>
              Back
            </Button>
          ) : (
            <span />
          )}
          {step < STEP_COUNT - 1 ? (
            <Button onClick={next}>
              {step === 0 ? "Let's begin" : "Continue"}
            </Button>
          ) : (
            <Button onClick={finish}>Enter FocusFlow</Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Small presentational helpers ─────────────────────────────────────────────
function StepHead({
  title,
  sub,
  children,
}: {
  title: string;
  sub: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <h1 className="font-serif-display text-3xl text-ink sm:text-4xl">{title}</h1>
      <p className="mt-2 max-w-md text-sm text-body">{sub}</p>
      <div className="mt-6">{children}</div>
    </div>
  );
}

function SelectCard({
  active,
  onClick,
  multi = false,
  children,
}: {
  active: boolean;
  onClick: () => void;
  multi?: boolean;
  children: React.ReactNode;
}) {
  return (
    <motion.button
      type="button"
      onClick={onClick}
      whileTap={{ scale: 0.98 }}
      aria-pressed={active}
      className={`flex items-center gap-3 rounded-2xl border px-4 py-3.5 text-left transition-colors ${
        active
          ? "border-sage-deep bg-sage-soft/60"
          : "border-hairline bg-surface-raised/60 hover:bg-surface-soft"
      }`}
    >
      <span
        aria-hidden
        className={`flex h-5 w-5 shrink-0 items-center justify-center ${
          multi ? "rounded-md" : "rounded-full"
        } border-2 ${
          active ? "border-sage-deep bg-sage-deep text-on-accent" : "border-hairline"
        }`}
      >
        {active && (
          <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        )}
      </span>
      {children}
    </motion.button>
  );
}

function Pill({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[40px] rounded-full border px-4 py-1.5 text-sm font-medium transition-colors ${
        active
          ? "border-sage-deep bg-sage-deep text-on-accent"
          : "border-hairline bg-surface-raised/60 text-body hover:bg-surface-soft"
      }`}
    >
      {children}
    </button>
  );
}

function Toggle2({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`min-h-[48px] rounded-2xl border px-4 text-sm font-medium transition-colors ${
        active
          ? "border-sage-deep bg-surface-soft text-ink"
          : "border-hairline bg-surface-raised/60 text-body hover:bg-surface-soft"
      }`}
    >
      {label}
    </button>
  );
}

function Row({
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
      <div className="flex gap-2">{children}</div>
    </div>
  );
}

function SummaryLine({ children }: { children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      <Check size={16} className="mt-0.5 shrink-0 text-sage-deep" />
      <span>{children}</span>
    </li>
  );
}
