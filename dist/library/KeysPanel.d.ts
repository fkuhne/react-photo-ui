/** A key, or keys, as written on the keyboard; what it does; and what more it does somewhere. */
export type Key = {
    keys: string;
    what: string;
    note?: string;
};
/** A section of the keys: its id, its name in the list, a line above its keys, and its keys. */
export type KeySection = {
    id: string;
    name: string;
    intro?: string;
    keys: Key[];
};
export declare function KeysPanel({ sections, title, onClose }: {
    sections: KeySection[];
    title?: string;
    onClose: () => void;
}): import("react").JSX.Element;
