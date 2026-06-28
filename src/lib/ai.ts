/**
 * ai.ts — the "executive-function prosthetic" + calm companion brain.
 *
 * NEURODIVERGENT RATIONALE:
 * Task initiation, planning, emotional regulation and self-talk are exactly the
 * places executive dysfunction is most expensive. This module externalizes all
 * of them — breaking a scary task into tiny steps, sorting a chaotic brain-dump,
 * reflecting kindly on a journal entry, and holding a warm, context-aware
 * conversation as "Flow." The aim is for AI to quietly lift cognitive load so
 * the user feels calmer and more capable — never to lecture about productivity.
 *
 * It calls NVIDIA NIM (OpenAI-compatible) THROUGH the dev-server proxy so the
 * API key never reaches the browser. If the model is unavailable (no key,
 * offline, static hosting, rate limit, timeout), every function transparently
 * falls back to a built-in deterministic engine — the app NEVER dead-ends.
 */

const NIM_BASE = "/api/nim/v1";
const MODEL = import.meta.env.VITE_NIM_MODEL || "meta/llama-3.3-70b-instruct";
const TIMEOUT_MS = 25_000;

export type AiSource = "ai" | "fallback";

interface ChatTurn {
  role: "system" | "user" | "assistant";
  content: string;
}

export async function callNim(
  messages: ChatTurn[],
  opts: { temperature?: number; maxTokens?: number } = {},
): Promise<string> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(`${NIM_BASE}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: controller.signal,
      body: JSON.stringify({
        model: MODEL,
        messages,
        temperature: opts.temperature ?? 0.6,
        max_tokens: opts.maxTokens ?? 512,
        stream: false,
      }),
    });
    if (!res.ok) throw new Error(`NIM ${res.status}`);
    const data = (await res.json()) as {
      choices?: { message?: { content?: string } }[];
    };
    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error("NIM empty response");
    return content;
  } finally {
    window.clearTimeout(timer);
  }
}

/** Pull the first JSON object/array out of a model response. */
export function extractJson<T>(raw: string): T | null {
  const match = raw.match(/[[{][\s\S]*[\]}]/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]) as T;
  } catch {
    return null;
  }
}

// ── Crisis awareness (defense in depth) ──────────────────────────────────────
const CRISIS_RX =
  /\b(kill myself|end my life|suicide|suicidal|want to die|don'?t want to (be alive|live)|self[-\s]?harm|hurt myself|no reason to live|better off dead)\b/i;

export function looksLikeCrisis(text: string): boolean {
  return CRISIS_RX.test(text);
}

export const CRISIS_REPLY =
  "I'm really glad you told me, and I'm sorry it's this heavy right now. I'm just an app, but you deserve real support — please reach out to someone you trust, or a crisis line (in the US you can call or text 988, anytime). You don't have to carry this alone. I'm here too.";

const SAFETY_NOTE =
  "If the user expresses self-harm, hopelessness or crisis, gently and warmly encourage them to reach out to someone they trust or a crisis line (e.g. call/text 988 in the US). Stay supportive; do not attempt therapy or diagnosis.";

// ── Task breakdown ───────────────────────────────────────────────────────────
export interface BreakdownResult {
  steps: string[];
  source: AiSource;
}

const BREAKDOWN_SYSTEM = `You are Flow, a warm executive-function coach for people with ADHD.
Break the user's task into 3 to 6 TINY, concrete, encouraging steps.
Rules:
- Each step is one short action doable in a few minutes.
- The FIRST step must be almost trivially easy (lower the activation energy).
- No quality bar, no perfectionism. Kind, plain language.
- Respond with ONLY valid JSON, no prose: {"steps": ["...", "..."]}`;

export async function breakdownTask(title: string): Promise<BreakdownResult> {
  const clean = title.trim();
  try {
    const raw = await callNim(
      [
        { role: "system", content: BREAKDOWN_SYSTEM },
        { role: "user", content: `Task: ${clean}` },
      ],
      { temperature: 0.5, maxTokens: 400 },
    );
    const steps = parseSteps(raw);
    if (steps.length >= 2) return { steps: steps.slice(0, 6), source: "ai" };
    throw new Error("Too few steps parsed");
  } catch {
    return { steps: fallbackBreakdown(clean), source: "fallback" };
  }
}

function parseSteps(raw: string): string[] {
  const obj = extractJson<{ steps?: unknown }>(raw);
  if (obj && Array.isArray(obj.steps)) {
    return obj.steps.map((s) => String(s).trim()).filter(Boolean);
  }
  return raw
    .split("\n")
    .map((l) => l.replace(/^\s*(?:\d+[.)]|[-*•])\s*/, "").trim())
    .filter((l) => l.length > 2 && l.length < 160)
    .slice(0, 6);
}

const TEMPLATES: { test: RegExp; steps: (t: string) => string[] }[] = [
  {
    test: /\b(write|essay|report|blog|article|paper|draft)\b/i,
    steps: (t) => [
      `Open a blank doc and just type the title for "${t}".`,
      "Brain-dump 3 messy bullet points — no full sentences.",
      "Turn one bullet into a single rough sentence.",
      "Write a throwaway first paragraph. It's allowed to be bad.",
      "Set a 10-minute timer and keep going from there.",
    ],
  },
  {
    test: /\b(clean|tidy|organi[sz]e|declutter|laundry|dishes|room)\b/i,
    steps: (t) => [
      "Set a 2-minute timer — that's the whole commitment for now.",
      `Pick up just 5 items related to "${t}".`,
      "Clear one small surface so you can see progress.",
      "Put away one category (e.g. just cups, or just clothes).",
      "Stop and notice what already looks better.",
    ],
  },
  {
    test: /\b(study|revise|exam|read|learn|chapter|notes)\b/i,
    steps: (t) => [
      `Get just the material for "${t}" in front of you.`,
      "Skim the headings for 2 minutes — no deep reading yet.",
      "Read one small section and say it back in your own words.",
      "Write a single question you could be asked on it.",
      "Take a short breath break, then do one more section.",
    ],
  },
  {
    test: /\b(email|reply|message|call|reach out|apply|form)\b/i,
    steps: (t) => [
      `Open the place where "${t}" needs to happen.`,
      "Type only the greeting / first line.",
      "Write the rough middle — bullet points are fine.",
      "Add a closing line. Don't over-edit.",
      "Read once, then send. Done beats perfect.",
    ],
  },
  {
    test: /\b(code|bug|feature|build|app|function|deploy)\b/i,
    steps: (t) => [
      `Open the file/project for "${t}".`,
      "Write a one-line comment describing the goal.",
      "Make the smallest change that compiles/runs.",
      "Test that one tiny piece works.",
      "Commit or note your progress, then continue.",
    ],
  },
];

export function fallbackBreakdown(title: string): string[] {
  const t = title || "this task";
  const match = TEMPLATES.find((tpl) => tpl.test.test(t));
  if (match) return match.steps(t);
  return [
    `Clear your space and bring only what "${t}" needs.`,
    "Set a 2-minute timer and start the very first tiny piece.",
    `Do the smallest visible part of "${t}" — no quality bar.`,
    "Take one breath, then continue for one more small chunk.",
    "Notice how far you got. Progress counts, perfect doesn't.",
  ];
}

// ── Study Buddy: context-aware, multi-mode conversation ──────────────────────
export type BuddyModeId = "coach" | "vent" | "refocus" | "reframe" | "plan";

export interface BuddyContext {
  name?: string;
  taskTitle?: string;
  taskProgress?: { done: number; total: number };
  mood?: number; // 1–5
  energy?: number; // 1–5
  timeOfDay?: "morning" | "afternoon" | "evening";
  challenge?: string;
}

export interface BuddyResult {
  text: string;
  source: AiSource;
}

const MODE_PERSONA: Record<BuddyModeId, string> = {
  coach:
    "MODE: Coach. Help them take ONE tiny next action. Shrink the step until it feels almost too easy to refuse.",
  vent:
    "MODE: Listen. They need to be heard, not fixed. Validate the feeling warmly and reflect it back. Only offer a gentle next step if they ask.",
  refocus:
    "MODE: Refocus. They drifted. No shame — gently name the very next physical action and invite a tiny 2-minute restart. You're a calm body-double presence.",
  reframe:
    "MODE: Reframe. They're being hard on themselves. Acknowledge the feeling, then gently offer a kinder, truer way to see it. Never toxic-positive.",
  plan:
    "MODE: Plan. Help them choose at most 2–3 realistic priorities for today based on their energy. Protect rest. Keep it light and doable.",
};

function buddySystem(mode: BuddyModeId, ctx: BuddyContext): string {
  const lines: string[] = [];
  if (ctx.name) lines.push(`Their name is ${ctx.name}.`);
  if (ctx.taskTitle) {
    const p = ctx.taskProgress;
    lines.push(
      `They're working on "${ctx.taskTitle}"${p ? ` (${p.done}/${p.total} steps done)` : ""}.`,
    );
  }
  if (typeof ctx.mood === "number")
    lines.push(`Their mood right now is ${ctx.mood}/5.`);
  if (typeof ctx.energy === "number")
    lines.push(`Their energy is ${ctx.energy}/5 — match the bar you set to it.`);
  if (ctx.timeOfDay) lines.push(`It's ${ctx.timeOfDay}.`);
  if (ctx.challenge) lines.push(`Their stated hardest thing is: ${ctx.challenge}.`);

  return `You are Flow, a warm, calm companion in FocusFlow — a wellness app for people with ADHD.
Voice: kind, plain, concrete, a touch playful. Never clinical, never shaming, never naggy.
Length: 2–4 short sentences, ~60 words max. Validate feelings before suggesting anything.
Celebrate small wins sincerely. Rest and self-compassion are valid outcomes — never moralize about productivity. Use the person's name occasionally if you know it. Do not use emoji; warmth comes from plain words.
${MODE_PERSONA[mode]}
${lines.length ? "Context:\n- " + lines.join("\n- ") : ""}
${SAFETY_NOTE}`;
}

