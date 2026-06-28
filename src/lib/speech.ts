/**
 * speech.ts — gentle spoken replies (text-to-speech) for the voice companion.
 *
 * NEURODIVERGENT / DESIGN RATIONALE:
 * Hearing Flow answer back — calmly, a little slower than default — completes the
 * sense of a present companion rather than a silent form. We use the browser's
 * speechSynthesis (reliable, on-device, zero latency) and prefer a soft voice.
 * It is always optional and muteable: spoken words can be soothing for some and
 * overstimulating for others, so the user stays in control, and we honor the
 * app's reduced/quiet preferences.
 */
export function speechSupported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window;
}

let cachedVoice: SpeechSynthesisVoice | null = null;

function pickVoice(): SpeechSynthesisVoice | null {
  if (!speechSupported()) return null;
  if (cachedVoice) return cachedVoice;
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return null;
  // Prefer warmer, softer English voices when present.
  const preferred =
    voices.find((v) => /Samantha|Serena|Karen|Moira|Fiona|Tessa/i.test(v.name)) ||
    voices.find((v) => /Google US English/i.test(v.name)) ||
    voices.find((v) => v.lang?.toLowerCase().startsWith("en"));
  cachedVoice = preferred ?? voices[0];
  return cachedVoice;
}

// Voice list loads asynchronously in some browsers — warm the cache.
if (speechSupported()) {
  window.speechSynthesis.onvoiceschanged = () => {
    cachedVoice = null;
    pickVoice();
  };
}

export function speak(
  text: string,
  opts: { enabled: boolean; onEnd?: () => void },
): void {
  if (!opts.enabled || !speechSupported()) {
    opts.onEnd?.();
    return;
  }
  const synth = window.speechSynthesis;
  synth.cancel(); // never let replies overlap
  const u = new SpeechSynthesisUtterance(text);
  u.rate = 0.96; // a touch slower = calmer
  u.pitch = 1.0;
  u.volume = 0.9;
  const v = pickVoice();
  if (v) u.voice = v;
  if (opts.onEnd) {
    u.onend = () => opts.onEnd?.();
    u.onerror = () => opts.onEnd?.();
  }
  synth.speak(u);
}

export function cancelSpeak(): void {
  if (speechSupported()) window.speechSynthesis.cancel();
}
