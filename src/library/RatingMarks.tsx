// From PhotoMatch's app/src/RatingMarks.tsx at its commit 342e5af (plan step 5.2, record 0014): its types from the library's own.
// A photo's colour label, stars and pick, as the grid, the large view and the filters show them.
import type { Label, Pick, Rating } from "./types";
import { stars } from "./format";
import { LABEL_NAMES, PICK_NAMES } from "./filters";

export function RatingMarks({ rating }: { rating: Rating }) {
  return (
    <span className="rating-marks">
      {rating.label !== "none" && <LabelDot label={rating.label} />}
      {rating.stars > 0 && (
        <span className="stars" aria-label={`${rating.stars} stars`}>
          {stars(rating.stars)}
        </span>
      )}
      {rating.pick !== "unpicked" && <PickMark pick={rating.pick} />}
    </span>
  );
}

export function LabelDot({ label }: { label: Label }) {
  return <span className={`label-dot ${label}`} data-label={label} role="img" aria-label={LABEL_NAMES[label]} title={LABEL_NAMES[label]} />;
}

/** A flag for a pick, a struck circle for a reject, and an empty flag for neither. */
export function PickMark({ pick }: { pick: Pick }) {
  if (pick === "rejected") {
    return (
      <svg className="reject" viewBox="0 0 12 12" role="img" aria-label={PICK_NAMES.rejected}>
        <title>{PICK_NAMES.rejected}</title>
        <circle cx="6" cy="6" r="4.6" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M2.8 9.2l6.4-6.4" stroke="currentColor" strokeWidth="1.5" />
      </svg>
    );
  }
  return (
    <svg className={pick === "picked" ? "flag" : "flag unpicked"} viewBox="0 0 12 12" role="img" aria-label={PICK_NAMES[pick]}>
      <title>{PICK_NAMES[pick]}</title>
      <path d="M2.5 1v10.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M2.5 1.5h7L7.7 4.25 9.5 7h-7z" fill={pick === "picked" ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
