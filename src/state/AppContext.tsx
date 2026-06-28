/**
 * AppContext.tsx — single source of truth for FocusFlow.
 *
 * NEURODIVERGENT RATIONALE:
 * One reducer + one persisted state tree keeps the mental model small and
 * predictable. Predictability is calming: the app behaves the same way every
 * time, nothing silently disappears, and a refresh restores the exact prior
 * state (see usePersistentState). The timer is stored as an ABSOLUTE end
 * timestamp, so "20 minutes left" stays true even if the tab was backgrounded
 * or the page reloaded — directly addressing time-blindness.
 *
 * The tree also holds the user's PROFILE and SENSORY SETTINGS gathered at
 * onboarding (theme palette, motion, sound, text size, working rhythm). Because
 * those preferences shape every surface, persisting them here means the whole
 * app greets a returning user already tuned to their brain.
 */
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useReducer,
} from "react";
import type { ReactNode } from "react";
import { usePersistentState } from "./usePersistentState";

// ── Tasks ────────────────────────────────────────────────────────────────────
export interface MicroStep {
  id: string;
  text: string;
  done: boolean;
}

export interface Task {
  id: string;
  title: string;
  steps: MicroStep[];
  createdAt: number;
}

// ── Timer ────────────────────────────────────────────────────────────────────
export type TimerStatus = "idle" | "running" | "paused" | "done";

export interface TimerPreset {
  label: string;
  seconds: number;
}

export interface TimerState {
  status: TimerStatus;
  preset: TimerPreset;
  /** Absolute epoch ms when the timer will finish (null when idle). */
  endsAt: number | null;
  /** Seconds remaining (authoritative when paused / idle). */
  remaining: number;
}

// ── Profile (gathered at onboarding) ─────────────────────────────────────────
export type GoalId =
  | "focus"
  | "calm"
  | "routine"
  | "motivation"
  | "sleep"
  | "reflect";

export type ChallengeId =
  | "starting"
  | "finishing"
  | "time"
  | "overwhelm"
  | "distraction"
  | "consistency";

export type WorkRhythm = "short" | "long" | "flexible";
export type EnergyTime = "morning" | "afternoon" | "evening" | "varies";

/** Where Flow helps most — flavors copy so the app isn't framed as "for students". */
export type LifeContext =
  | "work"
  | "study"
  | "home"
  | "creative"
  | "overwhelm";

export interface Profile {
  name: string;
  goals: GoalId[];
  challenge: ChallengeId | null;
  rhythm: WorkRhythm;
  energyTime: EnergyTime;
  /** Optional life context gathered at onboarding (may be absent on old saves). */
  context?: LifeContext | null;
}

// ── Sensory settings ─────────────────────────────────────────────────────────
export type ThemeMode = "light" | "dark";
/** Research-backed calming palettes (soft blues/greens/muted tones) + a warm
 *  near-black "Midnight" for night owls and low-light focus. */
export type PaletteId = "sage" | "coastal" | "lavender" | "dawn" | "midnight";
export type SoundscapeId = "ambient" | "brown" | "rain";
export type MotionPref = "system" | "reduced" | "full";
export type TextScale = "default" | "large";

export interface Settings {
  onboarded: boolean;
  theme: ThemeMode;
  palette: PaletteId;
  soundOn: boolean;
  soundscape: SoundscapeId;
  motion: MotionPref;
  textScale: TextScale;
}

// ── Wellness logs ────────────────────────────────────────────────────────────
export interface JournalEntry {
  id: string;
  createdAt: number;
  prompt?: string;
  text: string;
  /** Flow's gentle AI reflection, added asynchronously. */
  reflection?: string;
}

export interface MoodCheckin {
  id: string;
  day: string; // YYYY-MM-DD
  createdAt: number;
  mood: number; // 1–5
  energy: number; // 1–5
  note?: string;
}

