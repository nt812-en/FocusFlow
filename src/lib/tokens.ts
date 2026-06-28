/**
 * tokens.ts — TS mirror of design values needed in JS (SVG strokes, gradients,
 * canvas particles) where Tailwind classes can't reach.
 *
 * These hexes match the CSS variables in index.css (light theme). Components
 * that must read live theme colors at runtime use getThemeColor() so SVG/canvas
 * visuals also respond to the dark calm theme.
 */

export const palette = {
  canvas: "#faf9f5",
  surfaceSoft: "#f5f0e8",
  surfaceCard: "#efe9de",
  hairline: "#e6dfd8",
  ink: "#141413",
  body: "#3d3d3a",
  muted: "#6c6a64",
  sage: "#9cb8a6",
  sageDeep: "#6f9180",
  lavender: "#b9b3d6",
  lavenderDeep: "#8a82b5",
  sand: "#e8c9a0",
  sandDeep: "#cda06a",
} as const;

/** Read a live CSS variable like "--c-sage" (stored as "r g b") into [r,g,b]. */
export function readVarTriplet(varName: string): [number, number, number] {
  if (typeof window === "undefined") return [156, 184, 166];
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  const parts = raw.split(/\s+/).map((n) => parseInt(n, 10));
  if (parts.length === 3 && parts.every((n) => Number.isFinite(n))) {
    return [parts[0], parts[1], parts[2]];
  }
  return [156, 184, 166];
}

/** Interpolate between two live theme CSS variables. t=0 → a, t=1 → b. */
export function lerpVarColor(varA: string, varB: string, t: number): string {
  const clamp = Math.max(0, Math.min(1, t));
  const a = readVarTriplet(varA);
  const b = readVarTriplet(varB);
  const r = Math.round(a[0] + (b[0] - a[0]) * clamp);
  const g = Math.round(a[1] + (b[1] - a[1]) * clamp);
  const bl = Math.round(a[2] + (b[2] - a[2]) * clamp);
  return `rgb(${r}, ${g}, ${bl})`;
}

/** Read a live CSS custom property (e.g. "--c-sage") as an `rgb()` string. */
export function getThemeColor(varName: string, alpha = 1): string {
  if (typeof window === "undefined") return "#9cb8a6";
  const raw = getComputedStyle(document.documentElement)
    .getPropertyValue(varName)
    .trim();
  if (!raw) return "#9cb8a6";
  return alpha === 1 ? `rgb(${raw})` : `rgb(${raw} / ${alpha})`;
}

/** Linear-interpolate two hex colors. t = 0 → a, t = 1 → b. */
export function lerpHex(a: string, b: string, t: number): string {
  const clamp = Math.max(0, Math.min(1, t));
  const pa = hexToRgb(a);
  const pb = hexToRgb(b);
  const r = Math.round(pa.r + (pb.r - pa.r) * clamp);
  const g = Math.round(pa.g + (pb.g - pa.g) * clamp);
  const bl = Math.round(pa.b + (pb.b - pa.b) * clamp);
  return `rgb(${r}, ${g}, ${bl})`;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  const bigint = parseInt(clean, 16);
  return {
    r: (bigint >> 16) & 255,
    g: (bigint >> 8) & 255,
    b: bigint & 255,
  };
}
