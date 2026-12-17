import type { DateForm, Renamer } from "./types";
export declare const PARTS: readonly ["Name", "Date", "Time", "Sequence"];
export type Part = (typeof PARTS)[number];
/** The ready patterns; "Shoot" is there to be typed over. */
export declare const READY: {
    name: string;
    pattern: string;
}[];
/** A pattern's pieces, text or parts, the parts' names in any case; and the first part it doesn't
 * know, as "{Lens}", if any. A brace left open is text. */
export declare function parse(pattern: string): {
    pieces: (string | {
        part: Part;
    })[];
    unknown: string | null;
};
/** When a photo was taken, as its name gives it: its capture time, or else its file's time of
 * change, in local time. */
export interface When {
    year: string;
    month: string;
    day: string;
    /** 140307 */
    time: string;
    fromFile: boolean;
}
/** From the capture time the details give, "2026-11-24 14:03:07", or else the file's time of
 * change, in milliseconds since 1970. */
export declare function whenOf(capturedAt: string | null | undefined, modifiedMs: number | null | undefined): When | null;
export declare const dateIn: (when: When, form: DateForm) => string;
/** A file's name before its extension: "DSC0001" for "DSC0001.ARW". */
export declare const stemOf: (name: string) => string;
/** Its extension, with its period: ".ARW". */
export declare const extensionOf: (name: string) => string;
/** Each photo's new name, before its extension, in the order given: the sequence counts from
 * `start`, in `renamer.digits` digits at least. A photo with no time has none in its name. */
export declare function namesFor(pattern: string, photos: {
    name: string;
    when: When | null;
}[], renamer: Renamer, start: number): string[];