// ── Stats & buddy ────────────────────────────────────────────────────────────
export interface Stats {
  streak: number;
  lastActiveDay: string | null; // YYYY-MM-DD
  sessionsDone: number;
  stepsDone: number;
  focusMinutes: number;
}

export type BuddyMood = "idle" | "breathing" | "glowing" | "celebrating";

export type BuddyModeId = "coach" | "vent" | "refocus" | "reframe" | "plan";

export interface ChatMessage {
  id: string;
  role: "user" | "buddy";
  text: string;
}

export interface AppState {
  profile: Profile;
  settings: Settings;
  tasks: Task[];
  activeTaskId: string | null;
  timer: TimerState;
  journal: JournalEntry[];
  moods: MoodCheckin[];
  stats: Stats;
  buddyMood: BuddyMood;
  chat: ChatMessage[];
}

// ── Defaults ─────────────────────────────────────────────────────────────────
const DEFAULT_PRESET: TimerPreset = { label: "15m Sprint", seconds: 15 * 60 };

const prefersDark =
  typeof window !== "undefined" &&
  window.matchMedia?.("(prefers-color-scheme: dark)").matches;

const initialProfile: Profile = {
  name: "",
  goals: [],
  challenge: null,
  rhythm: "flexible",
  energyTime: "varies",
};

const initialSettings: Settings = {
  onboarded: false,
  theme: prefersDark ? "dark" : "light",
  palette: "sage",
  soundOn: false,
  soundscape: "ambient",
  motion: "system",
  textScale: "default",
};

const initialState: AppState = {
  profile: initialProfile,
  settings: initialSettings,
  tasks: [],
  activeTaskId: null,
  timer: {
    status: "idle",
    preset: DEFAULT_PRESET,
    endsAt: null,
    remaining: DEFAULT_PRESET.seconds,
  },
  journal: [],
  moods: [],
  stats: {
    streak: 0,
    lastActiveDay: null,
    sessionsDone: 0,
    stepsDone: 0,
    focusMinutes: 0,
  },
  buddyMood: "idle",
  chat: [
    {
      id: "welcome",
      role: "buddy",
      text: "Hi, I'm Flow. No pressure here — pick one small thing and we'll start together.",
    },
  ],
};

// ── Actions ──────────────────────────────────────────────────────────────────
export type Action =
  | { type: "ADD_TASK"; task: Task }
  | { type: "SET_TASK_STEPS"; taskId: string; steps: MicroStep[] }
  | { type: "SET_ACTIVE_TASK"; id: string | null }
  | { type: "TOGGLE_STEP"; taskId: string; stepId: string }
  | { type: "REMOVE_TASK"; id: string }
  | { type: "TIMER_START"; preset?: TimerPreset }
  | { type: "TIMER_PAUSE" }
  | { type: "TIMER_RESUME" }
  | { type: "TIMER_RESET" }
  | { type: "TIMER_SET_REMAINING"; remaining: number }
  | { type: "TIMER_COMPLETE" }
  | { type: "LOG_SESSION"; minutes: number }
  | { type: "UPDATE_SETTINGS"; settings: Partial<Settings> }
  | { type: "SET_PROFILE"; profile: Partial<Profile> }
  | { type: "COMPLETE_ONBOARDING"; profile: Profile; settings: Partial<Settings> }
  | { type: "ADD_JOURNAL"; entry: JournalEntry }
  | { type: "SET_JOURNAL_REFLECTION"; id: string; reflection: string }
  | { type: "REMOVE_JOURNAL"; id: string }
  | { type: "ADD_MOOD"; checkin: MoodCheckin }
  | { type: "SET_BUDDY_MOOD"; mood: BuddyMood }
  | { type: "ADD_CHAT"; message: ChatMessage }
  | { type: "RESET_CHAT" };

// ── Helpers ──────────────────────────────────────────────────────────────────
export const todayKey = (): string => new Date().toISOString().slice(0, 10);

