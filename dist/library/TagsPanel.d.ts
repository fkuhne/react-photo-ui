import { type Ref } from "react";
import type { PhotoEntry } from "./types";
interface EditorProps {
    /** The photos it acts on. */
    photos: PhotoEntry[];
    /** Every tag of the folder, for completing. */
    folderTags: string[];
    onAdd: (tags: string[]) => void;
    onRemove: (tag: string) => void;
    inputRef?: Ref<HTMLInputElement>;
    /** Esc in the field, as the large view's box closes on it. */
    onEscape?: () => void;
}
export declare function TagsEditor({ photos, folderTags, onAdd, onRemove, inputRef, onEscape }: EditorProps): import("react").JSX.Element;
/** The Tags section of the side panel. */
export declare function TagsSection(props: EditorProps & {
    open: boolean;
    onToggle: () => void;
}): import("react").JSX.Element;
export {};
