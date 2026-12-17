export type PanelName = "folders" | "tools";
/** Each panel's widths, in points at a text size of 100%. */
export declare const PANEL_WIDTHS: Record<PanelName, {
    least: number;
    most: number;
    usual: number;
}>;
/** The photos' least width, in points, whatever the text size. */
export declare const GRID_LEAST = 320;
/** What the photographer asked of a panel: shown or not, and its width at a text size of 100%. */
export interface PanelWish {
    shown: boolean;
    width: number;
}
/** A width within a panel's least and most, at a text size of 100%. */
export declare const withinLimits: (panel: PanelName, width: number) => number;
/**
 * Each panel's width on screen, in points, 0 when it doesn't show, in a window `window` points
 * wide at the text size `scale`. When both can't show at their least beside the photos, the one
 * `givesWay` names hides.
 */
export declare function layOut(window: number, scale: number, wishes: Record<PanelName, PanelWish>, givesWay: PanelName): Record<PanelName, number>;
