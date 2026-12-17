// Copied from PhotoMatch's app/src/Splitter.tsx at its commit 31ff2ae (plan step 5.6, record 0014).
// The bottom side is new, for PhotoDev's strip of photos under the photo (plan step 5.7): the line
// across the top of a panel at the foot, dragged up and down, ↑ and ↓ from the keyboard.
// A side panel's edge (plan step 2.66, record 0052): the thin line between it and the photos,
// dragged to resize the panel, an 8-point band over it taking the pointer. A double click puts the
// panel's usual width back. From the keyboard, as W3C's window splitter: Tab reaches it, ← and →
// move it, Home and End to the panel's least and most, and Enter hides the panel, which its
// button and its key show again, as the line goes with it.
import { useRef, type KeyboardEvent, type PointerEvent } from "react";

/** How far ← and →, or ↑ and ↓, move the line, in points. */
const KEY_STEP = 16;

export function Splitter(props: {
  /** The panel's name, for screen readers: "Folders panel". */
  name: string;
  /** Which side of the photos the panel is on: the bottom for a panel at their foot. */
  side: "left" | "right" | "bottom";
  /** Where the line is, from the window's own side: the panel's width on screen, or its height
   * for a panel at the bottom. */
  at: number;
  least: number;
  most: number;
  /** The panel's element, which the line resizes. */
  controls: string;
  check: string;
  /** A width asked for, or a height, as the line moves; the app keeps it within the limits, and keeps it. */
  onResize: (width: number) => void;
  onReset: () => void;
  onHide: () => void;
}) {
  const { name, side, at, least, most, controls, check, onResize, onReset, onHide } = props;
  const across = side === "bottom";
  const drag = useRef<{ x: number; width: number; frame: number; latest: number } | null>(null);

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.preventDefault();
    // The line keeps the pointer while it's dragged off it; a made-up pointer, as the self-check's,
    // can't be captured, and is dispatched to the line itself.
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // As said.
    }
    drag.current = { x: across ? event.clientY : event.clientX, width: at, frame: 0, latest: at };
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    const moved = (across ? event.clientY : event.clientX) - d.x;
    d.latest = d.width + (side === "left" ? moved : -moved);
    // One layout a frame, however often the pointer reports.
    if (!d.frame)
      d.frame = requestAnimationFrame(() => {
        if (!drag.current) return;
        drag.current.frame = 0;
        onResize(drag.current.latest);
      });
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d) return;
    if (d.frame) cancelAnimationFrame(d.frame);
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
    onResize(d.latest);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    // → moves the line right: a panel on the left grows, one on the right shrinks; ↑ moves it up,
    // and a panel at the bottom grows.
    const towardsPanel = across ? "ArrowDown" : side === "left" ? "ArrowLeft" : "ArrowRight";
    const awayFromPanel = across ? "ArrowUp" : side === "left" ? "ArrowRight" : "ArrowLeft";
    if (event.key === awayFromPanel) onResize(at + KEY_STEP);
    else if (event.key === towardsPanel) onResize(at - KEY_STEP);
    else if (event.key === "Home") onResize(least);
    else if (event.key === "End") onResize(most);
    else if (event.key === "Enter") {
      event.currentTarget.blur();
      onHide();
    } else return;
    // The photos don't move with the line's keys.
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <div
      className={`splitter ${side}`}
      role="separator"
      aria-orientation={across ? "horizontal" : "vertical"}
      aria-label={`Resize the ${name}`}
      aria-controls={controls}
      aria-valuenow={Math.round(at)}
      aria-valuemin={Math.round(least)}
      aria-valuemax={Math.round(most)}
      tabIndex={0}
      data-check={check}
      title={`Drag to resize; double-click for the usual ${across ? "height" : "width"}`}
      style={side === "left" ? { left: at - 4 } : across ? { bottom: at - 4 } : { right: at - 4 }}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={onReset}
      onKeyDown={onKeyDown}
    />
  );
}
