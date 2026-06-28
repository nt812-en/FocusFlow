/**
 * theme.ts — the sensory layer.
 *
 * NEURODIVERGENT RATIONALE:
 * Sensory needs are deeply individual: some ADHD brains settle with cool sage or
 * ocean tones, some with soft lavender, some need a warm low-blue dark surface
 * for evening focus. Research on ADHD-friendly environments converges on SOFT,
 * MUTED blues / greens / earth tones and AGAINST large expanses of saturated
 * red/orange/yellow (over-arousing). Every palette here is desaturated and calm;
 * accents are used at ~10% (the 60-30-10 rule) so the readable surface stays
 * neutral and uncluttered. Offering the choice is itself an accommodation —
 * letting the user tune the app to their own nervous system.
 *
 * Each palette fills three semantic "accent slots" (primary / secondary /
 * tertiary). The CSS variable names are historically the sage / lavender / sand
 * families; a palette simply swaps what hue lives in each slot, so the entire
 * app re-tones without touching a single component.
 */
import type { PaletteId, Settings } from "../state/AppContext";

export interface PaletteMeta {
  id: PaletteId;
  label: string;
  blurb: string;
  /** Light-mode preview swatch: [primary, secondary, tertiary]. */
  swatch: [string, string, string];
}

export const PALETTES: PaletteMeta[] = [
  {
    id: "sage",
    label: "Sage Garden",
    blurb: "Grounding greens & warm sand. Nature tones that quiet a busy mind.",
    swatch: ["#6f9180", "#8a82b5", "#cda06a"],
  },
  {
    id: "coastal",
    label: "Coastal Calm",
    blurb: "Soft ocean blues & sandy beige. Cool, spacious, easy on the eyes.",
    swatch: ["#5c8aa6", "#6e7a9e", "#c0a278"],
  },
  {
    id: "lavender",
    label: "Lavender Dusk",
    blurb: "Muted violet & dusty rose. A gentle, dreamy low-arousal mood.",
    swatch: ["#8274ae", "#a07a94", "#789682"],
  },
  {
    id: "dawn",
    label: "Warm Dawn",
    blurb: "Soft clay & apricot. Cozy warmth without harsh, jarring brights.",
    swatch: ["#a86e62", "#c69868", "#8a7ca6"],
  },
  {
    id: "midnight",
    label: "Midnight",
    blurb: "Warm charcoal, sage & gold. For night owls and low-light focus.",
    swatch: ["#9eb896", "#cda86a", "#201e1b"],
  },
];

export const PALETTE_LABEL: Record<PaletteId, string> = Object.fromEntries(
  PALETTES.map((p) => [p.id, p.label]),
) as Record<PaletteId, string>;

/**
 * Apply every sensory preference to the document root. Driven by CSS variables
 * so themes swap instantly with no React re-render flicker (which is jarring).
 */
export function applyTheme(settings: Settings): void {
  if (typeof document === "undefined") return;
  const el = document.documentElement;
  el.setAttribute("data-theme", settings.theme);
  el.setAttribute("data-palette", settings.palette);
  el.setAttribute("data-text-scale", settings.textScale);
  el.setAttribute("data-motion", settings.motion);
  const meta = document.querySelector('meta[name="theme-color"]');
  meta?.setAttribute(
    "content",
    settings.theme === "dark" ? "#181715" : "#faf9f5",
  );
}
