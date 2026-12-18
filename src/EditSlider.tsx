// An editor's slider (plan step 3.1, record 0015), for PhotoDev's develop panel, drawn as
// Lightroom's: the name on the left, the value on the right, a thin groove under them with a ring for
// a handle, and a fill from the slider's zero. On React Aria's Slider, which brings the keys: an arrow
// a step, Shift with an arrow or Page Up and Down a tenth of the range, Home and End the ends. Its
// own: the value typed on a click, or moved by a drag across it; a double-click on the name or the
// groove back to the default; Option, or Alt, held while dragging for a tenth as far.
import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Label, Slider as AriaSlider, SliderThumb, SliderTrack } from "react-aria-components";
import { Swatch } from "./Swatch";

/** `value` kept within `min` and `max`, and on the slider's steps from `min`. */
export function stepValue(value: number, min: number, max: number, step: number): number {
  const within = Math.min(Math.max(value, min), max);
  const steps = Math.round((within - min) / step);
  // The step's decimals, so that 0.1 × 3 reads 0.3, not 0.30000000000000004.
  const decimals = (String(step).split(".")[1] ?? "").length;
  return Math.min(Math.max(Number((min + steps * step).toFixed(decimals)), min), max);
}

/** The first number in a typed text, a minus sign or a decimal comma too, such as "+0,5 EV"; null
 * when there's none. */
export function typedNumber(text: string): number | null {
  const found = text.replace(/−/g, "-").replace(/,/g, ".").match(/[-+]?(\d+\.?\d*|\.\d+)/);
  return found ? Number(found[0]) : null;
}

/** How far a drag moves the value with Option, or Alt, held: a tenth as far. */
export const FINE = 0.1;

export interface EditSliderProps {
  /** The name, on the left. */
  label: ReactNode;
  /** The name for a screen reader, when `label` isn't text. */
  "aria-label"?: string;
  value: number;
  onChange: (value: number) => void;
  minValue: number;
  maxValue: number;
  step?: number;
  /** How the value reads on the right, such as "+0.20 EV". */
  format: (value: number) => string;
  /** What a typed text means, such as kelvin to the slider's position; null keeps the value. Its
   * value is kept within the range only, as the app reads it, since the slider's steps may be
   * coarser than what's typed, as Temp's positions are for kelvin. By default the first number in
   * the text, on the slider's steps. */
  parse?: (text: string) => number | null;
  /** Back to the default, on a double-click on the name or the groove. */
  onReset: () => void;
  /** Whether the value differs from its default: the name then takes the accent. */
  changed: boolean;
  /** Where the fill starts: by default the middle for a slider that goes both ways, the left end
   * for one that starts at nothing; or a value, such as the white as shot. */
  zero?: number;
  /** A coloured groove in place of the fill, as a CSS background, such as Temp's blue to yellow. */
  track?: string;
  /** A colour's swatch before the name, as the colour mixer's. */
  swatch?: string;
  isDisabled?: boolean;
  /** Attributes for the app's own checks, on the slider's root. */
  data?: Record<`data-${string}`, string>;
  className?: string;
}

