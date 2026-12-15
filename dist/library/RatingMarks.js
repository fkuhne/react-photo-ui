import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { stars } from "./format";
import { LABEL_NAMES, PICK_NAMES } from "./filters";
export function RatingMarks({ rating }) {
    return (_jsxs("span", { className: "rating-marks", children: [rating.label !== "none" && _jsx(LabelDot, { label: rating.label }), rating.stars > 0 && (_jsx("span", { className: "stars", "aria-label": `${rating.stars} stars`, children: stars(rating.stars) })), rating.pick !== "unpicked" && _jsx(PickMark, { pick: rating.pick })] }));
}
export function LabelDot({ label }) {
    return _jsx("span", { className: `label-dot ${label}`, "data-label": label, role: "img", "aria-label": LABEL_NAMES[label], title: LABEL_NAMES[label] });
}
/** A flag for a pick, a struck circle for a reject, and an empty flag for neither. */
export function PickMark({ pick }) {
    if (pick === "rejected") {
        return (_jsxs("svg", { className: "reject", viewBox: "0 0 12 12", role: "img", "aria-label": PICK_NAMES.rejected, children: [_jsx("title", { children: PICK_NAMES.rejected }), _jsx("circle", { cx: "6", cy: "6", r: "4.6", fill: "none", stroke: "currentColor", strokeWidth: "1.5" }), _jsx("path", { d: "M2.8 9.2l6.4-6.4", stroke: "currentColor", strokeWidth: "1.5" })] }));
    }
    return (_jsxs("svg", { className: pick === "picked" ? "flag" : "flag unpicked", viewBox: "0 0 12 12", role: "img", "aria-label": PICK_NAMES[pick], children: [_jsx("title", { children: PICK_NAMES[pick] }), _jsx("path", { d: "M2.5 1v10.5", stroke: "currentColor", strokeWidth: "1.4", strokeLinecap: "round" }), _jsx("path", { d: "M2.5 1.5h7L7.7 4.25 9.5 7h-7z", fill: pick === "picked" ? "currentColor" : "none", stroke: "currentColor", strokeWidth: "1" })] }));
}
