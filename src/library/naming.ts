// From PhotoMatch's app/src/naming.ts at 342e5af (plan step 5.5, record 0014): its imports alone changed.
// File → Rename…'s pattern (plan step 2.72, record 0057): text and the parts {Name}, {Date},
// {Time} and {Sequence}, made into each photo's new name, before its extension. The core checks
// each name, and renames.
import type { DateForm, Renamer } from "./types";

export const PARTS = ["Name", "Date", "Time", "Sequence"] as const;
export type Part = (typeof PARTS)[number];

/** The ready patterns; "Shoot" is there to be typed over. */
export const READY: { name: string; pattern: string }[] = [
  { name: "Date_Sequence", pattern: "{Date}_{Sequence}" },
  { name: "Date_Name", pattern: "{Date}_{Name}" },
  { name: "Name_Sequence", pattern: "{Name}_{Sequence}" },
  { name: "Text_Sequence", pattern: "Shoot_{Sequence}" },
];

/** A pattern's pieces, text or parts, the parts' names in any case; and the first part it doesn't
 * know, as "{Lens}", if any. A brace left open is text. */
export function parse(pattern: string): { pieces: (string | { part: Part })[]; unknown: string | null } {
  const pieces: (string | { part: Part })[] = [];
  let unknown: string | null = null;
  let text = "";
  for (let at = 0; at < pattern.length; ) {
    const open = pattern.indexOf("{", at);
    const close = open < 0 ? -1 : pattern.indexOf("}", open);
    if (open < 0 || close < 0) {
      text += pattern.slice(at);
      break;
    }
    text += pattern.slice(at, open);
    const word = pattern.slice(open + 1, close).trim();
    const part = PARTS.find((p) => p.toLowerCase() === word.toLowerCase());
    if (part) {
      if (text) pieces.push(text);
      text = "";
      pieces.push({ part });
    } else {
      unknown ??= `{${word}}`;
      text += pattern.slice(open, close + 1);
    }
    at = close + 1;
  }
  if (text) pieces.push(text);
  return { pieces, unknown };
}

/** When a photo was taken, as its name gives it: its capture time, or else its file's time of
 * change, in local time. */
export interface When {
  year: string;
  month: string;
  day: string;
  /** 140307 */
  time: string;
  fromFile: boolean;
}

const pad = (n: number, digits = 2) => String(n).padStart(digits, "0");

/** From the capture time the details give, "2026-11-24 14:03:07", or else the file's time of
 * change, in milliseconds since 1970. */
export function whenOf(capturedAt: string | null | undefined, modifiedMs: number | null | undefined): When | null {
  const m = capturedAt?.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
  if (m) return { year: m[1], month: m[2], day: m[3], time: `${m[4]}${m[5]}${m[6]}`, fromFile: false };
  if (modifiedMs === null || modifiedMs === undefined) return null;
  const d = new Date(modifiedMs);
  return { year: pad(d.getFullYear(), 4), month: pad(d.getMonth() + 1), day: pad(d.getDate()), time: `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`, fromFile: true };
}

export const dateIn = (when: When, form: DateForm) => (form === "dashed" ? `${when.year}-${when.month}-${when.day}` : `${when.year}${when.month}${when.day}`);

/** A file's name before its extension: "DSC0001" for "DSC0001.ARW". */
export const stemOf = (name: string) => name.replace(/\.[^.]*$/, "");
/** Its extension, with its period: ".ARW". */
export const extensionOf = (name: string) => name.match(/\.[^.]*$/)?.[0] ?? "";

/** Each photo's new name, before its extension, in the order given: the sequence counts from
 * `start`, in `renamer.digits` digits at least. A photo with no time has none in its name. */
export function namesFor(pattern: string, photos: { name: string; when: When | null }[], renamer: Renamer, start: number): string[] {
  const { pieces } = parse(pattern);
  return photos.map(({ name, when }, k) =>
    pieces
      .map((piece) => {
        if (typeof piece === "string") return piece;
        switch (piece.part) {
          case "Name":
            return stemOf(name);
          case "Date":
            return when ? dateIn(when, renamer.date) : "";
          case "Time":
            return when?.time ?? "";
          case "Sequence":
            return pad(start + k, renamer.digits);
        }
      })
      .join(""),
  );
}
