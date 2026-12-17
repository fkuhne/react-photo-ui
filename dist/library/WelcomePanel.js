import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Button } from "../Button";
import { Dialog } from "../Dialog";
export function WelcomePanel({ title, foot, onClose, children }) {
    return (_jsxs(Dialog, { className: "keys-panel welcome-panel pu-library", "aria-label": title, onClose: () => onClose(), isKeyboardDismissDisabled: true, children: [_jsx("h2", { children: title }), children, _jsxs("div", { className: "welcome-foot", children: [_jsx("span", { children: foot }), _jsx(Button, { variant: "accent", size: "large", "data-check": "welcome-start", onPress: () => onClose(), children: "Close" })] })] }));
}
