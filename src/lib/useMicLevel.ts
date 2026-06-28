/**
 * useMicLevel — a smoothed 0..1 microphone loudness signal for the voice orb.
 *
 * NEURODIVERGENT / DESIGN RATIONALE:
 * A living indicator that the app is genuinely hearing you — the orb swelling
 * with your voice — builds trust and presence (the reference "voice on" feel),
 * which matters when the whole point is to lower the stakes of speaking. It's
 * purely cosmetic: if mic metering isn't available or is denied, the orb just
 * breathes gently and the transcript still works. We smooth the signal so the
 * motion reads as calm breathing, never a frantic flicker.
 */
import { useCallback, useEffect, useRef, useState } from "react";

interface MicLevelState {
  level: number; // 0..1, smoothed
  active: boolean;
  start: () => Promise<void>;
  stop: () => void;
}

export function useMicLevel(): MicLevelState {
  const [level, setLevel] = useState(0);
  const [active, setActive] = useState(false);

  const ctxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const smoothRef = useRef(0);

  const stop = useCallback(() => {
    setActive(false);
    if (rafRef.current != null) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    void ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
    smoothRef.current = 0;
    setLevel(0);
  }, []);

  const start = useCallback(async () => {
    if (active) return;
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia)
      return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const Ctx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new Ctx();
      ctxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 512;
      source.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      setActive(true);

      const tick = () => {
        analyser.getByteTimeDomainData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) {
          const v = (data[i] - 128) / 128;
          sum += v * v;
        }
        const rms = Math.sqrt(sum / data.length); // ~0..1
        // Boost a touch (speech rarely maxes the meter) and smooth.
        const target = Math.min(1, rms * 2.4);
        smoothRef.current = smoothRef.current * 0.8 + target * 0.2;
        setLevel(smoothRef.current);
        rafRef.current = requestAnimationFrame(tick);
      };
      rafRef.current = requestAnimationFrame(tick);
    } catch {
      // Denied or unavailable — cosmetic only, so we just stay idle.
      stop();
    }
  }, [active, stop]);

  useEffect(() => stop, [stop]);

  return { level, active, start, stop };
}
