/**
 * SoundToggle — optional ambient soundscape.
 *
 * NEURODIVERGENT RATIONALE:
 * Steady ambient sound helps some people screen out distractions and self-
 * regulate; for others it's a sensory trigger. So it is strictly OPT-IN (off by
 * default), one obvious tap, with a clear on/off label for screen readers. The
 * actual start/stop + fade is handled in App via the persisted `soundOn` flag.
 */
import { useApp } from "../state/AppContext";

export function SoundToggle() {
  const { state, dispatch } = useApp();
  const on = state.settings.soundOn;

  return (
    <button
      type="button"
      onClick={() => dispatch({ type: "UPDATE_SETTINGS", settings: { soundOn: !on } })}
      aria-pressed={on}
      aria-label={on ? "Turn ambient sound off" : "Turn ambient sound on"}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface-raised/60 text-ink transition-colors hover:bg-surface-soft"
    >
      {on ? (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5 6 9H2v6h4l5 4V5Z" />
          <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11 5 6 9H2v6h4l5 4V5Z" />
          <path d="m23 9-6 6M17 9l6 6" />
        </svg>
      )}
    </button>
  );
}
