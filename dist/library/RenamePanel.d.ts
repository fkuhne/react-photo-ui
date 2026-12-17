import type { NewName, RenameCheck, Renamer } from "./types";
export interface RenamedPhoto {
    index: number;
    /** Its file's name now: "DSC0001.ARW". */
    name: string;
    capturedAt: string | null | undefined;
}
export declare function RenamePanel({ check, modifiedTimes, photos, renamer, onRename, onClose, }: {
    /** The app's word on each name, as its core checks them. */
    check: (names: NewName[]) => Promise<RenameCheck[]>;
    /** The files' times of change, in milliseconds since 1970, for the photos with no capture time;
     * without it, such a photo has no date or time in its name. */
    modifiedTimes?: (indices: number[]) => Promise<(number | null)[]>;
    /** The photos to rename, in the grid's order, which the sequence follows. */
    photos: RenamedPhoto[];
    renamer: Renamer;
    /** Renames them, as `names` says; `keepBoth` numbers those whose names are taken, or else they're
     * skipped. `kept` is the pattern to keep for next time, if one was used. */
    onRename: (names: NewName[], keepBoth: boolean, kept: Renamer | null) => void;
    onClose: () => void;
}): import("react").JSX.Element;
