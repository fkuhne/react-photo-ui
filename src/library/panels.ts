// Copied from PhotoMatch's app/src/panels.ts at its commit 31ff2ae, unchanged (plan step 5.6,
// record 0014).
// The side panels' widths (plan step 2.66, record 0052): the Library panel, once the Folders panel,
// and the Tools panel (plan step 2.99, record 0090),
// each resized by dragging its edge, within its least and its most, grown with the text size. The
// photos keep GRID_LEAST points: the panels narrow to their least as the window does, then the
// one that gives way hides, until the window is wide enough again.

export type PanelName = "folders" | "tools";

/** Each panel's widths, in points at a text size of 100%. */
export const PANEL_WIDTHS: Record<PanelName, { least: number; most: number; usual: number }> = {
  folders: { least: 240, most: 480, usual: 270 },
  tools: { least: 240, most: 480, usual: 270 },
};

/** The photos' least width, in points, whatever the text size. */
export const GRID_LEAST = 320;

/** What the photographer asked of a panel: shown or not, and its width at a text size of 100%. */
export interface PanelWish {
  shown: boolean;
  width: number;
}

/** A width within a panel's least and most, at a text size of 100%. */
export const withinLimits = (panel: PanelName, width: number) =>
  Math.round(Math.min(PANEL_WIDTHS[panel].most, Math.max(PANEL_WIDTHS[panel].least, width)));

/**
 * Each panel's width on screen, in points, 0 when it doesn't show, in a window `window` points
 * wide at the text size `scale`. When both can't show at their least beside the photos, the one
 * `givesWay` names hides.
 */
export function layOut(window: number, scale: number, wishes: Record<PanelName, PanelWish>, givesWay: PanelName): Record<PanelName, number> {
  const least = (panel: PanelName) => PANEL_WIDTHS[panel].least * scale;
  const wanted = (panel: PanelName) => (wishes[panel].shown ? withinLimits(panel, wishes[panel].width) * scale : 0);
  const room = Math.max(0, window - GRID_LEAST);
  const widths = { folders: wanted("folders"), tools: wanted("tools") };
  if (widths.folders + widths.tools <= room) return rounded(widths);
  const shown = (["folders", "tools"] as PanelName[]).filter((panel) => widths[panel] > 0);
  if (shown.length === 2 && least("folders") + least("tools") > room) {
    widths[givesWay] = 0;
    const other: PanelName = givesWay === "folders" ? "tools" : "folders";
    widths[other] = Math.max(least(other), Math.min(widths[other], room));
    return rounded(widths);
  }
  if (shown.length === 1) {
    const panel = shown[0];
    widths[panel] = Math.max(least(panel), Math.min(widths[panel], room));
    return rounded(widths);
  }
  // Both fit at their least: each gives up its share of what's missing, by how far it's over its least.
  const over = { folders: widths.folders - least("folders"), tools: widths.tools - least("tools") };
  const missing = widths.folders + widths.tools - room;
  const spare = over.folders + over.tools;
  for (const panel of shown) widths[panel] -= (missing * over[panel]) / spare;
  return rounded(widths);
}

const rounded = (widths: Record<PanelName, number>) => ({ folders: Math.round(widths.folders), tools: Math.round(widths.tools) });
