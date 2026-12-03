import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Icon } from "./Icon";
export function Properties({ label, className, children }) {
    return (_jsx("dl", { className: ["pu-properties", className].filter(Boolean).join(" "), "aria-label": label, children: children }));
}
export function Property({ label, children, mixed, mixedText = "Several values", note, warning }) {
    const empty = children === undefined || children === null || children === "" || children === false;
    return (_jsxs("div", { className: "pu-property", "data-mixed": mixed || undefined, children: [_jsx("dt", { className: "pu-property-label", children: label }), _jsxs("dd", { className: "pu-property-value", children: [empty ? _jsx("span", { className: mixed ? "pu-property-mixed" : "pu-property-empty", children: mixed ? mixedText : "—" }) : _jsx("span", { children: children }), note && _jsx("span", { className: "pu-property-note", children: note }), warning && (_jsxs("span", { className: "pu-property-warning", children: [_jsx(Icon, { name: "triangle-alert" }), warning] }))] })] }));
}
