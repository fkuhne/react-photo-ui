export interface SwatchProps {
    /** Any CSS colour, such as "#e5484d" or "var(--pu-color-label-red)". */
    colour: string;
    /** Its name, when nothing beside it says the colour. */
    name?: string;
    /** A dot, by default, or a small square, as PhotoMatch's focus colours. */
    shape?: "dot" | "square";
    className?: string;
}
export declare function Swatch({ colour, name, shape, className }: SwatchProps): import("react").JSX.Element;
