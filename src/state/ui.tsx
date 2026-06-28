/**
 * ui.tsx — cross-cutting UI state (navigation + the floating Study Buddy).
 *
 * Kept separate from AppContext (the persisted data tree) so ephemeral
 * view state — which tab is open, whether Flow is summoned — never pollutes
 * saved data. Plan cards and tools dispatch NavIntents through `navigate`,
 * which keeps personalization logic fully decoupled from routing.
 */
import { createContext, useContext } from "react";
import type { ExploreToolId, NavIntent } from "../lib/nav";
import type { BuddyModeId } from "../lib/ai";

export type FocusView = "breathe" | "plan" | "timer";

export interface UIContextValue {
  navigate: (intent: NavIntent) => void;
  todayFocus: FocusView;
  setTodayFocus: (v: FocusView) => void;
  exploreTool: ExploreToolId | null;
  setExploreTool: (t: ExploreToolId | null) => void;
  buddyOpen: boolean;
  openBuddy: (mode?: BuddyModeId) => void;
  closeBuddy: () => void;
  buddyMode: BuddyModeId;
  setBuddyMode: (m: BuddyModeId) => void;
  /** The full-screen "Work with Flow" voice/interactive planner. */
  voiceOpen: boolean;
  voiceSeed: string | null;
  openVoice: (seedGoal?: string) => void;
  closeVoice: () => void;
}

export const UIContext = createContext<UIContextValue | null>(null);

export function useUI(): UIContextValue {
  const ctx = useContext(UIContext);
  if (!ctx) throw new Error("useUI must be used within <UIContext.Provider>");
  return ctx;
}
