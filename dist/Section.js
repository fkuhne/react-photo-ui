import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button, Disclosure, DisclosurePanel, Heading } from "react-aria-components";
import { Icon } from "./Icon";
export function Section({ title, extra, summary, level = 3, className, children, ...props }) {
    return (_jsxs(Disclosure, { ...props, className: ["pu-section", className].filter(Boolean).join(" "), children: [_jsxs("div", { className: "pu-section-header", children: [_jsx(Heading, { level: level, className: "pu-section-heading", children: _jsxs(Button, { slot: "trigger", className: "pu-section-trigger", children: [_jsx(Icon, { name: "chevron-down", className: "pu-section-chevron" }), _jsx("span", { className: "pu-section-title", children: title })] }) }), extra && _jsx("div", { className: "pu-section-extra", children: extra })] }), summary && _jsx("div", { className: "pu-section-summary", children: summary }), _jsx(DisclosurePanel, { className: "pu-section-panel", children: children })] }));
}
