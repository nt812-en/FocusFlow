/**
 * App.tsx — the shell: onboarding gate, sensory wiring, and the four-tab home.
 *
 * NEURODIVERGENT RATIONALE (composition):
 * - First run drops into a warm Onboarding that tunes the whole app to the
 *   user's brain; after that they land on Today, already personalized.
 * - Sensory settings (palette, mode, motion, text size, sound) are applied as
 *   global side-effects here, so every surface reflects the user's preferences
 *   instantly on load — including framer-motion via <MotionConfig>.
 * - A single ambient BreathingBackground + generous whitespace set a low-arousal
 *   baseline; one stable bottom bar keeps the map tiny (low wayfinding load).
 * - The Study Buddy floats above everything, summonable from anywhere.
 */
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { useApp } from "./state/AppContext";
import { UIContext } from "./state/ui";
import type { FocusView, UIContextValue } from "./state/ui";
import type { TabId, ExploreToolId, NavIntent } from "./lib/nav";
import type { BuddyModeId } from "./lib/ai";
import { applyTheme } from "./lib/theme";
import { startAmbient, stopAmbient } from "./lib/sound";
import { Onboarding } from "./onboarding/Onboarding";
import { BreathingBackground } from "./components/BreathingBackground";
import { BottomNav } from "./components/BottomNav";
import { Flow } from "./components/Flow";
import { FlowVoice } from "./components/voice/FlowVoice";
import { Logo } from "./components/Logo";
import { SoundToggle } from "./components/SoundToggle";
import { ThemeToggle } from "./components/ThemeToggle";
import { Today } from "./screens/Today";
import { Reflect } from "./screens/Reflect";
import { Explore } from "./screens/Explore";
import { You } from "./screens/You";

export default function App() {
  const { state } = useApp();
  const { settings } = state;

  // Apply every sensory preference to the document root (before paint).
  useLayoutEffect(() => {
    applyTheme(settings);
  }, [settings.theme, settings.palette, settings.textScale, settings.motion]);

  // Start/stop the ambient soundscape per persisted preference + texture.
  useEffect(() => {
    if (settings.soundOn) startAmbient(settings.soundscape);
    else stopAmbient();
    return () => stopAmbient();
  }, [settings.soundOn, settings.soundscape]);

  const reducedMotion =
    settings.motion === "reduced"
      ? "always"
      : settings.motion === "full"
        ? "never"
        : "user";

  return (
    <MotionConfig reducedMotion={reducedMotion}>
      {settings.onboarded ? <Shell /> : <Onboarding />}
    </MotionConfig>
  );
}

function Shell() {
  const [tab, setTab] = useState<TabId>("today");
  const [todayFocus, setTodayFocus] = useState<FocusView>("plan");
  const [exploreTool, setExploreTool] = useState<ExploreToolId | null>(null);
  const [buddyOpen, setBuddyOpen] = useState(false);
  const [buddyMode, setBuddyMode] = useState<BuddyModeId>("coach");
  const [voiceOpen, setVoiceOpen] = useState(false);
  const [voiceSeed, setVoiceSeed] = useState<string | null>(null);

  const navigate = useCallback((intent: NavIntent) => {
    if ("buddy" in intent) {
      setBuddyOpen(true);
      return;
    }
    setTab(intent.tab);
    if (intent.tab === "today" && "focus" in intent) setTodayFocus(intent.focus);
    if (intent.tab === "explore" && "tool" in intent) setExploreTool(intent.tool);
  }, []);

  const openBuddy = useCallback((mode?: BuddyModeId) => {
    if (mode) setBuddyMode(mode);
    setBuddyOpen(true);
  }, []);
  const closeBuddy = useCallback(() => setBuddyOpen(false), []);

  const openVoice = useCallback((seedGoal?: string) => {
    setVoiceSeed(seedGoal ?? null);
    setVoiceOpen(true);
  }, []);
  const closeVoice = useCallback(() => setVoiceOpen(false), []);

  const ui: UIContextValue = useMemo(
    () => ({
      navigate,
      todayFocus,
      setTodayFocus,
      exploreTool,
      setExploreTool,
      buddyOpen,
      openBuddy,
      closeBuddy,
      buddyMode,
      setBuddyMode,
      voiceOpen,
      voiceSeed,
      openVoice,
      closeVoice,
    }),
    [
      navigate,
      todayFocus,
      exploreTool,
      buddyOpen,
      openBuddy,
      closeBuddy,
      buddyMode,
      voiceOpen,
      voiceSeed,
      openVoice,
      closeVoice,
    ],
  );

  return (
    <UIContext.Provider value={ui}>
      <div className="relative min-h-screen">
        <BreathingBackground />

        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-surface-raised focus:px-4 focus:py-2 focus:text-ink"
        >
          Skip to content
        </a>

        <div className="mx-auto flex min-h-screen max-w-3xl flex-col px-4 pb-36 pt-6 sm:px-6">
          {/* Header */}
          <header className="flex items-center justify-between">
            <Logo size={32} wordmarkClass="text-2xl" />
            <div className="flex items-center gap-2">
              <SoundToggle />
              <ThemeToggle />
            </div>
          </header>

          {/* Active screen */}
          <div className="mt-8 flex-1">
            <AnimatePresence mode="wait">
              <motion.div
                key={tab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              >
                {tab === "today" && <Today />}
                {tab === "reflect" && <Reflect />}
                {tab === "explore" && <Explore />}
                {tab === "you" && <You />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <BottomNav
          value={tab}
          onChange={(t) => {
            setTab(t);
            if (t === "explore") setExploreTool(null);
          }}
        />

        <Flow />
        <FlowVoice />
      </div>
    </UIContext.Provider>
  );
}
