import type { ReactNode } from "react";
export interface PropertiesProps {
    /** What the list holds, for a screen reader, when no heading near it says so. */
    label?: string;
    className?: string;
    children: ReactNode;
}
export declare function Properties({ label, className, children }: PropertiesProps): import("react").JSX.Element;
export interface PropertyProps {
    label: ReactNode;
    /** The value. Left out, or empty: a dash, or with `mixed`, "Several values". */
    children?: ReactNode;
    /** The value differs between the items selected. */
    mixed?: boolean;
    /** `mixed`'s own words, "Several values" by default. */
    mixedText?: string;
    /** A line under the value, quieter. */
    note?: ReactNode;
    /** Something about the value needs a look, said in words, shown with a warning sign. */
    warning?: ReactNode;
}
export declare function Property({ label, children, mixed, mixedText, note, warning }: PropertyProps): import("react").JSX.Element;
