import { fileType, NO_PLACE, placeName } from "./filters";
import { focalLength } from "./format";
/** As View → Group By lists them, with a line between the kinds. */
export const GROUP_KEYS = ["none", "day", "month", "year", "town", "region", "country", "camera", "lens", "focal", "folder", "orientation", "fileType", "pick", "stars", "label"];
export const GROUP_NAMES = {
    none: "None",
    day: "Day",
    month: "Month",
    year: "Year",
    town: "Town",
    region: "Region",
    country: "Country",
    camera: "Camera",
    lens: "Lens",
    focal: "Focal Length",
    folder: "Folder",
    orientation: "Orientation",
    fileType: "File Type",
    pick: "Pick",
    stars: "Stars",
    label: "Colour Label",
};
/** The ways each grouping's sections can run; the first is where each starts. As Sort's, by pick
 * and label the one chosen comes first, then the others in their usual order. */
export const GROUP_WAYS = {
    none: [],
    day: ["Oldest first", "Newest first"],
    month: ["Oldest first", "Newest first"],
    year: ["Oldest first", "Newest first"],
    town: ["A to Z", "Z to A", "In the order visited"],
    region: ["A to Z", "Z to A", "In the order visited"],
    country: ["A to Z", "Z to A", "In the order visited"],
    camera: ["A to Z", "Z to A"],
    lens: ["A to Z", "Z to A"],
    focal: ["Shortest first", "Longest first"],
    folder: ["A to Z", "Z to A"],
    orientation: ["Landscape first", "Portrait first"],
    fileType: ["A to Z", "Z to A"],
    pick: ["Picked first", "Unpicked first", "Rejected first"],
    stars: ["Most stars first", "Fewest stars first"],
    label: ["Red first", "Yellow first", "Green first", "Blue first", "No label first"],
};
export const DEFAULT_GROUPING = {
    key: "none",
    ways: Object.fromEntries(GROUP_KEYS.map((key) => [key, 0])),
};
/** Whether a grouping goes by the photos' details, which it waits for, as an order by time does. */
export const usesDetails = (key) => !["none", "folder", "fileType", "pick", "stars", "label"].includes(key);
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const PICKS = ["picked", "unpicked", "rejected"];
const PICK_NAMES = { picked: "Picked", unpicked: "Unpicked", rejected: "Rejected" };
const LABELS = ["red", "yellow", "green", "blue", "none"];
const LABEL_NAMES = { red: "Red", yellow: "Yellow", green: "Green", blue: "Blue", none: "No label" };
const NAMES = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
/** "2025-07-12" as "Saturday 12 July 2025", on the camera's clock as the file says it. */
export function dayName(day) {
    const [y, m, d] = day.split("-").map(Number);
    return `${WEEKDAYS[new Date(y, m - 1, d).getDay()]} ${d} ${MONTHS[m - 1]} ${y}`;
}
function placingOf(key, photo, info, folderName) {
    const taken = info?.capturedAt ?? null;
    switch (key) {
        case "day":
            return taken ? { key: taken.slice(0, 10), name: dayName(taken.slice(0, 10)) } : null;
        case "month":
            return taken ? { key: taken.slice(0, 7), name: `${MONTHS[Number(taken.slice(5, 7)) - 1]} ${taken.slice(0, 4)}` } : null;
        case "year":
            return taken ? { key: taken.slice(0, 4), name: taken.slice(0, 4) } : null;
        case "town":
        case "region":
        case "country": {
            const name = placeName(key, info?.place ?? null);
            return name ? { key: name, name } : null;
        }
        case "camera": {
            const camera = info ? [info.make, info.model].join(" ").trim() : "";
            return camera ? { key: camera, name: camera } : null;
        }
        case "lens":
            return info?.lens ? { key: info.lens, name: info.lens } : null;
        case "focal": {
            // To the mm, as the filter and the details box have it; 0 is none recorded.
            const mm = Math.round(info?.focalLengthMm ?? 0);
            return mm > 0 ? { key: String(mm), name: focalLength(mm) } : null;
        }
        case "folder":
            return { key: photo.folder, name: photo.folder || folderName };
        case "orientation":
            if (!info || !info.width || !info.height)
                return null;
            return info.width >= info.height ? { key: "landscape", name: "Landscape" } : { key: "portrait", name: "Portrait" };
        case "fileType":
            return { key: fileType(photo), name: fileType(photo) };
        case "pick":
            return { key: photo.rating.pick, name: PICK_NAMES[photo.rating.pick] };
        case "stars": {
            const stars = photo.rating.stars;
            return { key: String(stars), name: stars ? "★".repeat(stars) : "No stars" };
        }
        case "label":
            return { key: photo.rating.label, name: LABEL_NAMES[photo.rating.label] };
        default:
            return null;
    }
}
/** The groupings by place, whose third way runs in the order visited. */
export const isPlace = (key) => key === "town" || key === "region" || key === "country";
/** The name of the last section, of photos without the property. */
const MISSING = {
    day: "No date",
    month: "No date",
    year: "No date",
    town: NO_PLACE,
    region: NO_PLACE,
    country: NO_PLACE,
    camera: "No camera",
    lens: "No lens",
    focal: "No focal length",
    orientation: "No size",
};
/** `values` with the one at `first` moved to the front, the others as they were. */
const firstOf = (values, first) => [values[first], ...values.filter((_, i) => i !== first)];
/** How two sections' keys compare, for a grouping and its way. */
function compareKeys(grouping) {
    const way = grouping.ways[grouping.key] ?? 0;
    const sign = (GROUP_WAYS[grouping.key].length === 2 || isPlace(grouping.key)) && way === 1 ? -1 : 1;
    const by = (order) => (a, b) => order.indexOf(a) - order.indexOf(b);
    switch (grouping.key) {
        case "orientation":
            return by(way === 0 ? ["landscape", "portrait"] : ["portrait", "landscape"]);
        case "pick":
            return by(firstOf(PICKS, way));
        case "label":
            return by(firstOf(LABELS, way));
        case "stars":
            return (a, b) => sign * (Number(b) - Number(a));
        case "focal":
            return (a, b) => sign * (Number(a) - Number(b));
        default:
            return (a, b) => sign * NAMES.compare(a, b);
    }
}
/**
 * The sections of the photos shown, each with its photos in the order they're in; `null` for no
 * grouping, or while the details it goes by are still being read, so the grid doesn't reshuffle
 * as they come (as an order by time waits). A grouping makes no empty section.
 */
