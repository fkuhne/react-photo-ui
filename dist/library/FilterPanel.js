import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
// From PhotoMatch's app/src/FilterPanel.tsx at its commit 342e5af (plan step 5.2, record 0014): its types from the library's own, the controls from beside it, and the app's menu for a tag, `onTagMenu`, given by the app.
// The filters, a section of the side panel (plan steps 2.4, 2.5 and 2.39). Each checklist
// counts the photos that pass the other filters. Every filter clears back to Any on its own,
// with a circled ×. Pick, label and stars are clicked as the marks themselves (plan step 2.17).
// The order is the owner's (plan step 2.19): the ratings, the date, the place (plan step 6.7c,
// record 0109), the settings, then the gear.
import { Fragment, useMemo, useState } from "react";
import { ClearButton, ComboField } from "./ComboField";
import { describeStars, FACETS, facetValues, isFiltering, LABEL_NAMES, matches, NO_FILTERS, NO_TAGS, parseTaken, passesStars, PICK_NAMES, RANGES, rangeOptions, takenDays, } from "./filters";
import { LabelDot, PickMark } from "./RatingMarks";
import { PanelSection } from "./SidePanel";
import { Button } from "../Button";
import { Checkbox, Segmented as SegmentedChoice, ToggleButton } from "../Choices";
import { Field } from "../Field";
import { Icon } from "../Icon";
/** The mark that stands for each pick and label value. */
const PICKS = Object.fromEntries(Object.entries(PICK_NAMES).map(([pick, name]) => [name, pick]));
const LABELS = Object.fromEntries(Object.entries(LABEL_NAMES).map(([label, name]) => [name, label]));
const pickMark = (value) => _jsx(PickMark, { pick: PICKS[value] });
const labelMark = (value) => _jsx(LabelDot, { label: LABELS[value] });
const PLACE_FACETS = [FACETS.country, FACETS.region, FACETS.town];
const photosCount = (n) => `${n.toLocaleString()} photo${n === 1 ? "" : "s"}`;
export function FilterPanel({ photos, infos, filters, onChange, starsCompare, onStarsCompare, shown, reading, open, onToggle, onRenameTag, onRemoveTag, onTagMenu }) {
    const set = (change) => onChange({ ...filters, ...change });
    const days = useMemo(() => takenDays(infos), [infos]);
    /** The folder opened brings its subfolders' photos too; the Folder filter picks among them,
     * so it shows only when there are two folders or more (plan step 2.19). */
    const severalFolders = useMemo(() => new Set(photos.map((photo) => photo.folder)).size > 1, [photos]);
    /** Country, Region and Town show once a photo has a place, or while one of them is ticked: in a
     * folder without positions each would list only "No place", with every photo (record 0109). */
    const anyPlace = useMemo(() => infos.some((info) => info?.place), [infos]);
    const placed = anyPlace || PLACE_FACETS.some((facet) => filters.ticked[facet.key]?.length);
    const checklist = (facet) => (_jsx(Checklist, { facet: facet, photos: photos, infos: infos, filters: filters, onChange: (ticked) => set({ ticked: { ...filters.ticked, [facet.key]: ticked } }) }));
    const toggles = (facet, mark) => (_jsx(Toggles, { facet: facet, mark: mark, photos: photos, infos: infos, filters: filters, onChange: (ticked) => set({ ticked: { ...filters.ticked, [facet.key]: ticked } }) }));
    const range = (def) => (_jsx(RangeFields, { def: def, infos: infos, range: filters.ranges[def.key] ?? { from: null, to: null }, onChange: (r) => set({ ranges: { ...filters.ranges, [def.key]: r } }) }));
    return (_jsxs(PanelSection, { name: "Filters", className: "filters", open: open, onToggle: onToggle, extra: _jsx(Button, { variant: "quiet", "data-check": "clear-all", isDisabled: !isFiltering(filters), onPress: () => onChange(NO_FILTERS), children: "Clear all" }), summary: _jsxs(_Fragment, { children: [_jsxs("p", { className: "filter-count", children: [shown.toLocaleString(), " of ", photos.filter((photo) => !photo.gone).length.toLocaleString(), " photos"] }), open && reading && reading.done < reading.total && (_jsxs("p", { className: "muted small", children: ["Reading details: ", reading.done.toLocaleString(), " of ", reading.total.toLocaleString(), ". The filters cover the photos read so far."] }))] }), children: [filters.area && (_jsx(Section, { title: "Map", facet: "map-area", onClear: () => set({ area: null }), children: _jsx("p", { className: "muted small", "data-check": "map-area-filter", children: "Only the photos in the map's view" }) })), toggles(FACETS.pick, pickMark), _jsx(StarsField, { photos: photos, infos: infos, filters: filters, onChange: (stars) => set({ stars }), compare: starsCompare, onCompare: (compare) => {
                    onStarsCompare(compare);
                    if (typeof filters.stars === "object")
                        set({ stars: { ...filters.stars, compare } });
                } }), toggles(FACETS.label, labelMark), _jsx(TagsChecklist, { photos: photos, infos: infos, filters: filters, onChange: (ticked) => set({ ticked: { ...filters.ticked, tags: ticked } }), onRename: onRenameTag, onRemove: onRemoveTag, onMenu: onTagMenu }), _jsxs(Section, { title: "Taken", children: [_jsxs("div", { className: "field", children: [_jsx("span", { children: "From" }), _jsx(ComboField, { name: "Taken from", value: filters.takenFrom || null, options: days, format: (day) => day, parse: parseTaken, onChange: (day) => set({ takenFrom: day ?? "" }), hint: days[0] })] }), _jsxs("div", { className: "field", children: [_jsx("span", { children: "To" }), _jsx(ComboField, { name: "Taken to", value: filters.takenTo || null, options: days, format: (day) => day, parse: parseTaken, onChange: (day) => set({ takenTo: day ?? "" }), hint: days[days.length - 1] })] })] }), placed && PLACE_FACETS.map((facet) => _jsx(Fragment, { children: checklist(facet) }, facet.key)), range(RANGES.iso), range(RANGES.aperture), range(RANGES.shutter), range(RANGES.focal), _jsx(Section, { title: "Orientation", onClear: filters.orientation === "all" ? undefined : () => set({ orientation: "all" }), children: _jsx(Segmented, { name: "orientation", label: "Orientation", options: [
                        ["all", "All"],
                        ["landscape", "Landscape"],
                        ["portrait", "Portrait"],
                    ], value: filters.orientation, onChange: (orientation) => set({ orientation }) }) }), checklist(FACETS.make), checklist(FACETS.model), checklist(FACETS.lens), checklist(FACETS.type), severalFolders && checklist(FACETS.folder)] }));
}
/** A filter's section. `onClear`, when given, puts a circled × in its header. */
function Section({ title, children, facet, onClear, note }) {
    return (_jsxs("section", { className: "filter", "data-facet": facet, children: [_jsxs("h3", { children: [_jsx("span", { className: "filter-name", children: title }), note, onClear && _jsx(ClearButton, { name: title, onClear: onClear })] }), children] }));
}
/** Buttons side by side, one of them on, the design system's segmented choice (plan step 2.88). An
 * option's third part, when given, names it, and says it on hover. */
