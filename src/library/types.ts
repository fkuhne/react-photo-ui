// The library's model (plan step 5.1, record 0014): what the shared panels and their filters,
// sorts and groups read of a photo, as PhotoMatch's types at its commit 342e5af have it. An app's
// own types give these fields, by these names, and pass as they are.

/** Lightroom's three flag states. */
export type Pick = "unpicked" | "picked" | "rejected";
/** Lightroom's colour labels that have a key (6 to 9). */
export type Label = "none" | "red" | "yellow" | "green" | "blue";

export interface Rating {
  pick: Pick;
  /** 0 to 5. */
  stars: number;
  label: Label;
}

/** A photo in a folder's listing, as the panels read it. */
export interface PhotoEntry {
  /** Its file's name. */
  name: string;
  /** The subfolder it's in, relative to the folder opened; "" for that folder itself. */
  folder: string;
  rating: Rating;
  /** The JPEG shot beside a RAW file, if any. */
  companion: string | null;
  /** The photographer's tags, each its levels joined by " > ", as "Travel > Japan", sorted. */
  tags: string[];
  /** Gone from its folder while it's listed. */
  gone?: boolean;
}

export interface Position {
  latitude: number;
  longitude: number;
}

/** A place, named offline from a photo's position. */
export interface Place {
  town: string | null;
  region: string | null;
  country: string;
}

/** A photo's details, as the panels read them; none until read. */
export interface PhotoInfo {
  make: string;
  model: string;
  lens: string;
  /** The capture time, as "2024-03-26T10:15:00", or none. */
  capturedAt: string | null;
  /** Its milliseconds, for bursts. */
  capturedMs: number | null;
  iso: number;
  shutterSeconds: number;
  aperture: number;
  focalLengthMm: number;
  width: number;
  height: number;
  /** Where it was taken, and its place named; an app that doesn't read them leaves them out. */
  position?: Position | null;
  place?: Place | null;
}

/** A folder in the Folders panel, as the app reads it. */
export interface FolderNode {
  path: string;
  name: string;
  hasSubfolders: boolean;
  /** Not there: a drive unplugged, or the folder moved or deleted. */
  missing: boolean;
  /** A package, as the Photos library, which the panel doesn't open by itself. */
  package: boolean;
}
