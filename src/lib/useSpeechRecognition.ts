/**
 * useSpeechRecognition — live, word-by-word transcription via the browser's
 * Web Speech API.
 *
 * NEURODIVERGENT / DESIGN RATIONALE:
 * Voice is the lowest-friction way to think out loud — no blank page, no typing
 * tax. We use the browser's on-device-ish SpeechRecognition for INSTANT interim
 * results (the words appear as you speak, the "bubble" effect) rather than a
 * record-then-upload round-trip, which would feel laggy and break the sense of a
 * companion listening in real time. The planning intelligence still runs on NIM;
 * this hook only handles the live transcript. Everything is feature-detected and
 * fails soft: no API, or a denied mic, simply flips the experience to typing.
 */
import { useCallback, useEffect, useRef, useState } from "react";

// Minimal ambient typings (Web Speech API isn't in the standard DOM lib).
interface SpeechRecognitionAlternative {
  transcript: string;
}
interface SpeechRecognitionResult {
  0: SpeechRecognitionAlternative;
  isFinal: boolean;
  length: number;
}
interface SpeechRecognitionResultList {
  length: number;
  [index: number]: SpeechRecognitionResult;
}
interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}
interface SpeechRecognitionErrorEventLike {
  error: string;
}
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}
type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getCtor(): SpeechRecognitionCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export type SpeechError = "denied" | "no-speech" | "audio" | "unknown" | null;

interface Options {
  lang?: string;
  onFinal?: (text: string) => void;
}

export interface SpeechRecognitionState {
  supported: boolean;
  listening: boolean;
  interim: string;
  error: SpeechError;
  start: () => void;
  stop: () => void;
}

export function useSpeechRecognition(opts: Options = {}): SpeechRecognitionState {
  const { lang = "en-US", onFinal } = opts;
  const supported = !!getCtor();

  const [listening, setListening] = useState(false);
  const [interim, setInterim] = useState("");
  const [error, setError] = useState<SpeechError>(null);

  const recRef = useRef<SpeechRecognitionLike | null>(null);
  const wantRef = useRef(false); // do we intend to keep listening?
  const onFinalRef = useRef(onFinal);
  onFinalRef.current = onFinal;

  const stop = useCallback(() => {
    wantRef.current = false;
    setListening(false);
    setInterim("");
    try {
      recRef.current?.stop();
    } catch {
      /* ignore */
    }
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) {
      setError("unknown");
      return;
    }
    setError(null);
    wantRef.current = true;

    // Reuse a single instance.
    let rec = recRef.current;
    if (!rec) {
      rec = new Ctor();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = lang;
      recRef.current = rec;
    }

    rec.onresult = (e) => {
      let live = "";
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const res = e.results[i];
        const text = res[0]?.transcript ?? "";
        if (res.isFinal) {
          const finalText = text.trim();
          if (finalText) onFinalRef.current?.(finalText);
          live = "";
        } else {
          live += text;
        }
      }
      setInterim(live);
    };

    rec.onerror = (e) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        setError("denied");
        wantRef.current = false;
        setListening(false);
      } else if (e.error === "no-speech") {
        setError("no-speech"); // soft — we keep listening via onend restart
      } else if (e.error === "audio-capture") {
        setError("audio");
        wantRef.current = false;
        setListening(false);
      } else if (e.error !== "aborted") {
        setError("unknown");
      }
    };

    rec.onend = () => {
      // The API stops itself after pauses; restart if the user still wants to talk.
      if (wantRef.current) {
        try {
          rec!.start();
        } catch {
          /* starting too soon — ignore */
        }
      } else {
        setListening(false);
      }
    };

    try {
      rec.start();
      setListening(true);
    } catch {
      /* already started — fine */
    }
  }, [lang]);

  // Clean up on unmount.
  useEffect(() => {
    return () => {
      wantRef.current = false;
      try {
        recRef.current?.abort();
      } catch {
        /* ignore */
      }
      recRef.current = null;
    };
  }, []);

  return { supported, listening, interim, error, start, stop };
}
