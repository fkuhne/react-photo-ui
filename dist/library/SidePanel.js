import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { Select } from "../Select";
import { afterClosing, blurFocus } from "./focusing";
import { GROUP_KEYS, GROUP_NAMES, GROUP_WAYS } from "./grouping";
import { SORT_KEYS, SORT_NAMES, SORT_WAYS, wayOf } from "./sorting";
/** A section of the side panel, its header a button that folds it away. `extra` sits at the
 * header's right, such as Clear all; `summary` shows under it, folded or not. */
export function PanelSection(props) {
    const { name, open, onToggle, className, extra, summary, children } = props;
    return (_jsxs("section", { className: `panel-section${className ? ` ${className}` : ""}${open ? "" : " folded"}`, "aria-label": name, children: [_jsxs("header", { children: [_jsx("h2", { children: _jsxs("button", { className: "section-toggle", "aria-expanded": open, "data-check": `toggle-${name}`, onClick: onToggle, children: [_jsx("svg", { className: "chevron", width: "14", height: "14", viewBox: "0 0 14 14", "aria-hidden": "true", children: _jsx("path", { d: "M2.5 4.5h9L7 10.5z" }) }), name] }) }), extra] }), summary, open && children] }));
}
/** The order, and the way it runs, as two dropdowns (plan steps 2.32, 2.38 and 2.39); under them,
 * Group By and the way its sections run (plan step 2.45). Folder is offered when the photos come
 * from more than one. */
export function SortSection(props) {
    const { sort, onSort, onWay, grouping, onGroup, onGroupWay, severalFolders, open, onToggle } = props;
    const groupings = GROUP_KEYS.filter((key) => key !== "folder" || severalFolders || grouping.key === "folder");
    return (_jsxs(PanelSection, { name: "Sort", className: "sort-section", open: open, onToggle: onToggle, children: [_jsxs("div", { className: "sort-fields", children: [_jsx(Select, { "aria-label": "Sort by", "data-check": "sort-by", "data-value": sort.key, options: SORT_KEYS.map((key) => ({ id: key, name: SORT_NAMES[key] })), value: sort.key, onChange: (key) => {
                            onSort(key);
                            // The keys go back to the photos.
                            afterClosing(blurFocus);
                        } }), _jsx(Select, { "aria-label": "Which way", "data-check": "sort-way", "data-value": wayOf(sort), options: SORT_WAYS[sort.key].map((way, i) => ({ id: i, name: way })), value: wayOf(sort), onChange: (way) => {
                            onWay(Number(way));
                            afterClosing(blurFocus);
                        } })] }), _jsxs("div", { className: "sort-fields group-fields", children: [_jsx("span", { className: "group-label", children: "Group by" }), _jsx(Select, { "aria-label": "Group by", "data-check": "group-by", "data-value": grouping.key, options: groupings.map((key) => ({ id: key, name: GROUP_NAMES[key] })), value: grouping.key, onChange: (key) => {
                            onGroup(key);
                            afterClosing(blurFocus);
                        } }), grouping.key !== "none" && (_jsx(Select, { "aria-label": "Which way the sections run", "data-check": "group-way", "data-value": grouping.ways[grouping.key], options: GROUP_WAYS[grouping.key].map((way, i) => ({ id: i, name: way })), value: grouping.ways[grouping.key], onChange: (way) => {
                            onGroupWay(Number(way));
                            afterClosing(blurFocus);
                        } }))] })] }));
}
