export declare function Splitter(props: {
    /** The panel's name, for screen readers: "Folders panel". */
    name: string;
    /** Which side of the photos the panel is on: the bottom for a panel at their foot. */
    side: "left" | "right" | "bottom";
    /** Where the line is, from the window's own side: the panel's width on screen, or its height
     * for a panel at the bottom. */
    at: number;
    least: number;
    most: number;
    /** The panel's element, which the line resizes. */
    controls: string;
    check: string;
    /** A width asked for, or a height, as the line moves; the app keeps it within the limits, and keeps it. */
    onResize: (width: number) => void;
    onReset: () => void;
    onHide: () => void;
}): import("react").JSX.Element;
