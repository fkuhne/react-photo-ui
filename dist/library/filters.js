import { aperture, focalLength, shutter } from "./format";
export const PICK_NAMES = { picked: "Picked", unpicked: "Unpicked", rejected: "Rejected" };
export const LABEL_NAMES = { red: "Red", yellow: "Yellow", green: "Green", blue: "Blue", none: "No label" };
const extension = (name) => name.split(".").pop()?.toUpperCase() ?? "";
/** "ARW", or "ARW + JPG" for a RAW+JPEG pair. */
export function fileType(photo) {
    return photo.companion ? `${extension(photo.name)} + ${extension(photo.companion)}` : extension(photo.name);
}
/** A photo without the photographer's tags, as the Tags checklist lists it (record 0042). */
export const NO_TAGS = "No tags";
/** A place's name at a level: "San Francisco, California, United States" for its town, its
 * region and country without one; "California, United States" for its region; "United States"
 * for its country. `null` for no place. Group By's sections and the place filters both. */
export function placeName(level, place) {
    if (!place)
        return null;
    const parts = level === "town" ? [place.town, place.region, place.country] : level === "region" ? [place.region, place.country] : [place.country];
    return parts.filter(Boolean).join(", ") || null;
}
/** A photo with no place, no position or one far from any town: Group By's last section, and the
 * place filters' last value (record 0109). */
