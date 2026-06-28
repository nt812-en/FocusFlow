# FocusFlow

A calm, all-in-one wellness and focus app for people with ADHD. Not another
to-do list — a quiet home base that tunes itself to how your brain actually
works and helps with the whole picture: starting, focusing, settling,
grounding, reflecting, and not having to do any of it alone.

You start with a short, sensory-aware setup that shapes the entire app to you.
After that, every day opens on a calm command home with a plan that's already
yours, and a companion named Flow who quietly takes weight off your mind.

**Live demo: https://nt812-en.github.io/FocusFlow/**

The whole app runs right in the browser — onboarding, the voice planner, timers,
journaling, all of it. On the live demo the AI runs in its built-in offline mode
(a public site can't safely hold a private API key); clone and add a free key for
the fully live AI.

## Run it

The repo root is the app. You'll need Node 18+.

```bash
git clone https://github.com/nt812-en/FocusFlow.git
cd FocusFlow
npm install
npm run dev          # opens http://localhost:5173
```

That's the whole thing. The app works fully offline — the AI features fall back
to a built-in engine when there's no API key — so you can try everything without
any setup.

For live AI (Flow's planning, reflections, and the voice agent run on NVIDIA
NIM), add a key. It's free from https://build.nvidia.com:

```bash
cp .env.example .env     # then paste your key into .env
```

```
NVIDIA_API_KEY=nvapi-...                      # secret, read only by the dev server
VITE_NIM_MODEL=meta/llama-3.3-70b-instruct    # optional model override
```

The key is injected server-side by the Vite dev proxy and never reaches the
browser bundle. The client only ever calls a relative `/api/nim/*` path.

> Voice input (live transcription) uses the browser's Web Speech API, which works
> in Chrome, Edge, and Safari. In other browsers, the voice agent quietly switches
> to a typed conversation that does exactly the same thing.

## What's inside

**A calm command home.** The landing screen is a quiet dashboard, not a wall of
widgets: a time-aware greeting, a daily reflection, a one-tap mood read, your
customized plan for the day, gentle progress, and the breathe / plan / focus-timer
tools — one on screen at a time so there's never anything to wade through.

**Work with Flow — the voice planner.** This is the heart of the app. Tap the orb,
say the thing you're avoiding out loud, and Flow actually walks you through it:
it helps you brainstorm when you're vague, shapes a rough order, then commits one
tiny step at a time and confirms each as it goes. The steps become a real plan you
can check off. It's built for the part ADHD makes hardest — deciding where to even
start — instead of just spitting out a list. Speak or type; your words appear live
as you talk.

**Flow, a companion that reads the room.** Beyond the planner, Flow is a floating
companion with modes (coach, listen, refocus, reframe, plan the day). It knows
your current task and progress, your last mood and energy, and the time of day,
and offers ready-made things to say so you rarely have to find the words. Replies
stay short, warm, and never shaming, and on a hard day it gently points toward
real support.

**Reflect.** A ten-second mood and energy check-in, a seven-day trend, and a
journal that Flow can reflect back on kindly. Your energy reading quietly tunes
how hard Flow suggests pushing later.

**Explore.** A small library of tools you open one at a time: Pomodoro tuned for
an ADHD attention span, Body Double (focus quietly alongside Flow), Brain Dump
(pour everything out and let Flow sort it into tasks, notes, and feelings),
5-4-3-2-1 grounding, box breathing, and ambient soundscapes.

**You.** The sensory control room. Change palette, light or dark, motion, text
size, and sound any time; redo your setup; or wipe everything. No account, no
sign-in — your data lives on your device and nowhere else.

Everything persists locally, so a refresh loses nothing — your setup, tasks,
journal, moods, streak, and even a running timer all come back exactly as they
were.

## Designed for a neurodivergent nervous system

The look is warm and editorial on purpose: a cream canvas with warm off-black ink
(never pure black on white, which strains sensitive eyes), a serif display face
paired with a humanist sans, restrained color, and generous space. There are five
calming palettes — Sage, Coastal, Lavender, Warm Dawn, and a low-light Midnight —
each in light and dark, and the onboarding picks one for you based on how you say
you want things to feel.

A few principles run through the whole thing:

- Soft, muted greens, blues, and earth tones rather than large areas of saturated
  color, which tend to over-arouse.
- One thing on screen at a time, to curb task-switching and decision paralysis.
- Progress that only ever encourages — the focus timer never turns red, and a
  missed day resets the streak to a fresh start, never a guilty zero.
- Letting you tune the sensory profile is itself the accommodation, because those
  needs differ from person to person and hour to hour.
- Calm, slow motion with a full reduced-motion path, honored from both the system
  setting and an in-app preference.

## Privacy and AI

Flow's thinking — task breakdown, the interactive planner, brain-dump sorting,
journal reflections, and the companion chat — runs on NVIDIA NIM (OpenAI-compatible,
serving open models like Llama). If there's no key, or the model is offline or rate
limited, every one of those features falls back to a deterministic local engine, so
the app never dead-ends. Nothing you write is stored anywhere but your own browser.

Voice is a hybrid by design: the browser handles live transcription (instant, no
upload) and NIM does the planning. Spoken replies use the browser's own speech
synthesis and can be muted.

## Tech

Vite, React 18, TypeScript, Tailwind CSS, and Framer Motion. One persisted state
tree (a reducer in `AppContext`) plus a small ephemeral UI context. Themes are
driven entirely by CSS variables, so switching palette or mode re-tones the whole
app with no React re-render. The timer is stored as an absolute end timestamp, so
"twelve minutes left" stays true across a reload.

```
src/
  state/        AppContext (reducer + persistence), ui.tsx (nav + overlays)
  lib/          ai.ts, interactivePlan.ts, useSpeechRecognition.ts, useMicLevel.ts,
                speech.ts, theme.ts, personalize.ts, quotes.ts, nav.ts, motion.ts, sound.ts
  onboarding/   the sensory-aware setup that customizes everything
  screens/      Today (command home), Reflect, Explore, You
  components/   Flow (companion), voice/ (FlowVoice, VoiceOrb, VoiceWave), icons,
                Logo, BottomNav, MicroStepper, CircularTimer, BreathingPacer,
                explore/ (Pomodoro, BodyDouble, BrainDump, Grounding, BoxBreathing, Soundscape),
                ui/ (Card, Button, Chip)
  App.tsx       shell: onboarding gate, theme + sound wiring, the four tabs
```

## Accessibility

Semantic landmarks, ARIA live regions and state attributes, a skip link, generous
focus rings, tap targets of at least 44px, full keyboard operation, a no-flash
theme boot, an optional larger text scale, and a complete reduced-motion path from
both the system setting and an explicit in-app choice.

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Dev server with the NVIDIA NIM proxy |
| `npm run build` | Type-check and production build |
| `npm run preview` | Serve the production build |
| `npm run lint` | Type-check only |

---

Your data never leaves your device. Be gentle with yourself — done beats perfect.
