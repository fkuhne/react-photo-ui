// From PhotoMatch's app/src/format.ts at its commit 342e5af, unchanged but for its imports (plan step 5.1,
// record 0014). The plan steps named below are PhotoMatch's.
// Exposure values as photographers write them.

export function shutter(seconds: number): string {
  if (!seconds) return "";
  if (seconds >= 0.3) return `${Number(seconds.toFixed(1))} s`;
  return `1/${Math.round(1 / seconds)} s`;
}

export function aperture(f: number): string {
  return f ? `ƒ/${Number(f.toFixed(1))}` : "";
}

export function iso(value: number): string {
  return value ? `ISO ${value}` : "";
}

export function stars(count: number): string {
  return "★".repeat(count);
}

export function focalLength(mm: number): string {
  return mm ? `${Math.round(mm)} mm` : "";
}

export function megapixels(width: number, height: number): string {
  return `${((width * height) / 1e6).toFixed(1)} MP`;
}

// The camera's details as the Metadata section shows them, to edit (plan step 6.8b, record 0103):
// whole, as the file holds them, so that a value saved untouched stays the same; and what's typed
// read as the shared library's `Camera::read` reads it, to say so before it's saved.

/** A number with at most `places` decimals, without trailing zeros. */
const exact = (v: number, places = 2) => String(Number(v.toFixed(places)));

export const cameraShown = {
  aperture: (f: number) => `ƒ/${exact(f)}`,
  /** "1/250 s" where it's a fraction of a second, as a camera sets it; "0.6 s", "2 s" otherwise. */
  shutter: (seconds: number) => {
    const per = 1 / seconds;
    return seconds < 1 && Math.abs(per - Math.round(per)) < 0.01 * per ? `1/${Math.round(per)} s` : `${exact(seconds)} s`;
  },
  iso: (value: number) => String(value),
  focalLength: (mm: number) => `${exact(mm)} mm`,
};

/** A decimal number, a comma for its point allowed. */
function decimal(text: string): number | null {
  const t = text.trim().replace(",", ".");
  if (!/^[+]?(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const v = Number(t);
  return Number.isFinite(v) ? v : null;
}

/** Whether PhotoMatch reads what was typed as the camera's `kind`: "f/2.8", "1/250 s", "ISO 400",
 * "50 mm", or any text for the maker, the model and the lens. */
export function cameraReads(kind: "aperture" | "shutter" | "iso" | "focalLength", typed: string): boolean {
  const t = typed.trim().toLowerCase();
  if (!t) return true;
  switch (kind) {
    case "aperture": {
      const v = decimal(t.replace(/^[ƒf]\s*\/?/, ""));
      return v !== null && v >= 0.5 && v <= 256;
    }
    case "shutter": {
      const s = t.replace(/\s*(seconds|second|secs|sec|s|"|″)$/, "").trim();
      const fraction = /^(\d+)\s*\/\s*(\d+)$/.exec(s);
      const v = fraction ? Number(fraction[1]) / Number(fraction[2]) : decimal(s);
      // `200` alone is a camera's 1/200 as much as 200 seconds: a number of one or more needs its
      // unit, as the shared library's `Camera::read` asks (the owner, 2026-12-10).
      if (!fraction && s === t && v !== null && v >= 1) return false;
      return v !== null && Number.isFinite(v) && v >= 1e-5 && v <= 86400;
    }
    case "iso": {
      const s = t.replace(/^iso/, "").trim().replace(/[,.\s ]/g, "");
      if (!/^\d+$/.test(s)) return false;
      const v = Number(s);
      return v >= 1 && v <= 10_000_000;
    }
    case "focalLength": {
      const v = decimal(t.replace(/mm$/, ""));
      return v !== null && v >= 0.1 && v <= 10000;
    }
  }
}
