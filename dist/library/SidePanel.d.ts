import type { ReactNode } from "react";
import { type GroupKey, type Grouping } from "./grouping";
import { type Sort, type SortKey } from "./sorting";
/** A section of the side panel, its header a button that folds it away. `extra` sits at the
 * header's right, such as Clear all; `summary` shows under it, folded or not. */
export declare function PanelSection(props: {
    name: string;
    open: boolean;
    onToggle: () => void;
    className?: string;
    extra?: ReactNode;
    summary?: ReactNode;
    children: ReactNode;
}): import("react").JSX.Element;
/** The order, and the way it runs, as two dropdowns (plan steps 2.32, 2.38 and 2.39); under them,
 * Group By and the way its sections run (plan step 2.45). Folder is offered when the photos come
 * from more than one. */
export declare function SortSection(props: {
    sort: Sort;
    onSort: (key: SortKey) => void;
    onWay: (way: number) => void;
    grouping: Grouping;
    onGroup: (key: GroupKey) => void;
    onGroupWay: (way: number) => void;
    severalFolders: boolean;
    open: boolean;
    onToggle: () => void;
}): import("react").JSX.Element;