export async function buddyChat(opts: {
  mode: BuddyModeId;
  history: { role: "user" | "buddy"; text: string }[];
  context: BuddyContext;
}): Promise<BuddyResult> {
  const { mode, history, context } = opts;
  const lastUser = [...history].reverse().find((m) => m.role === "user");
  if (lastUser && looksLikeCrisis(lastUser.text)) {
    return { text: CRISIS_REPLY, source: "fallback" };
  }

  const turns: ChatTurn[] = history.slice(-8).map((m) => ({
    role: m.role === "user" ? "user" : "assistant",
    content: m.text,
  }));

  try {
    const raw = await callNim(
      [{ role: "system", content: buddySystem(mode, context) }, ...turns],
      { temperature: 0.7, maxTokens: 200 },
    );
    return { text: raw, source: "ai" };
  } catch {
    return { text: fallbackBuddy(mode), source: "fallback" };
  }
}

const FALLBACK_BUDDY: Record<BuddyModeId, string[]> = {
  coach: [
    "Totally okay to feel stuck. What's the tiniest version you could do in 60 seconds — open the file, write one word? Just that, nothing more.",
    "Let's shrink it. Cut the step in half, then in half again, and do the crumb that's left. Momentum comes after starting, not before.",
  ],
  vent: [
    "That sounds genuinely hard, and it makes sense you're worn out. You don't have to fix anything this second — I'm here, and I'm listening.",
    "I hear you. Feeling this way doesn't mean you're failing; it means today asked a lot of you. Take a breath with me.",
  ],
  refocus: [
    "No shame in drifting — brains wander. Name the very next physical action out loud, then do only that for two minutes. I'm right here alongside you.",
    "Welcome back, that's the win. Pick the single next click or movement and ignore the rest. We'll restart small together.",
  ],
  reframe: [
    "I notice you're being really hard on yourself. A kinder, truer version: you're someone doing a demanding thing with a brain that works differently — and still showing up.",
    "That harsh voice isn't the whole truth. One missed thing isn't a verdict on you. What would you say to a friend in your shoes?",
  ],
  plan: [
    "Let's keep today light. Pick just two things that would feel good to finish — everything else is a bonus. Which two feel most doable?",
    "Energy first: if today's a low-spoons day, one gentle priority is plenty. What's the one thing that, if done, would feel like enough?",
  ],
};

