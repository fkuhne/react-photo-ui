import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// The button that shows or hides a panel, from PhotoMatch's app/src/PanelButton.tsx at its commit
// 342e5af (plan step 5.4): a window, its column on the panel's side filled while the panel shows,
// drawn here, as SF Symbols are for Apple's systems alone; and, new here, its band along the
// bottom, for a strip of photos under the one being edited, as PhotoDev's.
import { ToggleButton } from "./Choices";
export function PanelButton({ name, side, shown, keyName, onToggle, className, check }) {
    const tip = `${shown ? "Hide" : "Show"} ${name}${keyName ? ` (${keyName})` : ""}`;
    // The panel's part of the window, and the line that sets it apart.
    const part = side === "bottom"
        ? { rect: { x: 1.5, y: 8.5, width: 15, height: 4 }, line: { x1: 1, y1: 8.5, x2: 17, y2: 8.5 } }
        : { rect: { x: side === "left" ? 1.5 : 11, y: 1.5, width: 5.5, height: 11 }, line: { x1: side === "left" ? 7 : 11, y1: 1, x2: side === "left" ? 7 : 11, y2: 13 } };
    return (_jsx(ToggleButton, { variant: "quiet", className: ["pu-panel-button", `pu-panel-button--${side}`, className].filter(Boolean).join(" "), "data-check": check, "aria-label": name, isSelected: shown, title: tip, onChange: () => onToggle(), children: _jsxs("svg", { viewBox: "0 0 18 14", "aria-hidden": "true", children: [_jsx("rect", { x: "0.75", y: "0.75", width: "16.5", height: "12.5", rx: "2", fill: "none", stroke: "currentColor", strokeWidth: "1.5" }), _jsx("rect", { className: "pu-panel-button-part", ...part.rect, rx: "1" }), _jsx("line", { ...part.line, stroke: "currentColor", strokeWidth: "1.5" })] }) }));
}
