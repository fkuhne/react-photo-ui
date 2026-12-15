import type { PhotoEntry, PhotoInfo } from "./types";
export type SortKey = "captureTime" | "fileName" | "stars" | "pick" | "label" | "fileType";
export declare const SORT_KEYS: SortKey[];
export declare const SORT_NAMES: Record<SortKey, string>;
/**
 * The ways each order can run, as the foot of the window says them; the first is where each
 * starts. An order of two runs one way or the other. Pick and colour label put the group chosen
 * first, then the others in their usual order (from the owner on 2026-11-03).
 */
export declare const SORT_WAYS: Record<SortKey, string[]>;
/** A way as the menu says it, in a menu's capitals: "Oldest First", "A to Z". */
export declare const menuWay: (way: string) => string;
/** The order chosen, and the way each order runs, remembered for each so going back finds it. */
export interface Sort {
    key: SortKey;
    ways: Record<SortKey, number>;
}
/** As a shoot happened, from the owner's choice of 2026-11-03. */
export declare const DEFAULT_SORT: Sort;
/** The way the order chosen runs, as an index into its `SORT_WAYS`. */
export declare const wayOf: (sort: Sort) => number;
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
export declare function sortPhotos(photos: PhotoEntry[], infos: (PhotoInfo | null)[], sort: Sort, timesRead: boolean): number[];
/** Whether `sort` places photos by their capture time, at least among photos alike. */
export declare const usesTimes: (sort: Sort) => boolean;