export const NO_PLACE = "No place";
/** A place filter, Country, Region or Town, by the names Group By gives (record 0109). */
const placeFacet = (key, label) => ({
    key,
    label,
    value: (_, info) => (info ? (placeName(key, info.place) ?? NO_PLACE) : null),
    last: [NO_PLACE],
});
export const FACETS = {
    pick: { key: "pick", label: "Pick", value: (photo) => PICK_NAMES[photo.rating.pick], order: Object.values(PICK_NAMES) },
    label: { key: "label", label: "Colour label", value: (photo) => LABEL_NAMES[photo.rating.label], order: Object.values(LABEL_NAMES) },
    // "No tags" listed last, after the folder's tags, even at 0.
    tags: { key: "tags", label: "Tags", value: () => null, values: (photo) => (photo.tags.length ? photo.tags : [NO_TAGS]), order: [NO_TAGS] },
    country: placeFacet("country", "Country"),
    region: placeFacet("region", "Region"),
    town: placeFacet("town", "Town"),
    make: { key: "make", label: "Camera maker", value: (_, info) => (info ? info.make || "Unknown" : null) },
    model: { key: "model", label: "Camera model", value: (_, info) => (info ? [info.make, info.model].join(" ").trim() || "Unknown" : null) },
    // Fixed-lens cameras report no lens (docs/photo-browser.md, finding 3).
    lens: { key: "lens", label: "Lens", value: (_, info) => (info ? info.lens || "Unknown" : null) },
    type: { key: "type", label: "File type", value: fileType },
    folder: { key: "folder", label: "Folder", value: (photo) => photo.folder || "The folder opened" },
};
/** A number as typed, with a comma or a point for decimals. */
const number = (text) => {
    const value = Number(text.replace(",", "."));
    return Number.isFinite(value) && value > 0 ? value : null;
};
const matching = (pattern, text) => text.trim().match(pattern)?.slice(1) ?? null;
export const RANGES = {
    iso: {
        key: "iso",
        label: "ISO",
        value: (i) => i.iso,
        format: String,
        parse: (text) => {
            const m = matching(/^(?:iso\s*)?(\d+)$/i, text);
            return m && number(m[0]);
        },
    },
    aperture: {
        key: "aperture",
        label: "Aperture",
        value: (i) => Math.round(i.aperture * 10) / 10,
        format: aperture,
        parse: (text) => {
            const m = matching(/^(?:[fƒ]\s*\/?\s*)?(\d+(?:[.,]\d+)?)$/i, text);
            const value = m && number(m[0]);
            return value && Math.round(value * 10) / 10;
        },
    },
    shutter: {
        key: "shutter",
        label: "Shutter speed",
        value: (i) => i.shutterSeconds,
        format: shutter,
        // "1/250" is a fraction of a second; "2", "2 s" or `2"` are seconds.
        parse: (text) => {
            const fraction = matching(/^(\d+)\s*\/\s*(\d+)\s*s?$/i, text);
            if (fraction)
                return number(fraction[0]) && number(fraction[1]) && Number(fraction[0]) / Number(fraction[1]);
            const seconds = matching(/^(\d+(?:[.,]\d+)?)\s*(?:s|sec|")?$/i, text);
            return seconds && number(seconds[0]);
        },
    },
    focal: {
        key: "focal",
        label: "Focal length",
        value: (i) => Math.round(i.focalLengthMm),
        format: focalLength,
        parse: (text) => {
            const m = matching(/^(\d+(?:[.,]\d+)?)\s*(?:mm)?$/i, text);
            const value = m && number(m[0]);
            return value && Math.round(value);
        },
    },
};
export const STARS_COMPARES = ["atMost", "exactly", "atLeast"];
/** Whether a position is inside an area, its longitude taken round the world as the map's is. */
export function inArea(area, at) {
    if (at.latitude < area.south || at.latitude > area.north)
        return false;
    if (area.east - area.west >= 360)
        return true;
    let longitude = at.longitude;
    while (longitude < area.west)
        longitude += 360;
    while (longitude > area.west + 360)
        longitude -= 360;
    return longitude <= area.east;
}
export const NO_FILTERS = {
    area: null,
    stars: "any",
    ticked: {},
    ranges: {},
    takenFrom: "",
    takenTo: "",
    orientation: "all",
};
/** Whether any filter narrows the photos: a checklist emptied by hand, or a range cleared, is
 * as good as never set (plan step 2.22). */
export function isFiltering(filters) {
    return (filters.area !== null ||
        filters.stars !== "any" ||
        filters.takenFrom !== "" ||
        filters.takenTo !== "" ||
        filters.orientation !== "all" ||
        Object.values(filters.ticked).some((ticked) => ticked?.length) ||
        Object.values(filters.ranges).some((range) => range && (range.from !== null || range.to !== null)));
}
/** "3 or more", "Exactly 3", "3 or less". */
export function describeStars(filter) {
    if (filter === "any")
        return "Any";
    const { count, compare } = filter;
    if (compare === "exactly")
        return `Exactly ${count}`;
    return `${count} or ${compare === "atLeast" ? "more" : "less"}`;
}
/** Whether `stars` passes the filter; also which stars the filter lights. */
export function passesStars(stars, filter) {
    if (filter === "any")
        return true;
    const { count, compare } = filter;
    return compare === "atLeast" ? stars >= count : compare === "exactly" ? stars === count : stars <= count;
}
/** A date typed as `YYYY`, `YYYY-MM`, `YYYY-MM-DD` or with a time, `YYYY-MM-DD HH:MM`; "/" works too. */
export function parseTaken(text) {
    const m = matching(/^(\d{4})(?:[-/](\d{1,2})(?:[-/](\d{1,2})(?:[ T](\d{1,2}):(\d{2}))?)?)?$/, text);
    if (!m)
        return null;
    const [year, month, day, hour, minute] = m;
    const pad = (s) => s.padStart(2, "0");
    if (month && (Number(month) < 1 || Number(month) > 12))
        return null;
    if (day && (Number(day) < 1 || Number(day) > 31))
        return null;
    if (hour && Number(hour) > 23)
        return null;
    return [year, month && `-${pad(month)}`, day && `-${pad(day)}`, hour && ` ${pad(hour)}:${minute}`].filter(Boolean).join("");
}
/** Whether a photo passes the filters, leaving out the checklist `except`, to count its values. */
export function matches(photo, info, filters, except) {
    // A photo sent to the Trash is shown nowhere, nor counted (plan step 2.69).
    if (photo.gone)
        return false;
    // The Map's view: a photo with no position isn't in it.
    if (filters.area && except !== "area" && !(info?.position && inArea(filters.area, info.position)))
        return false;
    const { rating } = photo;
    if (!passesStars(rating.stars, filters.stars))
        return false;
    for (const facet of Object.values(FACETS)) {
        const ticked = filters.ticked[facet.key];
        if (facet.key === except || !ticked?.length)
            continue;
        const values = valuesOf(facet, photo, info);
        if (values === null || !values.some((value) => ticked.includes(value)))
            return false;
    }
    const ranges = Object.values(RANGES).filter((r) => {
        const range = filters.ranges[r.key];
        return range && (range.from !== null || range.to !== null);
    });
    const needsDetails = ranges.length > 0 || filters.takenFrom || filters.takenTo || filters.orientation !== "all";
    if (!needsDetails)
        return true;
    if (!info)
        return false;
    for (const def of ranges) {
        const { from, to } = filters.ranges[def.key];
        const value = def.value(info);
        // A little slack, as the files store some values as approximate fractions.
        if (!value || (from !== null && value < from * 0.999) || (to !== null && value > to * 1.001))
            return false;
    }
    if (filters.takenFrom || filters.takenTo) {
        const taken = info.capturedAt; // `YYYY-MM-DD HH:MM:SS`
        if (!taken)
            return false;
        // A bound as long as the date typed: "to 2019-10" takes in all of October.
        if (filters.takenFrom && taken < filters.takenFrom)
            return false;
        if (filters.takenTo && taken.slice(0, filters.takenTo.length) > filters.takenTo)
            return false;
    }
    if (filters.orientation === "landscape" && !(info.width > info.height))
        return false;
    if (filters.orientation === "portrait" && !(info.height > info.width))
        return false;
    return true;
}
/** A checklist's values and counts, given the other filters; ticked values stay, even at 0. */
/** A photo's values for a checklist: one, or its tags; `null` when it can't be known yet. */
function valuesOf(facet, photo, info) {
    if (facet.values)
        return facet.values(photo);
    const value = facet.value(photo, info);
    return value === null ? null : [value];
}
export function facetValues(photos, infos, filters, facet) {
    const counts = new Map((facet.order ?? []).map((value) => [value, 0]));
    photos.forEach((photo, i) => {
        const values = valuesOf(facet, photo, infos[i]);
        if (values !== null && matches(photo, infos[i], filters, facet.key))
            for (const value of values)
                counts.set(value, (counts.get(value) ?? 0) + 1);
    });
    for (const value of filters.ticked[facet.key] ?? [])
        if (!counts.has(value))
            counts.set(value, 0);
    const rank = (value) => (facet.last?.includes(value) ? Number.MAX_SAFE_INTEGER : (facet.order?.indexOf(value) ?? -1));
    return [...counts]
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => rank(a.value) - rank(b.value) || a.value.localeCompare(b.value));
}
/** The distinct values the library holds for a range, smallest first. */
export function rangeOptions(infos, def) {
    const byLabel = new Map();
    for (const info of infos) {
        const value = info ? def.value(info) : 0;
        if (value && !byLabel.has(def.format(value)))
            byLabel.set(def.format(value), value);
    }
    return [...byLabel.values()].sort((a, b) => a - b);
}
/** The days the library's photos were taken on, as `YYYY-MM-DD`, earliest first. */
export function takenDays(infos) {
    return [...new Set(infos.flatMap((info) => (info?.capturedAt ? [info.capturedAt.slice(0, 10)] : [])))].sort();
}
