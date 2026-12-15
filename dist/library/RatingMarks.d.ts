import type { Label, Pick, Rating } from "./types";
export declare function RatingMarks({ rating }: {
    rating: Rating;
}): import("react").JSX.Element;
export declare function LabelDot({ label }: {
    label: Label;
}): import("react").JSX.Element;
/** A flag for a pick, a struck circle for a reject, and an empty flag for neither. */
export declare function PickMark({ pick }: {
    pick: Pick;
}): import("react").JSX.Element;
