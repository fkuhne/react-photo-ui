import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// File → Rename…, F2 (plan step 2.72, record 0057): one photo by its name typed, or many by a
// pattern of text and parts, with every photo's name before and after, as the core checks them,
// before anything is renamed. Over the window, as Settings is.
//
// From PhotoMatch's app/src/RenamePanel.tsx at 342e5af (plan step 5.5, record 0014). Changed: its
// imports; the core's two calls, by the folder open's generation there, are the app's callbacks,
// `check` and `modifiedTimes`; and the dialog's frame carries `pu-library`, as it opens outside the
// app's view, so that library.css reaches it.
import { useEffect, useMemo, useRef, useState } from "react";
import { dateIn, extensionOf, namesFor, parse, PARTS, READY, stemOf, whenOf } from "./naming";
import { Button } from "../Button";
import { Dialog } from "../Dialog";
import { Field } from "../Field";
import { RadioGroup, Segmented } from "../Choices";
import { Select } from "../Select";
import { afterClosing } from "./focusing";
/** Whether the buttons go as a Mac's, Cancel before the action: PhotoMatch's nativeMenu.ts's. */
const IS_MAC = typeof navigator !== "undefined" && navigator.userAgent.includes("Mac");
/** Why a name can't be had, in a photographer's words. */
function faultText(fault) {
    switch (fault.kind) {
        case "empty":
            return "No name";
        case "character":
            return fault.character.charCodeAt(0) < 32 ? "Not allowed: a tab or a line break" : `Not allowed: “${fault.character}”`;
        case "ending":
            return "Can't end with a space or a period";
        case "hidden":
            return "Can't begin with a period: the photo would be hidden";
        case "reserved":
            return `“${fault.name}” is a name Windows keeps for itself`;
        case "tooLong":
            return "Too long";
    }
}
const SAMPLE = { year: "2026", month: "11", day: "24", time: "140307", fromFile: false };
const DATE_FORMS = ["dashed", "compact"];
/** How long the list waits for the typing to pause before the core checks the names. */
const CHECK_AFTER_MS = 120;
export function RenamePanel({ check, modifiedTimes, photos, renamer, onRename, onClose, }) {
    const one = photos.length === 1;
    const [byPattern, setByPattern] = useState(!one);
    const [typed, setTyped] = useState(one ? stemOf(photos[0].name) : "");
    const [pattern, setPattern] = useState(renamer.pattern);
    const [date, setDate] = useState(renamer.date);
    const [digits, setDigits] = useState(renamer.digits);
    const [start, setStart] = useState(1);
    const [keepBoth, setKeepBoth] = useState(true);
    const [times, setTimes] = useState(new Map());
    const [checks, setChecks] = useState(null);
    const field = useRef(null);
    // The files' times, for the photos with no capture time.
    useEffect(() => {
        const undated = photos.filter((p) => !p.capturedAt).map((p) => p.index);
        if (!undated.length || !modifiedTimes)
            return;
        modifiedTimes(undated)
            .then((ms) => setTimes(new Map(undated.map((index, k) => [index, ms[k]]))))
            .catch(() => { });
    }, [modifiedTimes, photos]);
    // The field, focused; one photo's name selected, as Finder's.
    useEffect(() => {
        field.current?.focus();
        if (!byPattern)
            field.current?.select();
    }, [byPattern]);
    const settings = { pattern, date, digits };
    const whens = useMemo(() => photos.map((p) => whenOf(p.capturedAt, times.get(p.index))), [photos, times]);
    const { unknown } = parse(pattern);
    const stems = useMemo(() => (byPattern ? namesFor(pattern, photos.map((p, k) => ({ name: p.name, when: whens[k] })), { pattern, date, digits }, start) : [typed]), [byPattern, pattern, date, digits, start, typed, photos, whens]);
    const names = photos.map((p, k) => ({ index: p.index, stem: stems[k] ?? "" }));
    const key = JSON.stringify(names);
    // The core's word on each name, once the typing pauses.
    useEffect(() => {
        let current = true;
        const timer = setTimeout(() => {
            check(names)
                .then((found) => current && setChecks({ for: key, by: new Map(found.map((c) => [c.index, c])) }))
                .catch(() => { });
        }, CHECK_AFTER_MS);
        return () => {
            current = false;
            clearTimeout(timer);
        };
        // `key` stands for `names`.
    }, [check, key]);
    const checked = checks?.for === key ? checks.by : null;
    const rows = photos.map((p, k) => ({ photo: p, after: `${stems[k]}${extensionOf(p.name)}`, check: checked?.get(p.index), fromFile: byPattern && whens[k]?.fromFile && /\{\s*(date|time)\s*\}/i.test(pattern) }));
    const faults = rows.filter((r) => r.check?.fault).length;
    const shared = rows.filter((r) => r.check?.shared).length;
    const taken = rows.filter((r) => r.check?.taken && !r.check.fault && !r.check.shared).length;
    const changing = rows.filter((r) => r.check && !r.check.unchanged).length;
    const going = changing - (keepBoth ? 0 : taken);
    const able = checked !== null && !unknown && !faults && !shared && going > 0;
    const count = (n) => `${n.toLocaleString()} photo${n === 1 ? "" : "s"}`;
    const status = unknown
        ? `${unknown} isn't a part: use ${PARTS.map((p) => `{${p}}`).join(", ")}`
        : faults
            ? `${count(faults)} would get a name that isn't allowed`
            : shared
                ? `${count(shared)} would get the same name: add {Sequence} or {Time}`
                : checked === null
                    ? "Checking the names…"
                    : changing === 0
                        ? "The names stay as they are"
                        : [count(photos.length), taken && `${taken.toLocaleString()} name${taken === 1 ? "" : "s"} taken`].filter(Boolean).join(" · ");
    const rename = () => {
        if (!able)
            return;
        onRename(names, keepBoth, byPattern ? settings : null);
    };
    /** A part put in the pattern where the cursor is, as Insert does. */
    const insert = (part) => {
        const input = field.current;
        const at = input?.selectionStart ?? pattern.length;
        const to = input?.selectionEnd ?? at;
        const text = `{${part}}`;
        setPattern(pattern.slice(0, at) + text + pattern.slice(to));
        requestAnimationFrame(() => {
            input?.focus();
            input?.setSelectionRange(at + text.length, at + text.length);
        });
    };
    return (_jsx(Dialog, { className: "keys-panel rename-panel pu-library", "aria-label": "Rename", "data-check": "rename-panel", onClose: () => onClose(), isKeyboardDismissDisabled: true, children: _jsxs("div", { className: "rename-keys", onKeyDown: (e) => {
                if (e.key === "Enter" && !(e.target instanceof HTMLButtonElement)) {
                    e.preventDefault();
                    rename();
                }
                else if (e.key === "Escape") {
                    e.preventDefault();
                    onClose();
                }
            }, children: [_jsx("h2", { children: one ? `Rename ${photos[0].name}` : `Rename ${count(photos.length)}` }), !byPattern ? (_jsxs("div", { className: "rename-row", children: [_jsxs("label", { className: "rename-name", children: [_jsx("span", { className: "setting-name", children: "Name" }), _jsxs("span", { className: "rename-typed", children: [_jsx(Field, { ref: field, "data-check": "rename-name", value: typed, spellCheck: false, onChange: (e) => setTyped(e.target.value) }), _jsx("span", { className: "rename-extension", children: extensionOf(photos[0].name) })] })] }), _jsx(Button, { variant: "quiet", "data-check": "rename-use-pattern", onPress: () => setByPattern(true), children: "Use a pattern\u2026" })] })) : (_jsxs(_Fragment, { children: [_jsxs("div", { className: "rename-row", children: [_jsxs("label", { className: "rename-name", children: [_jsx("span", { className: "setting-name", children: "Pattern" }), _jsx(Field, { ref: field, "data-check": "rename-pattern", value: pattern, spellCheck: false, onChange: (e) => setPattern(e.target.value) })] }), _jsx(Select, { "aria-label": "Ready patterns", "data-check": "rename-ready", className: "rename-ready", placeholder: "Ready patterns\u2026", options: READY.map((r) => ({ id: r.pattern, name: r.name })), value: null, onChange: (pattern) => {
                                        setPattern(String(pattern));
                                        afterClosing(() => field.current?.focus());
                                    } })] }), _jsxs("div", { className: "rename-row rename-parts", children: [_jsx("span", { className: "setting-name", children: "Insert" }), PARTS.map((part) => (_jsx(Button, { "data-check": `rename-insert-${part.toLowerCase()}`, onPress: () => insert(part), children: part }, part))), one && (_jsx(Button, { variant: "quiet", onPress: () => setByPattern(false), children: "Type a name" }))] }), _jsxs("div", { className: "rename-row rename-options", children: [_jsx("span", { className: "setting-name", id: "rename-date", children: "Date" }), _jsx(Segmented, { "aria-labelledby": "rename-date", options: DATE_FORMS.map((form) => ({ id: form, name: dateIn(SAMPLE, form), data: { "data-check": `rename-date-${form}` } })), value: date, onChange: (form) => setDate(form) }), _jsxs("label", { children: [_jsx("span", { className: "setting-name", children: "Sequence from" }), _jsx(Field, { type: "number", min: 0, max: 999999, "data-check": "rename-start", value: start, onChange: (e) => setStart(Math.max(0, Math.min(999999, Math.floor(Number(e.target.value) || 0)))) })] }), _jsxs("label", { children: [_jsx("span", { className: "setting-name", children: "Digits" }), _jsx(Field, { type: "number", min: 1, max: 6, "data-check": "rename-digits", value: digits, onChange: (e) => setDigits(Math.max(1, Math.min(6, Math.floor(Number(e.target.value) || 1)))) })] })] })] })), _jsx("ol", { className: "rename-list", "data-check": "rename-list", "aria-label": "The new names", children: rows.map(({ photo, after, check, fromFile }) => {
                        const note = check?.fault ? faultText(check.fault) : check?.shared ? "Same as another" : check?.taken ? (keepBoth ? "Taken: numbered" : "Taken: skipped") : fromFile ? "Dated by its file" : null;
                        return (_jsxs("li", { className: check?.fault || check?.shared ? "rename-wrong" : check?.taken ? "rename-taken" : undefined, children: [_jsx("span", { className: "rename-before", children: photo.name }), _jsx("span", { className: "rename-arrow", "aria-hidden": true, children: "\u2192" }), _jsx("span", { className: "rename-after", children: after }), note && _jsx("span", { className: "rename-note", children: note })] }, photo.index));
                    }) }), taken > 0 && !faults && !shared && (_jsx(RadioGroup, { className: "rename-row", label: "When a name is taken", options: [
                        { id: "keep", name: "Keep both, numbering the new name", data: { "data-check": "rename-keep-both" } },
                        { id: "skip", name: `Skip ${taken === 1 ? "that photo" : "those photos"}`, data: { "data-check": "rename-skip" } },
                    ], value: keepBoth ? "keep" : "skip", onChange: (choice) => setKeepBoth(choice === "keep") })), _jsxs("div", { className: "rename-footer", children: [_jsx("span", { className: `rename-status${unknown || faults || shared ? " rename-status-wrong" : ""}`, "data-check": "rename-status", children: status }), _jsx("span", { className: "rename-buttons", children: IS_MAC ? (_jsxs(_Fragment, { children: [_jsx(Button, { size: "large", onPress: () => onClose(), children: "Cancel" }), _jsx(Button, { variant: "accent", size: "large", "data-check": "rename-go", isDisabled: !able, onPress: () => rename(), children: "Rename" })] })) : (_jsxs(_Fragment, { children: [_jsx(Button, { variant: "accent", size: "large", "data-check": "rename-go", isDisabled: !able, onPress: () => rename(), children: "Rename" }), _jsx(Button, { size: "large", onPress: () => onClose(), children: "Cancel" })] })) })] })] }) }));
}