function fallbackBuddy(mode: BuddyModeId): string {
  const pool = FALLBACK_BUDDY[mode] ?? FALLBACK_BUDDY.coach;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ── Journal reflection ───────────────────────────────────────────────────────
export async function reflectOnEntry(text: string): Promise<BuddyResult> {
  if (looksLikeCrisis(text)) return { text: CRISIS_REPLY, source: "fallback" };
  const system = `You are Flow, a warm companion in an ADHD wellness app.
The user just journaled. Respond with 2–3 short sentences: first genuinely reflect/validate what they wrote, then offer one gentle, kind perspective or a tiny noticing. No advice-dumping, no toxic positivity, no clinical tone. Warm and human.
${SAFETY_NOTE}`;
  try {
    const raw = await callNim(
      [
        { role: "system", content: system },
        { role: "user", content: text.slice(0, 1500) },
      ],
      { temperature: 0.7, maxTokens: 160 },
    );
    return { text: raw, source: "ai" };
  } catch {
    return {
      text: "Thank you for putting that into words — that itself takes something. Whatever today held, you showed up for yourself by writing it down. Be as gentle with you as you'd be with a friend.",
      source: "fallback",
    };
  }
}

// ── Brain dump declutter ─────────────────────────────────────────────────────
export interface DeclutterResult {
  tasks: string[];
  notes: string[];
  feelings: string[];
  source: AiSource;
}

export async function declutterBrainDump(text: string): Promise<DeclutterResult> {
  const clean = text.trim();
  const system = `You are Flow, helping an ADHD user declutter a messy brain-dump.
Sort everything they wrote into three buckets:
- "tasks": concrete things to DO (actionable).
- "notes": facts / ideas / things to remember.
- "feelings": emotions or worries to acknowledge.
Keep each item short and in their own words. Don't invent items. It's fine for a bucket to be empty.
Respond with ONLY valid JSON: {"tasks":[],"notes":[],"feelings":[]}`;
  try {
    const raw = await callNim(
      [
        { role: "system", content: system },
        { role: "user", content: clean.slice(0, 2000) },
      ],
      { temperature: 0.3, maxTokens: 500 },
    );
    const obj = extractJson<Partial<DeclutterResult>>(raw);
    if (obj) {
      return {
        tasks: cleanList(obj.tasks),
        notes: cleanList(obj.notes),
        feelings: cleanList(obj.feelings),
        source: "ai",
      };
    }
    throw new Error("no json");
  } catch {
    return fallbackDeclutter(clean);
  }
}

function cleanList(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((s) => String(s).trim()).filter((s) => s.length > 0).slice(0, 12);
}

const FEELING_RX =
  /\b(feel|feeling|anxious|worried|scared|stressed|overwhelmed|tired|exhausted|sad|angry|frustrated|guilty|ashamed|excited|happy|nervous|lonely|hopeless)\b/i;
const ACTION_RX =
  /\b(call|email|buy|finish|start|send|book|pay|clean|write|fix|reply|schedule|submit|make|do|get|pick up|drop off|return|cancel|renew)\b/i;

function fallbackDeclutter(text: string): DeclutterResult {
  const lines = text
    .split(/\n|[.;]\s+/)
    .map((l) => l.trim())
    .filter((l) => l.length > 1);
  const tasks: string[] = [];
  const notes: string[] = [];
  const feelings: string[] = [];
  for (const line of lines) {
    if (FEELING_RX.test(line)) feelings.push(line);
    else if (ACTION_RX.test(line)) tasks.push(line);
    else notes.push(line);
  }
  return {
    tasks: tasks.slice(0, 12),
    notes: notes.slice(0, 12),
    feelings: feelings.slice(0, 12),
    source: "fallback",
  };
}
