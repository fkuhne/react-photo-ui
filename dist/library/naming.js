export const PARTS = ["Name", "Date", "Time", "Sequence"];
/** The ready patterns; "Shoot" is there to be typed over. */
export const READY = [
    { name: "Date_Sequence", pattern: "{Date}_{Sequence}" },
    { name: "Date_Name", pattern: "{Date}_{Name}" },
    { name: "Name_Sequence", pattern: "{Name}_{Sequence}" },
    { name: "Text_Sequence", pattern: "Shoot_{Sequence}" },
];
/** A pattern's pieces, text or parts, the parts' names in any case; and the first part it doesn't
 * know, as "{Lens}", if any. A brace left open is text. */
export function parse(pattern) {
    const pieces = [];
    let unknown = null;
    let text = "";
    for (let at = 0; at < pattern.length;) {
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
            if (text)
                pieces.push(text);
            text = "";
            pieces.push({ part });
        }
        else {
            unknown ?? (unknown = `{${word}}`);
            text += pattern.slice(open, close + 1);
        }
        at = close + 1;
    }
    if (text)
        pieces.push(text);
    return { pieces, unknown };
}
const pad = (n, digits = 2) => String(n).padStart(digits, "0");
/** From the capture time the details give, "2026-11-24 14:03:07", or else the file's time of
 * change, in milliseconds since 1970. */
export function whenOf(capturedAt, modifiedMs) {
    const m = capturedAt?.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})/);
    if (m)
        return { year: m[1], month: m[2], day: m[3], time: `${m[4]}${m[5]}${m[6]}`, fromFile: false };
    if (modifiedMs === null || modifiedMs === undefined)
        return null;
    const d = new Date(modifiedMs);
    return { year: pad(d.getFullYear(), 4), month: pad(d.getMonth() + 1), day: pad(d.getDate()), time: `${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`, fromFile: true };
}
export const dateIn = (when, form) => (form === "dashed" ? `${when.year}-${when.month}-${when.day}` : `${when.year}${when.month}${when.day}`);
/** A file's name before its extension: "DSC0001" for "DSC0001.ARW". */
export const stemOf = (name) => name.replace(/\.[^.]*$/, "");
/** Its extension, with its period: ".ARW". */
export const extensionOf = (name) => name.match(/\.[^.]*$/)?.[0] ?? "";
/** Each photo's new name, before its extension, in the order given: the sequence counts from
 * `start`, in `renamer.digits` digits at least. A photo with no time has none in its name. */
export function namesFor(pattern, photos, renamer, start) {
    const { pieces } = parse(pattern);
    return photos.map(({ name, when }, k) => pieces
        .map((piece) => {
        if (typeof piece === "string")
            return piece;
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
        .join(""));
}
