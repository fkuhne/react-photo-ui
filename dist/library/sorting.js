import { fileType } from "./filters";
export const SORT_KEYS = ["captureTime", "fileName", "stars", "pick", "label", "fileType"];
export const SORT_NAMES = {
    captureTime: "Capture Time",
    fileName: "File Name",
    stars: "Stars",
    pick: "Pick",
    label: "Colour Label",
    fileType: "File Type",
};
/** The picks and the labels in their usual order: Lightroom's flags, then the label keys, 6 to 9. */
const PICKS = ["picked", "unpicked", "rejected"];
const LABELS = ["red", "yellow", "green", "blue", "none"];
/**
 * The ways each order can run, as the foot of the window says them; the first is where each
 * starts. An order of two runs one way or the other. Pick and colour label put the group chosen
 * first, then the others in their usual order (from the owner on 2026-11-03).
 */
export const SORT_WAYS = {
    captureTime: ["Oldest first", "Newest first"],
    fileName: ["A to Z", "Z to A"],
    stars: ["Most stars first", "Fewest stars first"],
    pick: ["Picked first", "Unpicked first", "Rejected first"],
    label: ["Red first", "Yellow first", "Green first", "Blue first", "No label first"],
    fileType: ["A to Z", "Z to A"],
};
/** A way as the menu says it, in a menu's capitals: "Oldest First", "A to Z". */
export const menuWay = (way) => way.replace(/\b(?!to\b)\w/g, (letter) => letter.toUpperCase());
/** As a shoot happened, from the owner's choice of 2026-11-03. */
export const DEFAULT_SORT = {
    key: "captureTime",
    ways: { captureTime: 0, fileName: 0, stars: 0, pick: 0, label: 0, fileType: 0 },
};
/** The way the order chosen runs, as an index into its `SORT_WAYS`. */
export const wayOf = (sort) => sort.ways[sort.key];
/** `values` with the one at `first` moved to the front, the others as they were. */
const firstOf = (values, first) => [values[first], ...values.filter((_, i) => i !== first)];
/** Names as a person reads them: DSC_9 before DSC_10, and case aside. */
const NAMES = new Intl.Collator(undefined, { numeric: true, sensitivity: "base" });
/**
 * Every photo's index, in the order `sort` asks:
 * - by capture time, to the millisecond where recorded, photos taken in the same second go by
 *   name, and photos without a date go last, by name, whichever way the order runs;
 * - by stars, pick, label or file type, photos alike go by capture time;
 * - by name, photos of the same name in different subfolders go by folder.
 *
 * `timesRead` is false until every photo's details are read: photos go by name where they'd go by
 * time, so the grid doesn't reshuffle while it fills, and sorts once when they are.
 */
export function sortPhotos(photos, infos, sort, timesRead) {
    const way = wayOf(sort);
    // Orders of two run backwards the second way; pick and label never do, they change what's first.
    const sign = SORT_WAYS[sort.key].length === 2 && way === 1 ? -1 : 1;
    const byName = (a, b) => sign * (NAMES.compare(photos[a].name, photos[b].name) || NAMES.compare(photos[a].folder, photos[b].folder)) || a - b;
    // To the millisecond where the file records it, so that a burst's frames go as they were taken
    // (plan step 2.76): "…:48" before "…:48.100".
    const time = (i) => {
        const info = timesRead ? infos[i] : null;
        if (!info?.capturedAt)
            return null;
        return info.capturedMs == null ? info.capturedAt : `${info.capturedAt}.${String(info.capturedMs).padStart(3, "0")}`;
    };
    const byTime = (a, b) => {
        const [ta, tb] = [time(a), time(b)];
        if (ta === tb)
            return byName(a, b);
        if (ta === null)
            return 1;
        if (tb === null)
            return -1;
        return sign * (ta < tb ? -1 : 1);
    };
    // Each photo's rank is worked out once, not at each comparison.
    const by = (rank) => {
        const ranks = photos.map((_, i) => rank(i));
        return (a, b) => (ranks[a] === ranks[b] ? byTime(a, b) : sign * (ranks[a] < ranks[b] ? -1 : 1));
    };
    const picks = firstOf(PICKS, way);
    const labels = firstOf(LABELS, way);
    const compare = {
        captureTime: byTime,
        fileName: byName,
        stars: by((i) => -photos[i].rating.stars),
        pick: by((i) => picks.indexOf(photos[i].rating.pick)),
        label: by((i) => labels.indexOf(photos[i].rating.label)),
        fileType: by((i) => fileType(photos[i])),
    }[sort.key];
    return photos.map((_, i) => i).sort(compare);
}
/** Whether `sort` places photos by their capture time, at least among photos alike. */
export const usesTimes = (sort) => sort.key !== "fileName";
