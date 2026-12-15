import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
// From PhotoMatch's app/src/ComboField.tsx at its commit 342e5af (plan step 5.2, record 0014): the design system's controls imported from beside it.
// A filter field: type a value, or choose one of the folder's own from the list below it.
// Empty means Any, and the circled × inside it goes back to Any. An empty field shows, in grey,
// its hint: the folder's own bound, such as its earliest day (plan step 2.47); else "Any".
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "../Button";
import { Field } from "../Field";
import { Icon } from "../Icon";
export function ComboField({ name, value, options, format, parse, onChange, hint }) {
    /** What's typed, while the field is being edited. */
    const [text, setText] = useState(null);
    const [active, setActive] = useState(-1);
    const [invalid, setInvalid] = useState(false);
    const inputRef = useRef(null);
    /** Set while the field gives up the focus itself, so leaving it doesn't take what's typed again. */
    const finishing = useRef(false);
    const editing = text !== null;
    const shown = value === null ? "" : format(value);
    // While typing something new, list the values that contain it; otherwise list them all.
    const listed = editing && text.trim() && text !== shown ? options.filter((o) => format(o).toLowerCase().includes(text.trim().toLowerCase())) : options;
    /** Ends the editing, with a new value or none, and hands the keys back to the app. */
    const finish = (next) => {
        if (next)
            onChange(next.value);
        setText(null);
        setInvalid(false);
        finishing.current = true;
        inputRef.current?.blur();
        finishing.current = false;
    };
    /** Takes what's typed: empty is Any; a value not understood stays, marked, to fix. */
    const commitTyped = () => {
        if (!editing || text === shown)
            return finish();
        if (!text.trim())
            return finish({ value: null });
        const parsed = parse(text);
        if (parsed === null)
            return setInvalid(true);
        finish({ value: parsed });
    };
    function onKeyDown(event) {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            const step = event.key === "ArrowDown" ? 1 : -1;
            setActive((a) => Math.min(listed.length - 1, Math.max(-1, a + step)));
        }
        else if (event.key === "Enter") {
            event.preventDefault();
            if (active >= 0 && listed[active] !== undefined)
                finish({ value: listed[active] });
            else
                commitTyped();
        }
        else if (event.key === "Escape") {
            event.preventDefault();
            finish();
        }
    }
    return (_jsxs("div", { className: `combo${invalid ? " invalid" : ""}`, children: [_jsx(Field, { ref: inputRef, type: "text", "aria-label": name, "data-check": name, placeholder: hint ?? "Any", spellCheck: false, autoComplete: "off", value: editing ? text : shown, onFocus: (e) => {
                    setText(shown);
                    setActive(-1);
                    e.currentTarget.select();
                }, onChange: (e) => {
                    setText(e.target.value);
                    setActive(-1);
                    setInvalid(false);
                }, onBlur: () => {
                    if (finishing.current || !editing)
                        return;
                    // Leaving takes what's typed; a value not understood puts back the one before.
                    const parsed = text.trim() ? parse(text) : null;
                    if (text !== shown && (parsed !== null || !text.trim()))
                        onChange(parsed);
                    setText(null);
                    setInvalid(false);
                }, onKeyDown: onKeyDown }), value !== null && !editing ? (_jsx(ClearButton, { name: name, onClear: () => onChange(null) })) : (_jsx(Icon, { name: "chevron-down", className: "combo-arrow" })), editing && listed.length > 0 && (_jsx(OptionList, { anchor: inputRef, labels: listed.map(format), active: active, onChoose: (i) => finish({ value: listed[i] }) }))] }));
}
/** A circled ×, to clear a filter back to Any. */
export function ClearButton({ name, onClear }) {
    return (_jsx(Button, { variant: "quiet", className: "clear", "aria-label": `Clear ${name}`, title: "Back to Any", "data-check": `clear-${name}`, onPress: () => onClear(), children: _jsxs("svg", { viewBox: "0 0 16 16", "aria-hidden": true, children: [_jsx("circle", { cx: "8", cy: "8", r: "7", fill: "none", stroke: "currentColor", strokeWidth: "1.3" }), _jsx("path", { d: "M5.5 5.5l5 5M10.5 5.5l-5 5", stroke: "currentColor", strokeWidth: "1.3", strokeLinecap: "round" })] }) }));
}
/** The values to choose from, under the field. Placed on the page itself, so the panel's
 * scrolling never cuts it off. */
function OptionList(props) {
    const { anchor, labels, active, onChoose } = props;
    const [place, setPlace] = useState({ visibility: "hidden" });
    const listRef = useRef(null);
    useLayoutEffect(() => {
        const field = anchor.current?.parentElement?.getBoundingClientRect();
        if (!field)
            return;
        const below = window.innerHeight - field.bottom - 8;
        const height = Math.min(listRef.current?.scrollHeight ?? 0, 240);
        const up = below < height && field.top > below;
        setPlace({ left: field.left, width: field.width, ...(up ? { bottom: window.innerHeight - field.top + 2 } : { top: field.bottom + 2 }) });
    }, [anchor, labels.length]);
    useEffect(() => {
        listRef.current?.children[active]?.scrollIntoView({ block: "nearest" });
    }, [active]);
    // The list stays where it opened, so scrolling the panel under it closes it.
    useEffect(() => {
        const close = (e) => listRef.current?.contains(e.target) || anchor.current?.blur();
        window.addEventListener("scroll", close, true);
        return () => window.removeEventListener("scroll", close, true);
    }, [anchor]);
    return (_jsx("ul", { ref: listRef, className: "combo-list pu-popover", role: "listbox", style: place, children: labels.map((label, i) => (_jsx("li", { role: "option", "aria-selected": i === active, className: "pu-listbox-item", "data-focused": i === active || undefined, 
            // Chosen before the field loses the focus.
            onMouseDown: (e) => {
                e.preventDefault();
                onChoose(i);
            }, children: label }, label))) }));
}
