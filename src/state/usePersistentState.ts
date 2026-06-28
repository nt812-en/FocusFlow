/**
 * usePersistentState.ts — localStorage-backed state.
 *
 * NEURODIVERGENT RATIONALE:
 * Working memory and object permanence are common pain points. An app that
 * forgets your tasks the moment you refresh punishes exactly the users it's
 * meant to help. Everything (tasks, checked micro-steps, timer status, streak)
 * is mirrored to localStorage under a single versioned key, so the app's state
 * is durable across refreshes, tab closes, and — critically for a hackathon —
 * a judge reloading the page mid-demo.
 */
import { useEffect, useRef, useState } from "react";

export function usePersistentState<T>(
  key: string,
  initial: T,
  /** Merge persisted partial state over defaults so new fields don't break old saves. */
  reviver?: (saved: unknown, fallback: T) => T,
): [T, React.Dispatch<React.SetStateAction<T>>] {
  const [state, setState] = useState<T>(() => {
    if (typeof window === "undefined") return initial;
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return initial;
      const parsed = JSON.parse(raw) as unknown;
      return reviver ? reviver(parsed, initial) : (parsed as T);
    } catch {
      return initial;
    }
  });

  // Debounce writes slightly so a burst of changes (e.g. timer ticks) doesn't
  // thrash localStorage, while still persisting promptly.
  const timeout = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (typeof window === "undefined") return;
    window.clearTimeout(timeout.current);
    timeout.current = window.setTimeout(() => {
      try {
        window.localStorage.setItem(key, JSON.stringify(state));
      } catch {
        /* storage full / disabled — fail quietly, app still works in-memory */
      }
    }, 120);
    return () => window.clearTimeout(timeout.current);
  }, [key, state]);

  return [state, setState];
}
