/**
 * interactivePlan.ts — the brain behind "Work with Flow" (voice & text).
 *
 * NEURODIVERGENT RATIONALE:
 * A blank "break down a task" box still asks the user to do the hardest part —
 * deciding what the task even is. For ADHD brains, that ambiguity IS the wall.
 * So this is a CONVERSATION, not a generator: Flow asks one small question at a
 * time, helps brainstorm when the user is vague ("what should my essay be
 * about?"), shapes a rough order, then commits ONE tiny step at a time and says
 * so out loud ("Sure — I've added that as your first step"). It walks beside the
 * user through every phase instead of dumping a finished list. Like the rest of
 * the app, it degrades gracefully: if NIM is unavailable, a deterministic phase
 * machine still walks the same path so the experience never dead-ends.
 */
import {
  callNim,
  extractJson,
  fallbackBreakdown,
  looksLikeCrisis,
  CRISIS_REPLY,
} from "./ai";
import type { AiSource } from "./ai";

export type PlanPhase = "intro" | "brainstorm" | "outline" | "stepping" | "done";

export interface PlanTurn {
  role: "user" | "flow";
  text: string;
}

export interface PlanTurnInput {
  /** The overall thing being worked on (may be empty until the user names it). */
  goal: string;
  history: PlanTurn[];
  /** Steps committed to the plan so far. */
  steps: string[];
  phase: PlanPhase;
}

export interface PlanTurnResult {
  /** Flow's reply, spoken aloud and shown on screen. */
  say: string;
  /** New steps to commit to the plan this turn (often 0–1, never a wall). */
  addSteps: string[];
  /** The phase to move into next. */
  phase: PlanPhase;
  /** True once the plan feels complete (or the user is done). */
  done: boolean;
  source: AiSource;
}

const SYSTEM = `You are Flow, a warm, calm planning partner inside FocusFlow, an app for people with ADHD.
You help the user think a task through OUT LOUD and turn it into tiny, doable steps — you are NOT a to-do list generator.

How you work:
- Warm, plain, concrete language. A touch playful. Never clinical, never naggy, never shaming.
- Keep every reply SHORT: 1–3 sentences, about 45 words max. Ask only ONE question at a time.
- Validate first, then move forward.
- If the user is vague or stuck (e.g. "I have an essay" but no topic), BRAINSTORM with them: offer 2–3 concrete options or angles and ask which one fits. Help them DECIDE, don't just ask "what do you want to do?".
- Commit steps ONE at a time. Each step is a tiny physical action doable in a few minutes; the first step must be almost trivially easy. When you add a step, say so naturally ("Okay — first tiny step: ...").
- Move through phases: figure out the goal -> brainstorm/decide specifics -> a rough order -> commit tiny steps one by one -> done.
- When the plan has enough steps to truly get started (usually 3–6), gently wrap up and set done=true.

If the user expresses self-harm, hopelessness or crisis, drop planning: gently encourage them to reach out to someone they trust or a crisis line (US: call/text 988). Be supportive; never diagnose.

Respond with ONLY valid JSON, no prose around it:
{"say": "<your short reply>", "addSteps": ["<new tiny step>"], "phase": "<intro|brainstorm|outline|stepping|done>", "done": <true|false>}
- "addSteps" is usually 0 or 1 item. Only the exact NEW step(s) for this turn, never the whole list again.`;

function buildMessages(input: PlanTurnInput) {
  const ctx: string[] = [];
  if (input.goal) ctx.push(`Goal so far: "${input.goal}".`);
  if (input.steps.length)
    ctx.push(
      `Steps already committed (do NOT repeat these):\n${input.steps
        .map((s, i) => `${i + 1}. ${s}`)
        .join("\n")}`,
    );
  ctx.push(`Current phase: ${input.phase}.`);

  const turns = input.history.slice(-10).map((t) => ({
    role: (t.role === "user" ? "user" : "assistant") as "user" | "assistant",
    content: t.text,
  }));

  return [
    { role: "system" as const, content: SYSTEM },
    { role: "system" as const, content: ctx.join("\n") },
    ...turns,
  ];
}

interface RawTurn {
  say?: unknown;
  addSteps?: unknown;
  phase?: unknown;
  done?: unknown;
}

const PHASES: PlanPhase[] = ["intro", "brainstorm", "outline", "stepping", "done"];

function coercePhase(v: unknown, fallback: PlanPhase): PlanPhase {
  return typeof v === "string" && (PHASES as string[]).includes(v)
    ? (v as PlanPhase)
    : fallback;
}

function cleanSteps(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .map((s) => String(s).trim())
    .filter((s) => s.length > 1 && s.length < 200)
    .slice(0, 3);
}

/** One conversational turn of interactive planning. */
export async function interactivePlanTurn(
  input: PlanTurnInput,
): Promise<PlanTurnResult> {
  const lastUser = [...input.history].reverse().find((t) => t.role === "user");
  if (lastUser && looksLikeCrisis(lastUser.text)) {
    return { say: CRISIS_REPLY, addSteps: [], phase: input.phase, done: false, source: "fallback" };
  }

  try {
    const raw = await callNim(buildMessages(input), {
      temperature: 0.6,
      maxTokens: 320,
    });
    const obj = extractJson<RawTurn>(raw);
    if (!obj || typeof obj.say !== "string" || !obj.say.trim())
      throw new Error("bad turn json");
    // Never let the model re-add a step we already have.
    const existing = new Set(input.steps.map((s) => s.toLowerCase()));
    const addSteps = cleanSteps(obj.addSteps).filter(
      (s) => !existing.has(s.toLowerCase()),
    );
    return {
      say: obj.say.trim(),
      addSteps,
      phase: coercePhase(obj.phase, input.phase),
      done: obj.done === true,
      source: "ai",
    };
  } catch {
    return fallbackTurn(input);
  }
}

/**
 * Deterministic fallback that walks the SAME path without a model:
 * name the goal -> seed tiny steps from the offline template, one per turn.
 */
function fallbackTurn(input: PlanTurnInput): PlanTurnResult {
  const goal = input.goal.trim();

  // No goal yet → ask for it warmly.
  if (!goal) {
    return {
      say: "I'm right here with you. What's the one thing you'd like to work on together?",
      addSteps: [],
      phase: "brainstorm",
      done: false,
      source: "fallback",
    };
  }

  const full = fallbackBreakdown(goal);
  const next = full[input.steps.length];

  // Out of steps → wrap up.
  if (!next) {
    return {
      say: "That's a real plan now — small and doable. Want to start with the first step? I'll be right here.",
      addSteps: [],
      phase: "done",
      done: true,
      source: "fallback",
    };
  }

  const opener =
    input.steps.length === 0
      ? `Let's make "${goal}" feel smaller. First tiny step:`
      : input.steps.length >= full.length - 1
        ? "Last one for now —"
        : "Nice. Next tiny step:";

  return {
    say: `${opener} ${next} ${input.steps.length === 0 ? "Ready for the next one when you are." : "Say “next” whenever you're set."}`,
    addSteps: [next],
    phase: input.steps.length + 1 >= full.length ? "done" : "stepping",
    done: input.steps.length + 1 >= full.length,
    source: "fallback",
  };
}

/** Flow's opening line when the session starts (before any user input). */
export function planOpener(name?: string, seedGoal?: string): string {
  const who = name ? `, ${name}` : "";
  if (seedGoal) {
    return `Okay${who} — let's work on ${seedGoal} together. Tell me where your head's at, and we'll find the first tiny step.`;
  }
  return `Hey${who}. Let's figure this out together — no pressure. What are we working on? You can just say it out loud.`;
}
