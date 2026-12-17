// The library's model and panels, shared by PhotoMatch and PhotoDev (plan steps 5.1 and 5.2, record
// 0014): its types, its filters, sorts and groups, the formatting and focus helpers, and the panels
// that show them, drawn by `photo-ui/library.css`.
export * from "./types";
export * from "./filters";
export * from "./sorting";
export {
  DEFAULT_GROUPING,
  GROUP_KEYS,
  GROUP_NAMES,
  GROUP_WAYS,
  dayName,
  groupPhotos,
  isPlace,
  usesDetails,
  type GroupKey,
  type Grouping,
  // Renamed: the design system's Section is the panel's folding section.
  type Section as PhotoSection,
} from "./grouping";
export * from "./format";
export * from "./focusing";

// The panels (plan step 5.2).
export { ClearButton, ComboField } from "./ComboField";
export { FilterPanel, type TagMenu } from "./FilterPanel";
export { FoldersPanel } from "./FoldersPanel";
export { LabelDot, PickMark, RatingMarks } from "./RatingMarks";
export { PanelSection, SortSection } from "./SidePanel";
export { TagsEditor, TagsSection } from "./TagsPanel";

// File → Rename… (plan step 5.5).
export { RenamePanel, type RenamedPhoto } from "./RenamePanel";
export { PARTS, READY, dateIn, extensionOf, namesFor, parse, stemOf, whenOf, type Part, type When } from "./naming";

// The window's frame, as PhotoMatch's (plan step 5.6): a side panel's edge, the panels' widths, and
// the open folder's path at the window's foot.
export { Splitter } from "./Splitter";
export { BURST_GAP_MAX_MS, BURST_GAP_MIN_MS, DEFAULT_BURST_GAP_MS, closeRuns, coverOf, findBursts, gather, joins, runsOf, type Bursts, type Run } from "./bursts";
export { KeysPanel, type Key, type KeySection } from "./KeysPanel";
export { WelcomePanel } from "./WelcomePanel";
export { FolderPath } from "./FolderPath";
export { GRID_LEAST, PANEL_WIDTHS, layOut, withinLimits, type PanelName, type PanelWish } from "./panels";
