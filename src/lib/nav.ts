/**
 * nav.ts — shared navigation vocabulary.
 *
 * NEURODIVERGENT RATIONALE:
 * A small, fixed set of clearly-named destinations (four, no more) keeps the
 * app's map tiny and memorable. Wayfinding load is a real tax on working memory;
 * a stable bottom bar that never rearranges means the user never has to re-learn
 * where things live.
 */
export type TabId = "today" | "reflect" | "explore" | "you";

export const TABS: { id: TabId; label: string }[] = [
  { id: "today", label: "Home" },
  { id: "reflect", label: "Reflect" },
  { id: "explore", label: "Explore" },
  { id: "you", label: "You" },
];

export type ExploreToolId =
  | "pomodoro"
  | "grounding"
  | "braindump"
  | "box"
  | "bodydouble"
  | "soundscape";

/**
 * A navigation intent emitted by plan cards / quick actions. The shell
 * interprets these so personalization logic stays decoupled from routing.
 */
export type NavIntent =
  | { tab: TabId }
  | { tab: "today"; focus: "breathe" | "plan" | "timer" }
  | { tab: "explore"; tool: ExploreToolId }
  | { buddy: true };
