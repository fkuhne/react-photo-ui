// The library's model, shared by PhotoMatch and PhotoDev (plan step 5.1, record 0014): its types,
// its filters, sorts and groups, and the formatting and focus helpers the panels use.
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
