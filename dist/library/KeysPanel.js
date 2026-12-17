import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// Copied from PhotoMatch's app/src/KeysPanel.tsx at its commit 31ff2ae (plan step 5.8, record
// 0014): its layout, with each app's own keys given as `sections` and its title as `title`, in
// place of PhotoMatch's list, which stays PhotoMatch's.
// Every key the app answers to, from Help → Keyboard Shortcuts, or the ? key: in sections listed
// down the left, as Settings' are, one shown at a time; each line a short name, and a dimmer note under
// it only where the key does something more somewhere (PhotoMatch's plan step 2.83, record 0066). ↑ and ↓ move
// between the sections, as the WAI-ARIA pattern for tabs down the side has them.
import { useEffect, useState } from "react";
import { Button } from "../Button";
import { Dialog } from "../Dialog";
// The section last looked at, shown again the next time the keys are, while the app runs.
let lastSection = null;
export function KeysPanel({ sections, title = "Keyboard shortcuts", onClose }) {
    const first = sections.find((s) => s.id === lastSection) ?? sections[0];
    const [section, setSection] = useState(first.id);
    const show = (id) => {
        lastSection = id;
        setSection(id);
    };
    // The focus on the section shown while the panel is open, so that ↑ and ↓ don't move in the
    // Folders panel too, and back where it was after.
    useEffect(() => {
        const before = document.activeElement;
        document.getElementById(`keys-tab-${first.id}`)?.focus();
        return () => before?.focus?.();
        // Once, as the panel opens.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);
    // ↑ and ↓ move between the sections; the app's own keys wait while the panel is open.
    useEffect(() => {
        const onKey = (event) => {
            if (event.key !== "ArrowUp" && event.key !== "ArrowDown")
                return;
            const at = Math.max(0, sections.findIndex((s) => s.id === (lastSection ?? first.id)));
            const next = sections[(at + (event.key === "ArrowDown" ? 1 : sections.length - 1)) % sections.length];
            show(next.id);
            document.getElementById(`keys-tab-${next.id}`)?.focus();
            event.preventDefault();
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [sections, first.id]);
    const shown = sections.find((s) => s.id === section) ?? sections[0];
    return (_jsxs(Dialog, { className: "keys-panel settings-panel shortcuts-panel pu-library", "aria-label": title, onClose: () => onClose(), isKeyboardDismissDisabled: true, children: [_jsxs("div", { className: "settings-nav", role: "tablist", "aria-orientation": "vertical", "aria-label": title, children: [_jsx("h2", { children: title }), sections.map(({ id, name }) => (_jsx("button", { id: `keys-tab-${id}`, className: "settings-tab", role: "tab", "data-check": `keys-${id}`, "aria-selected": id === shown.id, "aria-controls": "keys-section", tabIndex: id === shown.id ? 0 : -1, onClick: () => show(id), children: name }, id)))] }), _jsxs("div", { className: "settings-body", id: "keys-section", role: "tabpanel", "aria-labelledby": `keys-tab-${shown.id}`, children: [_jsx("h3", { children: shown.name }), _jsxs("div", { className: "settings-page", children: [shown.intro && _jsx("p", { className: "keys-intro", children: shown.intro }), _jsx("dl", { className: "keys", children: shown.keys.map(({ keys, what, note }) => (_jsxs("div", { className: "keys-row", children: [_jsx("dt", { children: _jsx("kbd", { children: keys }) }), _jsxs("dd", { children: [what, note && _jsx("span", { className: "keys-note", children: note })] })] }, keys + what))) })] }), _jsx("footer", { children: _jsx(Button, { variant: "accent", size: "large", onPress: () => onClose(), children: "Close" }) })] })] }));
}