function daysBetween(a: string, b: string): number {
  const da = new Date(a + "T00:00:00").getTime();
  const db = new Date(b + "T00:00:00").getTime();
  return Math.round((db - da) / 86_400_000);
}

/**
 * Update the day streak gently. A missed day resets to 1 (a fresh start), never
 * a guilt-laden zero — non-punishing by design. ANY act of self-care (a step,
 * a focus session, a check-in, a journal entry) counts as "showing up."
 */
function touchStreak(stats: Stats): Stats {
  const today = todayKey();
  if (stats.lastActiveDay === today) return stats;
  let streak = 1;
  if (stats.lastActiveDay) {
    const gap = daysBetween(stats.lastActiveDay, today);
    streak = gap === 1 ? stats.streak + 1 : 1;
  }
  return { ...stats, streak, lastActiveDay: today };
}

// ── Reducer ──────────────────────────────────────────────────────────────────
export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "ADD_TASK":
      return {
        ...state,
        tasks: [action.task, ...state.tasks],
        activeTaskId: action.task.id,
      };

    case "SET_TASK_STEPS":
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.taskId ? { ...t, steps: action.steps } : t,
        ),
      };

    case "SET_ACTIVE_TASK":
      return { ...state, activeTaskId: action.id };

    case "TOGGLE_STEP": {
      let becameDone = false;
      const tasks = state.tasks.map((t) => {
        if (t.id !== action.taskId) return t;
        return {
          ...t,
          steps: t.steps.map((s) => {
            if (s.id !== action.stepId) return s;
            becameDone = !s.done;
            return { ...s, done: !s.done };
          }),
        };
      });
      const stats = becameDone
        ? touchStreak({ ...state.stats, stepsDone: state.stats.stepsDone + 1 })
        : state.stats;
      return {
        ...state,
        tasks,
        stats,
        buddyMood: becameDone ? "celebrating" : state.buddyMood,
      };
    }

    case "REMOVE_TASK":
      return {
        ...state,
        tasks: state.tasks.filter((t) => t.id !== action.id),
        activeTaskId:
          state.activeTaskId === action.id ? null : state.activeTaskId,
      };

    case "TIMER_START": {
      const preset = action.preset ?? state.timer.preset;
      return {
        ...state,
        timer: {
          status: "running",
          preset,
          remaining: preset.seconds,
          endsAt: Date.now() + preset.seconds * 1000,
        },
      };
    }

    case "TIMER_PAUSE":
      if (state.timer.status !== "running") return state;
      return {
        ...state,
        timer: {
          ...state.timer,
          status: "paused",
          remaining: state.timer.endsAt
            ? Math.max(0, Math.round((state.timer.endsAt - Date.now()) / 1000))
            : state.timer.remaining,
          endsAt: null,
        },
      };

    case "TIMER_RESUME":
      if (state.timer.status !== "paused") return state;
      return {
        ...state,
        timer: {
          ...state.timer,
          status: "running",
          endsAt: Date.now() + state.timer.remaining * 1000,
        },
      };

    case "TIMER_RESET":
      return {
        ...state,
        timer: {
          status: "idle",
          preset: state.timer.preset,
          remaining: state.timer.preset.seconds,
          endsAt: null,
        },
      };

    case "TIMER_SET_REMAINING":
      return {
        ...state,
        timer: { ...state.timer, remaining: Math.max(0, action.remaining) },
      };

    case "TIMER_COMPLETE": {
      if (state.timer.status === "done") return state;
      const minutes = Math.round(state.timer.preset.seconds / 60);
      return {
        ...state,
        timer: { ...state.timer, status: "done", remaining: 0, endsAt: null },
        stats: touchStreak({
          ...state.stats,
          sessionsDone: state.stats.sessionsDone + 1,
          focusMinutes: state.stats.focusMinutes + minutes,
        }),
        buddyMood: "celebrating",
      };
    }

    case "LOG_SESSION":
      return {
        ...state,
        stats: touchStreak({
          ...state.stats,
          sessionsDone: state.stats.sessionsDone + 1,
          focusMinutes:
            state.stats.focusMinutes + Math.max(0, Math.round(action.minutes)),
        }),
        buddyMood: "celebrating",
      };

    case "UPDATE_SETTINGS":
      return {
        ...state,
        settings: { ...state.settings, ...action.settings },
      };

    case "SET_PROFILE":
      return { ...state, profile: { ...state.profile, ...action.profile } };

    case "COMPLETE_ONBOARDING":
      return {
        ...state,
        profile: action.profile,
        settings: { ...state.settings, ...action.settings, onboarded: true },
      };

    case "ADD_JOURNAL":
      return {
        ...state,
        journal: [action.entry, ...state.journal].slice(0, 200),
        stats: touchStreak(state.stats),
      };

    case "SET_JOURNAL_REFLECTION":
      return {
        ...state,
        journal: state.journal.map((e) =>
          e.id === action.id ? { ...e, reflection: action.reflection } : e,
        ),
      };

    case "REMOVE_JOURNAL":
      return {
        ...state,
        journal: state.journal.filter((e) => e.id !== action.id),
      };

    case "ADD_MOOD": {
      // One check-in per day: replace today's if it exists.
      const withoutToday = state.moods.filter((m) => m.day !== action.checkin.day);
      return {
        ...state,
        moods: [action.checkin, ...withoutToday].slice(0, 365),
        stats: touchStreak(state.stats),
      };
    }

    case "SET_BUDDY_MOOD":
      return { ...state, buddyMood: action.mood };

    case "ADD_CHAT":
      return { ...state, chat: [...state.chat, action.message].slice(-60) };

    case "RESET_CHAT":
      return { ...state, chat: initialState.chat };

    default:
      return state;
  }
}

