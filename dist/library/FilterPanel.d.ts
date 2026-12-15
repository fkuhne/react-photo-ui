import type { PhotoEntry, PhotoInfo } from "./types";
import { type Filters, type StarsCompare } from "./filters";
interface Props {
    photos: PhotoEntry[];
    infos: (PhotoInfo | null)[];
    filters: Filters;
    onChange: (filters: Filters) => void;
    /** How the stars filter compares; it stays as chosen when the filter clears. */
    starsCompare: StarsCompare;
    onStarsCompare: (compare: StarsCompare) => void;
    /** Photos that pass the filters. */
    shown: number;
    /** Photos whose details are read, while some aren't yet. */
    reading: {
        done: number;
        total: number;
    } | null;
    /** Unfolded, or folded away to its header and count (plan step 2.39). */
    open: boolean;
    onToggle: () => void;
    /** A tag renamed, or taken off, on every photo of the folder that has it (record 0042). */
    onRenameTag: (from: string, to: string) => void;
    onRemoveTag: (tag: string) => void;
    /** A tag's right click: the app's own menu, which offers Rename, then `rename`, and Remove From
     * All Photos, then `remove`. Without it, a tag has no menu. */
    onTagMenu?: TagMenu;
}
/** The app's menu for a tag, such as PhotoMatch's native one. */
export type TagMenu = (tag: string, rename: () => void, remove: () => void) => void | Promise<void>;
export declare function FilterPanel({ photos, infos, filters, onChange, starsCompare, onStarsCompare, shown, reading, open, onToggle, onRenameTag, onRemoveTag, onTagMenu }: Props): import("react").JSX.Element;
export {};
