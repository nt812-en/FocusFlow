/**
 * personalize.ts — turns the onboarding profile into a CUSTOMIZED plan.
 *
 * NEURODIVERGENT RATIONALE:
 * A blank app is a decision tax. By asking a few gentle questions once, we can
 * pre-decide a sensible starting routine: which tool to open first, how long a
 * focus block should be, and a short ordered "flow for today" tuned to the
 * user's stated challenge and goals. The plan is a SUGGESTION, never a
 * prescription — everything stays optional and editable. This is the difference
 * between a generic to-do list and a companion that already knows your brain.
 */
import type { ComponentType } from "react";
import type {
  ChallengeId,
  GoalId,
  LifeContext,
  Profile,
  TimerPreset,
  WorkRhythm,
} from "../state/AppContext";
import type { NavIntent } from "./nav";
import type { IconProps } from "../components/icons";
import { Target, Leaf, Sunrise, Sparkle, Moon, Journal } from "../components/icons";

type IconType = ComponentType<IconProps>;

// ── Copy banks for the choice screens (kept here so UI stays declarative) ────
export const GOALS: { id: GoalId; label: string; icon: IconType }[] = [
  { id: "focus", label: "Focus & get things done", icon: Target },
  { id: "calm", label: "Feel calmer, less overwhelmed", icon: Leaf },
  { id: "routine", label: "Build gentle routines", icon: Sunrise },
  { id: "motivation", label: "Stay motivated", icon: Sparkle },
  { id: "sleep", label: "Wind down & sleep better", icon: Moon },
  { id: "reflect", label: "Reflect & understand myself", icon: Journal },
];

export const CHALLENGES: { id: ChallengeId; label: string; blurb: string }[] = [
  { id: "starting", label: "Getting started", blurb: "Tasks feel like a wall." },
  { id: "finishing", label: "Finishing things", blurb: "I start, then drift off." },
  { id: "time", label: "Time slipping away", blurb: "Time blindness is real." },
  { id: "overwhelm", label: "Overwhelm", blurb: "Too much, all at once." },
  { id: "distraction", label: "Distraction", blurb: "My focus wanders fast." },
  { id: "consistency", label: "Staying consistent", blurb: "Streaks never stick." },
];

export const RHYTHMS: { id: WorkRhythm; label: string; blurb: string }[] = [
  { id: "short", label: "Short bursts", blurb: "Quick 15-minute sprints." },
  { id: "long", label: "Deep dives", blurb: "Long, immersive sessions." },
  { id: "flexible", label: "It depends", blurb: "Balanced 25-minute blocks." },
];

/** Where Flow helps most — keeps the app from feeling "for students" only. */
export const CONTEXTS: { id: LifeContext; label: string }[] = [
  { id: "work", label: "Work & deadlines" },
  { id: "study", label: "Studying & learning" },
  { id: "home", label: "Home & daily life" },
  { id: "creative", label: "Creative projects" },
  { id: "overwhelm", label: "Managing overwhelm" },
];

/** A short, human phrase for the chosen context (used in copy). */
export function contextPhrase(context: LifeContext | null | undefined): string {
  switch (context) {
    case "work":
      return "work";
    case "study":
      return "studying";
    case "home":
      return "everyday life";
    case "creative":
      return "creative work";
    case "overwhelm":
      return "the overwhelming days";
    default:
      return "whatever's on your plate";
  }
}

// ── Derived recommendations ──────────────────────────────────────────────────
export function recommendedPreset(rhythm: WorkRhythm): TimerPreset {
  switch (rhythm) {
    case "short":
      return { label: "15m Sprint", seconds: 15 * 60 };
    case "long":
      return { label: "45m Deep Work", seconds: 45 * 60 };
    default:
      return { label: "25m Focus", seconds: 25 * 60 };
  }
}

export interface PlanCard {
  id: string;
  title: string;
  blurb: string;
  actionLabel: string;
  intent: NavIntent;
  tone: "sage" | "lavender" | "sand";
}

