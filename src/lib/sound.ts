/**
 * sound.ts — ambient soundscapes, synthesized in the browser (no audio assets).
 *
 * NEURODIVERGENT RATIONALE:
 * Low, steady background sound can help some people with ADHD/auditory-seeking
 * profiles screen out distracting environmental noise and stay regulated. It is
 * deliberately OFF by default (sound is a sensory trigger for others), uses soft
 * filtered noise + warm pads (no sharp transients), and fades in/out so it never
 * startles. Three textures cover different nervous systems: a warm "ambient" pad,
 * a deep "brown" noise, and a brighter "rain"-like wash. Built with the Web Audio
 * API so nothing has to be downloaded and it stays fully in our control.
 */
export type SoundscapeId = "ambient" | "brown" | "rain";

let ctx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let nodes: AudioScheduledSourceNode[] = [];
let running = false;
let currentKind: SoundscapeId | null = null;

function ensureContext(): AudioContext {
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    ctx = new AC();
  }
  return ctx;
}

/** Soft filtered noise via a short looping buffer. `tone` shapes its character. */
function buildNoise(context: AudioContext, tone: number): AudioBufferSourceNode {
  const seconds = 4;
  const buffer = context.createBuffer(
    1,
    context.sampleRate * seconds,
    context.sampleRate,
  );
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < data.length; i++) {
    const white = Math.random() * 2 - 1;
    last = (1 - tone) * last + tone * white;
    data[i] = last * 3.2;
  }
  const src = context.createBufferSource();
  src.buffer = buffer;
  src.loop = true;
  return src;
}

export function startAmbient(kind: SoundscapeId = "ambient"): void {
  if (running && currentKind === kind) return;
  if (running) stopAmbient();
  const context = ensureContext();
  void context.resume();
  currentKind = kind;

  masterGain = context.createGain();
  masterGain.gain.setValueAtTime(0.0001, context.currentTime);
  masterGain.connect(context.destination);

  if (kind === "brown") {
    // Deep, enveloping brown noise — minimal high end.
    const noise = buildNoise(context, 0.02);
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = 320;
    filter.Q.value = 0.3;
    noise.connect(filter).connect(masterGain);
    noise.start();
    nodes.push(noise);
  } else if (kind === "rain") {
    // Brighter, gently shifting wash that reads as soft rainfall.
    const noise = buildNoise(context, 0.08);
    const filter = context.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = 1200;
    filter.Q.value = 0.6;
    const lfo = context.createOscillator();
    lfo.frequency.value = 0.15;
    const lfoGain = context.createGain();
    lfoGain.gain.value = 400;
    lfo.connect(lfoGain).connect(filter.frequency);
    noise.connect(filter).connect(masterGain);
    noise.start();
    lfo.start();
    nodes.push(noise, lfo);
  } else {
    // Warm ambient: filtered noise bed + two quiet pad tones a fifth apart.
    const noise = buildNoise(context, 0.02);
    const noiseFilter = context.createBiquadFilter();
    noiseFilter.type = "lowpass";
    noiseFilter.frequency.value = 520;
    noiseFilter.Q.value = 0.4;
    noise.connect(noiseFilter).connect(masterGain);

    [110, 164.8].forEach((f) => {
      const osc = context.createOscillator();
      osc.type = "sine";
      osc.frequency.value = f;
      const g = context.createGain();
      g.gain.value = 0.05;
      const lfo = context.createOscillator();
      lfo.frequency.value = 0.08;
      const lfoGain = context.createGain();
      lfoGain.gain.value = 0.03;
      lfo.connect(lfoGain).connect(g.gain);
      osc.connect(g).connect(masterGain!);
      osc.start();
      lfo.start();
      nodes.push(osc, lfo);
    });

    noise.start();
    nodes.push(noise);
  }

  // Gentle fade-in (no startle).
  masterGain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 2.5);
  running = true;
}

export function stopAmbient(): void {
  if (!running || !ctx || !masterGain) return;
  const context = ctx;
  masterGain.gain.cancelScheduledValues(context.currentTime);
  masterGain.gain.setValueAtTime(masterGain.gain.value, context.currentTime);
  masterGain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 1.2);
  const toStop = nodes;
  const gainToKill = masterGain;
  nodes = [];
  running = false;
  currentKind = null;
  masterGain = null;
  window.setTimeout(() => {
    toStop.forEach((n) => {
      try {
        n.stop();
      } catch {
        /* already stopped */
      }
    });
    gainToKill.disconnect();
  }, 1400);
}

/** A short, warm two-note chime to celebrate a finished step/session. */
export function playChime(): void {
  const context = ensureContext();
  void context.resume();
  const now = context.currentTime;
  [523.25, 659.25].forEach((f, i) => {
    const osc = context.createOscillator();
    const g = context.createGain();
    osc.type = "sine";
    osc.frequency.value = f;
    g.gain.setValueAtTime(0.0001, now + i * 0.12);
    g.gain.exponentialRampToValueAtTime(0.12, now + i * 0.12 + 0.04);
    g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.12 + 0.9);
    osc.connect(g).connect(context.destination);
    osc.start(now + i * 0.12);
    osc.stop(now + i * 0.12 + 1);
  });
}
