# FocusFlow — applied design principles (ADHD / neurodivergent UX)

A short record of the evidence-informed principles this build follows, so future
work stays coherent. These are well-established practices in neurodivergent and
calm-technology design; each maps to concrete choices in the code.

## Sensory & visual
- **Warm, low-blue surfaces over pure black/white.** Pure `#000`/`#fff` maximize
  glare and reflected blue light, a common strain trigger. We use warm off-black
  ink (`#141413`) on cream, and a warm charcoal (`#181715`) dark mode. → `index.css`.
- **Muted, desaturated palettes; accents at ~10% coverage (60-30-10).** Large
  areas of saturated red/orange/yellow are over-arousing; soft blue/green/earth
  tones are calming. Five palettes (Sage, Coastal, Lavender, Dawn, Midnight) are
  all desaturated. → `theme.ts`, `index.css`.
- **Let the user choose the sensory profile.** Sensory needs differ enormously;
  offering (and remembering) the choice is itself an accommodation. Onboarding
  branches theme on a one-tap "how should it feel?" vibe. → `Onboarding.tsx`.
- **One stroked icon family, no emoji.** Emoji render inconsistently and read as
  noise; a single 1.7px line-icon set inherits the theme. → `icons.tsx`.

## Cognitive load & executive function
- **One focal thing per view.** Anti-overwhelm: the Command Home is spacious with
  a single hero (the Flow orb); Explore/Today open exactly one tool at a time.
- **Externalize task initiation.** The hardest part is starting and deciding; the
  voice planner brainstorms *with* the user and commits one "almost too easy"
  first step, rather than dumping a finished list. → `interactivePlan.ts`.
- **Tiny, fixed navigation map.** Four stable tabs that never rearrange reduce
  wayfinding load. → `BottomNav.tsx`, `nav.ts`.
- **Predictable, restorable state.** One persisted reducer; a refresh restores
  exactly. Timers use absolute end timestamps to counter time-blindness.

## Emotional safety (RSD-aware)
- **Never punish.** Streaks reset to a "fresh start", never a guilt-laden zero;
  stats only ever celebrate. → `AppContext.tsx` (`touchStreak`), `FocusStats.tsx`.
- **Validate before suggesting; rest is a valid outcome.** Encoded in every AI
  system prompt. Crisis language is detected and gently routed to real support.

## Voice / conversational ergonomics
- **Real-time transcription for presence**, low latency (browser STT) so words
  appear as you speak; NIM handles the planning intelligence. Spoken replies are
  optional and muteable (some find TTS soothing, others over-stimulating).
- **Always degrade gracefully.** No Web Speech, denied mic, or offline NIM each
  fall back to a typed conversation that still produces a plan. → `FlowVoice.tsx`,
  `useSpeechRecognition.ts`, `interactivePlan.ts` (deterministic fallback).

## Motion
- **Motion as slow reassurance, never urgency**; soft springs, staggered reveals,
  and full `prefers-reduced-motion` + in-app "calm & still" support. → `motion.ts`.
