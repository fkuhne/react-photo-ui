import { type ReactNode } from "react";
/** `value` kept within `min` and `max`, and on the slider's steps from `min`. */
export declare function stepValue(value: number, min: number, max: number, step: number): number;
/** The first number in a typed text, a minus sign or a decimal comma too, such as "+0,5 EV"; null
 * when there's none. */
export declare function typedNumber(text: string): number | null;
/** How far a drag moves the value with Option, or Alt, held: a tenth as far. */
export declare const FINE = 0.1;
export interface EditSliderProps {
    /** The name, on the left. */
    label: ReactNode;
    /** The name for a screen reader, when `label` isn't text. */
    "aria-label"?: string;
    value: number;
    onChange: (value: number) => void;
    minValue: number;
    maxValue: number;
    step?: number;
    /** How the value reads on the right, such as "+0.20 EV". */
    format: (value: number) => string;
    /** What a typed text means, such as kelvin to the slider's position; null keeps the value. Its
     * value is kept within the range only, as the app reads it, since the slider's steps may be
     * coarser than what's typed, as Temp's positions are for kelvin. By default the first number in
     * the text, on the slider's steps. */
    parse?: (text: string) => number | null;
    /** Back to the default, on a double-click on the name or the groove. */
    onReset: () => void;
    /** Whether the value differs from its default: the name then takes the accent. */
    changed: boolean;
    /** Where the fill starts: by default the middle for a slider that goes both ways, the left end
     * for one that starts at nothing; or a value, such as the white as shot. */
    zero?: number;
    /** A coloured groove in place of the fill, as a CSS background, such as Temp's blue to yellow. */
    track?: string;
    /** A colour's swatch before the name, as the colour mixer's. */
    swatch?: string;
    isDisabled?: boolean;
    /** Attributes for the app's own checks, on the slider's root. */
    data?: Record<`data-${string}`, string>;
    className?: string;
}
export declare function EditSlider({ label, value, onChange, minValue, maxValue, step, format, parse, onReset, changed, zero, track, swatch, isDisabled, data, className, ...props }: EditSliderProps): import("react").JSX.Element;
