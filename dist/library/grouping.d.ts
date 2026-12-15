import type { PhotoEntry, PhotoInfo } from "./types";
export type GroupKey = "none" | "day" | "month" | "year" | "town" | "region" | "country" | "camera" | "lens" | "focal" | "folder" | "orientation" | "fileType" | "pick" | "stars" | "label";
/** As View → Group By lists them, with a line between the kinds. */
export declare const GROUP_KEYS: GroupKey[];
export declare const GROUP_NAMES: Record<GroupKey, string>;
/** The ways each grouping's sections can run; the first is where each starts. As Sort's, by pick
 * and label the one chosen comes first, then the others in their usual order. */
export declare const GROUP_WAYS: Record<GroupKey, string[]>;
/** The grouping chosen, and the way each runs, remembered for each. */
export interface Grouping {
    key: GroupKey;
    ways: Record<GroupKey, number>;
}
export declare const DEFAULT_GROUPING: Grouping;
/** Whether a grouping goes by the photos' details, which it waits for, as an order by time does. */
export declare const usesDetails: (key: GroupKey) => boolean;
/** A section: its key, its name, and its photos in the order chosen. */
export interface Section {
    key: string;
    name: string;
    photos: number[];
}
/** "2025-07-12" as "Saturday 12 July 2025", on the camera's clock as the file says it. */
export declare function dayName(day: string): string;
/** The groupings by place, whose third way runs in the order visited. */
export declare const isPlace: (key: GroupKey) => key is "region" | "country" | "town";
/**
 * The sections of the photos shown, each with its photos in the order they're in; `null` for no
 * grouping, or while the details it goes by are still being read, so the grid doesn't reshuffle
 * as they come (as an order by time waits). A grouping makes no empty section.
 */
export declare function groupPhotos(shown: number[], photos: PhotoEntry[], infos: (PhotoInfo | null)[], grouping: Grouping, detailsRead: boolean, folderName: string): Section[] | null;
