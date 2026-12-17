// The button that shows or hides a panel, from PhotoMatch's app/src/PanelButton.tsx at its commit
// 342e5af (plan step 5.4): a window, its column on the panel's side filled while the panel shows,
// drawn here, as SF Symbols are for Apple's systems alone; and, new here, its band along the
// bottom, for a strip of photos under the one being edited, as PhotoDev's.
import { ToggleButton } from "./Choices";

export type PanelSide = "left" | "right" | "bottom";

export interface PanelButtonProps {
  /** The panel's name, as the tooltip says it: "Show Library Panel". */
  name: string;
  side: PanelSide;
  shown: boolean;
  /** The key that does the same, named in the tooltip. */
  keyName?: string;
  onToggle: () => void;
  className?: string;
  /** For an app's self-check. */
  check?: string;
}

export function PanelButton({ name, side, shown, keyName, onToggle, className, check }: PanelButtonProps) {
  const tip = `${shown ? "Hide" : "Show"} ${name}${keyName ? ` (${keyName})` : ""}`;
  // The panel's part of the window, and the line that sets it apart.
  const part =
    side === "bottom"
      ? { rect: { x: 1.5, y: 8.5, width: 15, height: 4 }, line: { x1: 1, y1: 8.5, x2: 17, y2: 8.5 } }
      : { rect: { x: side === "left" ? 1.5 : 11, y: 1.5, width: 5.5, height: 11 }, line: { x1: side === "left" ? 7 : 11, y1: 1, x2: side === "left" ? 7 : 11, y2: 13 } };
  return (
    <ToggleButton
      variant="quiet"
      className={["pu-panel-button", `pu-panel-button--${side}`, className].filter(Boolean).join(" ")}
      data-check={check}
      aria-label={name}
      isSelected={shown}
      title={tip}
      onChange={() => onToggle()}
    >
      <svg viewBox="0 0 18 14" aria-hidden="true">
        <rect x="0.75" y="0.75" width="16.5" height="12.5" rx="2" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <rect className="pu-panel-button-part" {...part.rect} rx="1" />
        <line {...part.line} stroke="currentColor" strokeWidth="1.5" />
      </svg>
    </ToggleButton>
  );
}
