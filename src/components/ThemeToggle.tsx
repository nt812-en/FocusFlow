/**
 * ThemeToggle — warm light ⇆ warm low-blue dark.
 *
 * NEURODIVERGENT RATIONALE:
 * Sensory needs differ and change by time of day. A warm cream light mode suits
 * daytime; a warm, LOW-BLUE dark mode (never pure black) reduces blue-light
 * strain and glare for evening focus sessions. The choice is one obvious tap and
 * is remembered between visits.
 */
import { useApp } from "../state/AppContext";

export function ThemeToggle() {
  const { state, dispatch } = useApp();
  const dark = state.settings.theme === "dark";

  return (
    <button
      type="button"
      onClick={() =>
        dispatch({ type: "UPDATE_SETTINGS", settings: { theme: dark ? "light" : "dark" } })
      }
      aria-pressed={dark}
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      className="flex h-11 w-11 items-center justify-center rounded-full border border-hairline bg-surface-raised/60 text-ink transition-colors hover:bg-surface-soft"
    >
      {dark ? (
        // sun
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        // moon
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8Z" />
        </svg>
      )}
    </button>
  );
}