export function groupPhotos(shown, photos, infos, grouping, detailsRead, folderName) {
    const key = grouping.key;
    if (key === "none" || (usesDetails(key) && !detailsRead))
        return null;
    const sections = new Map();
    const missing = { key: "\u0000missing", name: MISSING[key] ?? "Unknown", photos: [] };
    for (const photo of shown) {
        const placing = placingOf(key, photos[photo], infos[photo] ?? null, folderName);
        if (!placing) {
            missing.photos.push(photo);
            continue;
        }
        let section = sections.get(placing.key);
        if (!section)
            sections.set(placing.key, (section = { key: placing.key, name: placing.name, photos: [] }));
        section.photos.push(photo);
    }
    const compare = compareKeys(grouping);
    const ordered = [...sections.values()].sort((a, b) => compare(a.key, b.key));
    // In the order visited: by each place's first photo taken, places without a date after, by name.
    if (isPlace(key) && (grouping.ways[key] ?? 0) === 2) {
        const first = (section) => section.photos.map((photo) => infos[photo]?.capturedAt ?? "").filter(Boolean).sort()[0] ?? null;
        const when = new Map(ordered.map((section) => [section.key, first(section)]));
        ordered.sort((a, b) => {
            const [x, y] = [when.get(a.key), when.get(b.key)];
            return x && y ? x.localeCompare(y) : x ? -1 : y ? 1 : 0;
        });
    }
    return missing.photos.length ? [...ordered, missing] : ordered;
}
