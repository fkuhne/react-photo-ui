// Copied from PhotoMatch's app/src/bursts.ts at its commit 31ff2ae, unchanged but for its import
// (plan step 5.8, record 0014).
// Bursts (plan step 2.76, record 0069): frames of one camera, in one folder, each taken within a
// gap of the one before, found from the details the shared library reads (its record 0023), with
// no look at the photos. Where both frames record their milliseconds, the gap between them decides;
// where either has whole seconds only, frames surely within the gap join, and those that may be
// join when both were shot in the camera's continuous drive mode. The grid shows each burst as one
// closed cell until it's opened.
import type { PhotoEntry, PhotoInfo } from "./types";

/** Settings → Culling's gap until set, and its range, as the core keeps them. */
export const DEFAULT_BURST_GAP_MS = 1000;
export const BURST_GAP_MIN_MS = 100;
export const BURST_GAP_MAX_MS = 10_000;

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

/** The camera's `YYYY-MM-DD HH:MM:SS` as seconds, on no time zone's clock. */
function seconds(capturedAt: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})/.exec(capturedAt);
  if (!m) return null;
  const [year, month, day, hour, minute, second] = m.slice(1).map(Number);
  return Date.UTC(year, month - 1, day, hour, minute, second) / 1000;
}

/** Whether frame `b`, taken after `a` by the same camera, joins its burst, for a gap of `gapMs`. */
export function joins(a: Moment, b: Moment, gapMs: number): boolean {
  const whole = b.seconds - a.seconds;
  if (a.ms !== null && b.ms !== null) return whole * 1000 + b.ms - a.ms <= gapMs;
  // Whole seconds: frames `whole` seconds apart on the clock were taken less than `whole + 1`
  // seconds apart, and more than `whole - 1`.
  const surely = (whole + 1) * 1000 <= gapMs;
  const maybe = whole * 1000 <= Math.max(1000, gapMs);
  return surely || (maybe && a.continuous && b.continuous);
}

/** The bursts among `photos`, for a gap of `gapMs`: a photo sent to the Trash, without a time,
 * without a camera, or alone is in none. */
export function findBursts(photos: PhotoEntry[], infos: (PhotoInfo | null)[], gapMs: number): Bursts {
  const cameras = new Map<string, Moment[]>();
  photos.forEach((photo, i) => {
    const info = infos[i];
    const at = info?.capturedAt ? seconds(info.capturedAt) : null;
    if (photo.gone || !info || at === null) return;
    // A burst is one camera's frames: a photo with no camera recorded, a scan, a download or a
    // screenshot, joins none, whatever its time (record 0110).
    if (!info.make && !info.model) return;
    // One camera: its maker, model and serial number, so that two bodies of one model, as a
    // second shooter's, stay apart; one folder, as Lightroom Classic's stacks; and one file type,
    // as a camera writes each frame in one, a RAW and its JPEG being one photo already: a frame
    // converted or exported to another type, with the same camera and time, is a copy, not a
    // burst (the owner, 2026-11-28).
    const type = photo.name.includes(".") ? photo.name.split(".").pop()!.toUpperCase() : "";
    const camera = [photo.folder, info.make, info.model, info.serial ?? "", type].join("\u0000");
    const moments = cameras.get(camera) ?? [];
    moments.push({ photo: i, seconds: at, ms: info.capturedMs ?? null, continuous: info.drive === "continuous" });
    cameras.set(camera, moments);
  });
  const bursts: Bursts = new Map();
  for (const moments of cameras.values()) {
    moments.sort((a, b) => a.seconds - b.seconds || (a.ms ?? 0) - (b.ms ?? 0) || photos[a.photo].name.localeCompare(photos[b.photo].name, undefined, { numeric: true }));
    let run: number[] = [];
    const close = () => {
      if (run.length > 1) for (const photo of run) bursts.set(photo, run);
    };
    moments.forEach((moment, i) => {
      if (i > 0 && !joins(moments[i - 1], moment, gapMs)) {
        close();
        run = [];
      }
      run.push(moment.photo);
    });
    close();
  }
  return bursts;
}

/** `order` with each burst's frames together, where its first one comes, in the order's own
 * order among them, so that a closed burst is one cell whatever the order. */
export function gather(order: number[], bursts: Bursts): number[] {
  if (!bursts.size) return order;
  const place = new Map(order.map((photo, i) => [photo, i]));
  const placed = new Set<number[]>();
  const gathered: number[] = [];
  for (const photo of order) {
    const frames = bursts.get(photo);
    if (!frames) gathered.push(photo);
    else if (!placed.has(frames)) {
      placed.add(frames);
      gathered.push(...frames.filter((f) => place.has(f)).sort((a, b) => place.get(a)! - place.get(b)!));
    }
  }
  return gathered;
}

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
export function coverOf(frames: number[], photos: PhotoEntry[]): number {
  const picked = frames.find((f) => photos[f].rating.pick === "picked");
  if (picked !== undefined) return picked;
  let best = frames[0];
  for (const f of frames) if (photos[f].rating.stars > photos[best].rating.stars) best = f;
  return best;
}

/** The runs of each list, as the grid lays them out: consecutive frames of one burst, two or more. */
export function runsOf(lists: number[][], bursts: Bursts, photos: PhotoEntry[]): Run[] {
  const runs: Run[] = [];
  for (const list of lists) {
    let i = 0;
    while (i < list.length) {
      const frames = bursts.get(list[i]);
      let j = i + 1;
      while (frames && j < list.length && bursts.get(list[j]) === frames) j++;
      if (frames && j - i > 1) {
        const run = list.slice(i, j);
        runs.push({ burst: frames[0], frames: run, cover: coverOf(run, photos) });
      }
      i = j;
    }
  }
  return runs;
}

/** `list` with each closed run but its cover taken out. */
export function closeRuns(list: number[], runs: Run[], open: ReadonlySet<number>): number[] {
  const hidden = new Set<number>();
  for (const run of runs) if (!open.has(run.burst)) for (const f of run.frames) if (f !== run.cover) hidden.add(f);
  return hidden.size ? list.filter((photo) => !hidden.has(photo)) : list;
}
