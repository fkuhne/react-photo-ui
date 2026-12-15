import type { Label, Pick, PhotoEntry, PhotoInfo, Place } from "./types";
export type FacetKey = "pick" | "label" | "tags" | PlaceLevel | "make" | "model" | "lens" | "type" | "folder";
export type RangeKey = "iso" | "aperture" | "shutter" | "focal";
export declare const PICK_NAMES: Record<Pick, string>;
export declare const LABEL_NAMES: Record<Label, string>;
/** "ARW", or "ARW + JPG" for a RAW+JPEG pair. */
export declare function fileType(photo: PhotoEntry): string;
/** A photo without the photographer's tags, as the Tags checklist lists it (record 0042). */
export declare const NO_TAGS = "No tags";
/** A place's level, as Group By and the place filters name it (records 0041 and 0109). */
export type PlaceLevel = "town" | "region" | "country";
/** A place's name at a level: "San Francisco, California, United States" for its town, its
 * region and country without one; "California, United States" for its region; "United States"
 * for its country. `null` for no place. Group By's sections and the place filters both. */
export declare function placeName(level: PlaceLevel, place: Place | null | undefined): string | null;
/** A photo with no place, no position or one far from any town: Group By's last section, and the
 * place filters' last value (record 0109). */
export declare const NO_PLACE = "No place";
/** A checklist: the photos whose value is one of those ticked; a photo with several, as its
 * tags, passes if any is. None ticked lets every photo through. */
export interface Facet {
    key: FacetKey;
    label: string;
    /** `null` when it can't be known yet. */
    value: (photo: PhotoEntry, info: PhotoInfo | null) => string | null;
    /** A photo's values when it may have several, in place of `value`. */
    values?: (photo: PhotoEntry) => string[];
    /** Every value, in the order to list them, each shown even at 0; otherwise the values the
     * photos have, alphabetical. */
    order?: string[];
    /** Values listed after the others, when the photos have them: "No place". */
    last?: string[];
}
export declare const FACETS: Record<FacetKey, Facet>;
/** A range, from and to, between values the library holds or values typed. */
export interface RangeDef {
    key: RangeKey;
    label: string;
    /** 0 when the file doesn't say. */
    value: (info: PhotoInfo) => number;
    format: (value: number) => string;
    /** A typed value, or `null` if it isn't one. */
    parse: (text: string) => number | null;
}
export declare const RANGES: Record<RangeKey, RangeDef>;
export interface Range {
    from: number | null;
    to: number | null;
}
/** How the stars filter compares, as Lightroom's ≤, = and ≥ (plan steps 2.17 and 2.18). */
export type StarsCompare = "atMost" | "exactly" | "atLeast";
export declare const STARS_COMPARES: StarsCompare[];
/** A number of stars, and how to compare with it. */
export type StarsFilter = "any" | {
    count: number;
    compare: StarsCompare;
};
export type OrientationFilter = "all" | "landscape" | "portrait";
/** An area of the map, in degrees: the photos taken inside it (plan step 2.95, record 0083). Its
 * east may pass 180 when it crosses the date line. */
export interface Area {
    west: number;
    south: number;
    east: number;
    north: number;
}
/** Whether a position is inside an area, its longitude taken round the world as the map's is. */
export declare function inArea(area: Area, at: {
    latitude: number;
    longitude: number;
}): boolean;
export interface Filters {
    /** The Map's Only Photos in View: the photos inside its view, or `null` (record 0083). */
    area: Area | null;
    stars: StarsFilter;
    ticked: Partial<Record<FacetKey, string[]>>;
    ranges: Partial<Record<RangeKey, Range>>;
    /** As `YYYY`, `YYYY-MM`, `YYYY-MM-DD` or `YYYY-MM-DD HH:MM`, or "" for no bound. */
    takenFrom: string;
    takenTo: string;
    orientation: OrientationFilter;
}
export declare const NO_FILTERS: Filters;
/** Whether any filter narrows the photos: a checklist emptied by hand, or a range cleared, is
 * as good as never set (plan step 2.22). */
export declare function isFiltering(filters: Filters): boolean;
/** "3 or more", "Exactly 3", "3 or less". */
export declare function describeStars(filter: StarsFilter): string;
/** Whether `stars` passes the filter; also which stars the filter lights. */
export declare function passesStars(stars: number, filter: StarsFilter): boolean;
/** A date typed as `YYYY`, `YYYY-MM`, `YYYY-MM-DD` or with a time, `YYYY-MM-DD HH:MM`; "/" works too. */
export declare function parseTaken(text: string): string | null;
/** Whether a photo passes the filters, leaving out the checklist `except`, to count its values. */
export declare function matches(photo: PhotoEntry, info: PhotoInfo | null, filters: Filters, except?: FacetKey | "area"): boolean;
export interface FacetValue {
    value: string;
    /** Photos with this value that pass the other filters. */
    count: number;
}
export declare function facetValues(photos: PhotoEntry[], infos: (PhotoInfo | null)[], filters: Filters, facet: Facet): FacetValue[];
/** The distinct values the library holds for a range, smallest first. */
export declare function rangeOptions(infos: (PhotoInfo | null)[], def: RangeDef): number[];
/** The days the library's photos were taken on, as `YYYY-MM-DD`, earliest first. */
export declare function takenDays(infos: (PhotoInfo | null)[]): string[];