// ── Hydration: recompute timer from absolute endsAt after a reload ───────────
function reviveTimer(state: AppState): AppState {
  const t = state.timer;
  if (t.status === "running" && t.endsAt) {
    const remaining = Math.round((t.endsAt - Date.now()) / 1000);
    if (remaining <= 0) {
      return { ...state, timer: { ...t, status: "done", remaining: 0, endsAt: null } };
    }
    return { ...state, timer: { ...t, remaining } };
  }
  return state;
}

// ── Context plumbing ─────────────────────────────────────────────────────────
interface AppContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
}

const AppContext = createContext<AppContextValue | null>(null);

const STORAGE_KEY = "focusflow:v2";

export function AppProvider({ children }: { children: ReactNode }) {
  // Persisted snapshot survives reloads; the reducer drives in-session updates.
  const [persisted, setPersisted] = usePersistentState<AppState>(
    STORAGE_KEY,
    initialState,
    (saved, fallback) => {
      if (!saved || typeof saved !== "object") return fallback;
      const s = saved as Partial<AppState>;
      return reviveTimer({
        ...fallback,
        ...s,
        profile: { ...fallback.profile, ...(s.profile ?? {}) },
        settings: { ...fallback.settings, ...(s.settings ?? {}) },
        timer: { ...fallback.timer, ...(s.timer ?? {}) },
        stats: { ...fallback.stats, ...(s.stats ?? {}) },
        tasks: s.tasks ?? fallback.tasks,
        journal: s.journal ?? fallback.journal,
        moods: s.moods ?? fallback.moods,
        chat: s.chat?.length ? s.chat : fallback.chat,
      });
    },
  );

  const [state, baseDispatch] = useReducer(reducer, persisted);

  // Mirror every reducer change into persistent storage.
  const dispatch = useCallback(
    (action: Action) => {
      baseDispatch(action);
      setPersisted((prev) => reducer(prev, action));
    },
    [setPersisted],
  );

  const value = useMemo(() => ({ state, dispatch }), [state, dispatch]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within <AppProvider>");
  return ctx;
}
