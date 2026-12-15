export declare function shutter(seconds: number): string;
export declare function aperture(f: number): string;
export declare function iso(value: number): string;
export declare function stars(count: number): string;
export declare function focalLength(mm: number): string;
export declare function megapixels(width: number, height: number): string;
export declare const cameraShown: {
    aperture: (f: number) => string;
    /** "1/250 s" where it's a fraction of a second, as a camera sets it; "0.6 s", "2 s" otherwise. */
    shutter: (seconds: number) => string;
    iso: (value: number) => string;
    focalLength: (mm: number) => string;
};
/** Whether PhotoMatch reads what was typed as the camera's `kind`: "f/2.8", "1/250 s", "ISO 400",
 * "50 mm", or any text for the maker, the model and the lens. */
export declare function cameraReads(kind: "aperture" | "shutter" | "iso" | "focalLength", typed: string): boolean;
