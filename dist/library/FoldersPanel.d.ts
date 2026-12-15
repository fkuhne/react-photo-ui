import { type ReactNode } from "react";
import type { FolderNode } from "./types";
export declare function FoldersPanel(props: {
    id: string;
    side: "left" | "right";
    roots: FolderNode[];
    /** From the folder added that holds the folder open, down to it: opened, the last highlighted. */
    chain: string[];
    counts: Record<string, number>;
    onOpen: (path: string) => void;
    onAdd: () => void;
    onMenu: (folder: FolderNode, added: boolean) => void;
    /** A folder's subfolders, read by the app, each time the folder opens. */
    loadSubfolders: (path: string) => Promise<FolderNode[]>;
    /** The key for File → Open Folder…, shown on the + button, such as "⌘O". */
    openKey?: string;
    /** The folder photos are dragged over (plan step 2.71): lit up, and opened after a moment, so a
     * drag can reach a subfolder, as Finder's folders spring open. */
    dropTarget?: string | null;
    /** The panel's element, for the Filters' ticks held in place (heldInPlace.ts). */
    asideRef?: (element: HTMLElement | null) => void;
    /** What sits under the folders: Sort and Filters, once a folder is open (plan step 2.99). */
    sections?: ReactNode;
}): import("react").JSX.Element;
