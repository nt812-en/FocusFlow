/**
 * Soundscape — pick a calming background texture (or silence).
 *
 * NEURODIVERGENT RATIONALE:
 * Auditory needs split sharply: steady sound masks distraction for some and
 * overwhelms others, and the "right" texture is personal. So sound is opt-in,
 * quiet by design, and offered as a small menu rather than forced. The choice is
 * persisted and applied app-wide via the same flag the header toggle uses, so it
 * stays consistent everywhere.
 */
import type { ComponentType } from "react";
import { useApp } from "../../state/AppContext";
import type { SoundscapeId } from "../../state/AppContext";
import type { IconProps } from "../icons";
import { Sunrise, Waves, Droplet } from "../icons";

const OPTIONS: {
  id: SoundscapeId;
  label: string;
  blurb: string;
  Icon: ComponentType<IconProps>;
}[] = [
  { id: "ambient", label: "Warm ambient", blurb: "A soft pad + gentle hush.", Icon: Sunrise },
  { id: "brown", label: "Brown noise", blurb: "Deep, enveloping, low.", Icon: Waves },
  { id: "rain", label: "Soft rain", blurb: "A light, shifting wash.", Icon: Droplet },
];

export function Soundscape() {
  const { state, dispatch } = useApp();
  const { soundOn, soundscape } = state.settings;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between rounded-2xl border border-hairline bg-surface-raised/50 px-4 py-3">
        <div>
          <p className="text-sm font-medium text-ink">Ambient sound</p>
          <p className="text-xs text-muted">Quiet by design. Off is always okay.</p>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={soundOn}
          onClick={() => dispatch({ type: "UPDATE_SETTINGS", settings: { soundOn: !soundOn } })}
          className={`relative h-7 w-12 rounded-full transition-colors ${
            soundOn ? "bg-sage-deep" : "bg-hairline"
          }`}
        >
          <span
            className={`absolute top-1 h-5 w-5 rounded-full bg-surface-raised transition-all ${
              soundOn ? "left-6" : "left-1"
            }`}
          />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
        {OPTIONS.map((o) => {
          const active = soundscape === o.id;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() =>
                dispatch({
                  type: "UPDATE_SETTINGS",
                  settings: { soundscape: o.id, soundOn: true },
                })
              }
              aria-pressed={active}
              className={`flex flex-col items-start gap-1 rounded-2xl border p-4 text-left transition-colors ${
                active
                  ? "border-sage-deep bg-sage-soft/50"
                  : "border-hairline bg-surface-raised/60 hover:bg-surface-soft"
              }`}
            >
              <o.Icon size={22} className={active ? "text-sage-deep" : "text-muted"} />
              <span className="text-sm font-medium text-ink">{o.label}</span>
              <span className="text-xs text-muted">{o.blurb}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