const CARD_LIBRARY: Record<string, PlanCard> = {
  breathe: {
    id: "breathe",
    title: "Settle with a breath",
    blurb: "A slow 4-7-8 breath to down-shift before anything else.",
    actionLabel: "Breathe",
    intent: { tab: "today", focus: "breathe" },
    tone: "sage",
  },
  plan: {
    id: "plan",
    title: "Shrink the first task",
    blurb: "Name what feels too big — Flow finds the tiny first step.",
    actionLabel: "Break it down",
    intent: { tab: "today", focus: "plan" },
    tone: "lavender",
  },
  timer: {
    id: "timer",
    title: "Make time visible",
    blurb: "A calm, no-alarm timer so time stops slipping away.",
    actionLabel: "Start a focus block",
    intent: { tab: "today", focus: "timer" },
    tone: "sand",
  },
  braindump: {
    id: "braindump",
    title: "Empty your head",
    blurb: "Dump every loose thought, then let Flow sort the noise.",
    actionLabel: "Brain dump",
    intent: { tab: "explore", tool: "braindump" },
    tone: "lavender",
  },
  bodydouble: {
    id: "bodydouble",
    title: "Don't focus alone",
    blurb: "Start a body-double session with Flow quietly alongside you.",
    actionLabel: "Focus together",
    intent: { tab: "explore", tool: "bodydouble" },
    tone: "sage",
  },
  pomodoro: {
    id: "pomodoro",
    title: "Sprint, then rest",
    blurb: "Pomodoro cycles tuned for an ADHD attention span.",
    actionLabel: "Open Pomodoro",
    intent: { tab: "explore", tool: "pomodoro" },
    tone: "sand",
  },
  grounding: {
    id: "grounding",
    title: "Come back to now",
    blurb: "A 5-4-3-2-1 senses reset when your mind is racing.",
    actionLabel: "Ground myself",
    intent: { tab: "explore", tool: "grounding" },
    tone: "sage",
  },
  reflect: {
    id: "reflect",
    title: "Check in with yourself",
    blurb: "A 10-second mood read and a line in your journal.",
    actionLabel: "Reflect",
    intent: { tab: "reflect" },
    tone: "lavender",
  },
  winddown: {
    id: "winddown",
    title: "Wind down for sleep",
    blurb: "Dim, slow your breath, and let the day go.",
    actionLabel: "Begin wind-down",
    intent: { tab: "today", focus: "breathe" },
    tone: "lavender",
  },
};

/** The 3–4 cards that lead the Today screen, ordered for this profile. */
export function planCards(profile: Profile): PlanCard[] {
  const ids: string[] = [];
  const push = (id: string) => {
    if (!ids.includes(id) && CARD_LIBRARY[id]) ids.push(id);
  };

  // Lead with the antidote to the user's biggest challenge.
  switch (profile.challenge) {
    case "starting":
      push("plan");
      push("timer");
      break;
    case "finishing":
      push("pomodoro");
      push("plan");
      break;
    case "time":
      push("timer");
      push("pomodoro");
      break;
    case "overwhelm":
      push("breathe");
      push("braindump");
      push("plan");
      break;
    case "distraction":
      push("bodydouble");
      push("timer");
      break;
    case "consistency":
      push("reflect");
      push("plan");
      break;
    default:
      push("plan");
      push("timer");
  }

  // Layer in goals.
  if (profile.goals.includes("calm")) push("breathe");
  if (profile.goals.includes("calm")) push("grounding");
  if (profile.goals.includes("reflect")) push("reflect");
  if (profile.goals.includes("sleep")) push("winddown");
  if (profile.goals.includes("focus")) push("timer");
  if (profile.goals.includes("routine")) push("reflect");

  // Always offer a planning entry point.
  push("plan");

  return ids.slice(0, 4).map((id) => CARD_LIBRARY[id]);
}

/** Flow's personalized first words after onboarding. */
export function buddyGreeting(profile: Profile): string {
  const name = profile.name.trim();
  const hi = name ? `Hi ${name}` : "Hi";
  const challenge = CHALLENGES.find((c) => c.id === profile.challenge);
  const tail = challenge
    ? ` You told me ${challenge.label.toLowerCase()} is the tricky part — we'll work with that, gently.`
    : "";
  return `${hi}, I'm Flow. I'll be right here whenever a task feels heavy.${tail} No pressure, ever — we go one small step at a time.`;
}
