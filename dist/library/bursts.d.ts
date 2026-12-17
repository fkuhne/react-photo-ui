import type { PhotoEntry, PhotoInfo } from "./types";
/** Settings → Culling's gap until set, and its range, as the core keeps them. */
export declare const DEFAULT_BURST_GAP_MS = 1000;
export declare const BURST_GAP_MIN_MS = 100;
export declare const BURST_GAP_MAX_MS = 10000;
/** Every burst, by the index of each of its frames: its frames in the order they were taken,
 * at least two. */
export type Bursts = Map<number, number[]>;
/** One frame's place in time: whole seconds since 1970 on the camera's clock, and the
 * milliseconds where recorded. */
interface Moment {
    photo: number;
    seconds: number;
    ms: number | null;
    continuous: boolean;
}
/** Whether frame `b`, taken after `a` by the same camera, joins its burst, for a gap of `gapMs`. */
export declare function joins(a: Moment, b: Moment, gapMs: number): boolean;
/** The bursts among `photos`, for a gap of `gapMs`: a photo sent to the Trash, without a time,
 * without a camera, or alone is in none. */
export declare function findBursts(photos: PhotoEntry[], infos: (PhotoInfo | null)[], gapMs: number): Bursts;
/** `order` with each burst's frames together, where its first one comes, in the order's own
 * order among them, so that a closed burst is one cell whatever the order. */
export declare function gather(order: number[], bursts: Bursts): number[];
/** A burst's frames as the grid has them, next to each other in one section: all of them, or
 * those the filters let through. A burst whose frames fall in several sections, as with Group By
 * Pick, is a run in each. */
export interface Run {
    /** The burst's first frame taken, which names it, whichever run it is. */
    burst: number;
    /** This run's frames, in the grid's order. */
    frames: number[];
    /** The frame it shows closed. */
    cover: number;
}
/** The frame a closed run shows: the first one picked, else the one with the most stars, else the
 * first (record 0069), so that a burst culled shows its keeper. */
export declare function coverOf(frames: number[], photos: PhotoEntry[]): number;
/** The runs of each list, as the grid lays them out: consecutive frames of one burst, two or more. */
export declare function runsOf(lists: number[][], bursts: Bursts, photos: PhotoEntry[]): Run[];
/** `list` with each closed run but its cover taken out. */
export declare function closeRuns(list: number[], runs: Run[], open: ReadonlySet<number>): number[];
export {};