export function EditSlider({ label, value, onChange, minValue, maxValue, step = 1, format, parse, onReset, changed, zero, track, swatch, isDisabled = false, data, className, ...props }: EditSliderProps) {
  const span = maxValue - minValue;
  const at = (v: number) => (100 * (Math.min(Math.max(v, minValue), maxValue) - minValue)) / span;
  const from = zero ?? (minValue < 0 && maxValue > 0 ? 0 : minValue);
  const trackRef = useRef<HTMLDivElement>(null);
  const valueButton = useRef<HTMLButtonElement>(null);
  const [editing, setEditing] = useState(false);
  // The value now, for the handlers between renders.
  const current = useRef(value);
  current.current = value;

  /** A value from a move, within the range and on the steps unless `onSteps` is false, given only
   * when it changes. */
  const emit = (next: number, onSteps = true) => {
    const kept = onSteps ? stepValue(next, minValue, maxValue, step) : Math.min(Math.max(next, minValue), maxValue);
    if (kept !== current.current) {
      current.current = kept;
      onChange(kept);
    }
  };

  // A drag of the handle or a press on the groove: React Aria's value, and how far it moved since,
  // a tenth of it while Option or Alt is held. `out` keeps what's between steps, so that ten fine
  // moves of a tenth make a step. The keys go through as React Aria makes them.
  const drag = useRef<{ fine: boolean; last: { raw: number; out: number } | null; end: () => void } | null>(null);
  // A slider gone mid-drag, such as a section folded, leaves no listener behind.
  useEffect(() => () => drag.current?.end(), []);
  const onPointerDownCapture = (e: ReactPointerEvent) => {
    if (isDisabled || e.button !== 0) return;
    drag.current?.end();
    const move = (m: PointerEvent) => {
      if (drag.current) drag.current.fine = m.altKey;
    };
    const end = () => {
      drag.current = null;
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", end, true);
      window.removeEventListener("pointercancel", end, true);
    };
    drag.current = { fine: e.altKey, last: null, end };
    // On the window, capturing, so that it's read before React Aria's own listener moves the value.
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", end, true);
    window.addEventListener("pointercancel", end, true);
  };
  const onSliderChange = (raw: number) => {
    const d = drag.current;
    if (!d) return emit(raw);
    const last = d.last ?? { raw: current.current, out: current.current };
    const out = last.out + (raw - last.raw) * (d.fine ? FINE : 1);
    d.last = { raw, out };
    emit(out);
  };

  // A drag across the value moves it, the groove's width for the whole range; a click without a
  // drag, or Enter, opens the field to type in.
  const scrub = useRef<{ x: number; out: number; moved: boolean } | null>(null);
  const scrubbed = useRef(false);
  const onValueDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
    if (isDisabled || e.button !== 0) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // A pointer the browser doesn't know, as a check's own, isn't captured; the moves still come.
    }
    scrub.current = { x: e.clientX, out: current.current, moved: false };
    scrubbed.current = false;
  };
  const onValueMove = (e: ReactPointerEvent<HTMLButtonElement>) => {
    const s = scrub.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (!s.moved && Math.abs(dx) < 3) return;
    s.moved = true;
    s.x = e.clientX;
    const width = trackRef.current?.getBoundingClientRect().width || 200;
    s.out = Math.min(Math.max(s.out + (dx / width) * span * (e.altKey ? FINE : 1), minValue), maxValue);
    emit(s.out);
  };
  const onValueUp = () => {
    scrubbed.current = scrub.current?.moved ?? false;
    scrub.current = null;
  };

  const commit = (text: string, refocus: boolean) => {
    const typed = (parse ?? typedNumber)(text);
    if (typed !== null && Number.isFinite(typed)) emit(typed, !parse);
    setEditing(false);
    if (refocus) requestAnimationFrame(() => valueButton.current?.focus());
  };
  const onFieldKey = (e: ReactKeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      commit(e.currentTarget.value, true);
    } else if (e.key === "Escape") {
      e.preventDefault();
      e.stopPropagation();
      setEditing(false);
      requestAnimationFrame(() => valueButton.current?.focus());
    }
  };

  const reset = () => {
    if (!isDisabled) onReset();
  };
  // A fill from the left end starts at the groove's own end, half a handle before the track's.
  const start = at(Math.min(from, value));
  const vars: Record<string, string> = track ? { "--pu-edit-track": track } : { "--pu-edit-from": start === 0 ? "-7px" : `${start}%`, "--pu-edit-to": `${at(Math.max(from, value))}%` };
  const style = vars as CSSProperties;
  const classes = ["pu-edit-slider", changed && "pu-edit-slider--changed", track && "pu-edit-slider--coloured", className].filter(Boolean).join(" ");
  return (
    <AriaSlider {...props} {...data} value={value} onChange={onSliderChange} minValue={minValue} maxValue={maxValue} step={step} isDisabled={isDisabled} className={classes}>
      <Label className="pu-edit-slider-name" onDoubleClick={reset} title="Double-click to reset">
        {swatch && <Swatch colour={swatch} />}
        {label}
      </Label>
      {editing ? (
        <input
          className="pu-edit-slider-field"
          aria-label={typeof label === "string" ? label : props["aria-label"]}
          defaultValue={format(value)}
          autoFocus
          onFocus={(e) => e.currentTarget.select()}
          onKeyDown={onFieldKey}
          onBlur={(e) => commit(e.currentTarget.value, false)}
        />
      ) : (
        <button
          ref={valueButton}
          type="button"
          className="pu-edit-slider-value"
          disabled={isDisabled}
          title="Click to type a value, or drag across it"
          onPointerDown={onValueDown}
          onPointerMove={onValueMove}
          onPointerUp={onValueUp}
          onPointerCancel={onValueUp}
          onClick={() => {
            if (scrubbed.current) scrubbed.current = false;
            else setEditing(true);
          }}
        >
          {format(value)}
        </button>
      )}
      <div className="pu-edit-slider-groove" style={style} onPointerDownCapture={onPointerDownCapture} onDoubleClick={reset} title="Double-click to reset">
        <SliderTrack ref={trackRef} className="pu-edit-slider-track">
          {!track && <span className="pu-edit-slider-fill" />}
          <SliderThumb className="pu-edit-slider-thumb" />
        </SliderTrack>
      </div>
    </AriaSlider>
  );
}