function Segmented(props) {
    return (_jsx(SegmentedChoice, { "aria-label": props.label, className: props.className, options: props.options.map(([value, label, title]) => ({ id: value, name: label, label: title, title, data: { "data-check": `${props.name}-${value}` } })), value: props.value, onChange: (value) => props.onChange(value) }));
}
/**
 * A checklist drawn as its marks: buttons side by side, each with its count, lit while on.
 * Several can be on at once; while some are, the others dim. Each says what it is on hover.
 */
function Toggles(props) {
    const { facet, mark, photos, infos, filters, onChange } = props;
    const values = useMemo(() => facetValues(photos, infos, filters, facet), [photos, infos, filters, facet]);
    const ticked = filters.ticked[facet.key] ?? [];
    return (_jsx(Section, { title: facet.label, facet: facet.key, onClear: ticked.length ? () => onChange([]) : undefined, children: _jsx("ul", { className: `toggles ${facet.key}${ticked.length ? " filtering" : ""}`, children: values.map(({ value, count }) => {
                const on = ticked.includes(value);
                return (_jsx("li", { children: _jsxs(ToggleButton, { "data-check": `${facet.key}-${value}`, isSelected: on, title: `${value}: ${photosCount(count)}`, onChange: () => onChange(on ? ticked.filter((v) => v !== value) : [...ticked, value]), children: [_jsx("span", { className: "toggle-mark", "aria-hidden": true, children: mark(value) }), _jsx("span", { className: "value", children: value }), _jsx("span", { className: "count", children: count.toLocaleString() })] }) }, value));
            }) }) }));
}
const COMPARES = [
    ["atMost", "≤", "Or less"],
    ["exactly", "=", "Exactly"],
    ["atLeast", "≥", "Or more"],
];
/**
 * Five stars to click, and Lightroom's switch: or less, exactly or or more (plan steps 2.17 and
 * 2.18). The stars lit are the counts that pass: up to the one clicked, only it, or from it.
 * Clicking it again goes back to Any. Pointing at a star says what clicking it would show.
 */
function StarsField(props) {
    const { photos, infos, filters, onChange, compare } = props;
    const chosen = filters.stars;
    const [pointed, setPointed] = useState(null);
    const said = pointed ?? chosen;
    const count = useMemo(() => (said === "any" ? 0 : photos.reduce((n, photo, i) => n + Number(matches(photo, infos[i], { ...filters, stars: said })), 0)), [photos, infos, filters, said]);
    const choose = (stars, on) => {
        setPointed(null);
        onChange(on ? "any" : stars);
    };
    return (_jsx(Section, { title: "Stars", onClear: chosen === "any" ? undefined : () => onChange("any"), note: _jsx("span", { className: "stars-says", children: said === "any" ? "Any" : `${describeStars(said)} · ${photosCount(count)}` }), children: _jsxs("div", { className: "stars-line", children: [_jsx(Segmented, { name: "stars-compare", label: "Which stars", className: "stars-compare", options: COMPARES, value: compare, onChange: props.onCompare }), _jsx("div", { className: `star-row${pointed ? " pointing" : ""}`, onMouseLeave: () => setPointed(null), children: [1, 2, 3, 4, 5].map((n) => {
                        const on = typeof chosen === "object" && chosen.count === n;
                        return (_jsx("button", { className: `star${said !== "any" && passesStars(n, said) ? " lit" : ""}`, "data-check": `stars-${n}`, "aria-pressed": on, "aria-label": `${n} star${n === 1 ? "" : "s"}`, onMouseEnter: () => setPointed({ count: n, compare }), onClick: () => choose({ count: n, compare }, on), children: _jsx(Icon, { name: "star", size: "calc(16px * var(--pu-text-scale, 1))" }) }, n));
                    }) })] }) }));
}
/** The Tags checklist (record 0042): the folder's tags with their counts, then "No tags". A
 * tag's right click renames it, in place, or takes it off every photo of the folder; its levels
 * below go with it. */
function TagsChecklist(props) {
    const { photos, infos, filters, onChange, onRename, onRemove, onMenu } = props;
    const facet = FACETS.tags;
    const values = useMemo(() => facetValues(photos, infos, filters, facet), [photos, infos, filters, facet]);
    const ticked = filters.ticked.tags ?? [];
    const [renaming, setRenaming] = useState(null);
    const commit = (from, to) => {
        setRenaming(null);
        if (to.trim() && to.trim() !== from)
            onRename(from, to);
    };
    return (_jsx(Section, { title: facet.label, facet: facet.key, onClear: ticked.length ? () => onChange([]) : undefined, children: _jsx("ul", { className: "checklist tags-list", children: values.map(({ value, count }) => (_jsx("li", { "data-tag": value, onContextMenu: (e) => {
                    if (!onMenu)
                        return;
                    e.preventDefault();
                    if (value !== NO_TAGS)
                        void onMenu(value, () => setRenaming(value), () => onRemove(value));
                }, children: renaming === value ? (_jsx(Field, { className: "tag-rename", "data-check": "tag-rename", "aria-label": `Rename ${value}`, defaultValue: value, autoFocus: true, onFocus: (e) => e.target.select(), onKeyDown: (e) => {
                        if (e.key === "Enter")
                            commit(value, e.currentTarget.value);
                        if (e.key === "Escape")
                            setRenaming(null);
                        e.stopPropagation();
                    }, onBlur: () => setRenaming(null) })) : (_jsxs(Checkbox, { "data-check": `tags-${value}`, isSelected: ticked.includes(value), onChange: (on) => onChange(on ? [...ticked, value] : ticked.filter((v) => v !== value)), children: [_jsx("span", { className: `value${value === NO_TAGS ? " muted" : ""}`, title: value, children: value }), _jsx("span", { className: "count", children: count.toLocaleString() })] })) }, value))) }) }));
}
function Checklist(props) {
    const { facet, photos, infos, filters, onChange } = props;
    const values = useMemo(() => facetValues(photos, infos, filters, facet), [photos, infos, filters, facet]);
    const ticked = filters.ticked[facet.key] ?? [];
    return (_jsx(Section, { title: facet.label, facet: facet.key, onClear: ticked.length ? () => onChange([]) : undefined, children: values.length === 0 ? (_jsx("p", { className: "muted small", children: "None" })) : (_jsx("ul", { className: "checklist", children: values.map(({ value, count }) => (_jsx("li", { children: _jsxs(Checkbox, { "data-check": `${facet.key}-${value}`, isSelected: ticked.includes(value), onChange: (on) => onChange(on ? [...ticked, value] : ticked.filter((v) => v !== value)), children: [_jsx("span", { className: "value", title: value, children: value }), _jsx("span", { className: "count", children: count.toLocaleString() })] }) }, value))) })) }));
}
function RangeFields(props) {
    const { def, infos, range, onChange } = props;
    const options = useMemo(() => rangeOptions(infos, def), [infos, def]);
    /** The folder's lowest and highest values, in grey while a bound is empty (plan step 2.47). */
    const bounds = { from: options[0], to: options[options.length - 1] };
    const field = (bound) => (_jsx(ComboField, { name: `${def.label} ${bound}`, value: range[bound], options: options, format: def.format, parse: def.parse, onChange: (value) => onChange({ ...range, [bound]: value }), hint: bounds[bound] === undefined ? undefined : def.format(bounds[bound]) }));
    return (_jsx(Section, { title: def.label, children: _jsxs("div", { className: "range", children: [field("from"), _jsx("span", { className: "muted", children: "to" }), field("to")] }) }));
}
