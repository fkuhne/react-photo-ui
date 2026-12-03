// Labelled values, as a panel lists a photo's details (plan step 4.1, record 0013): a description
// list, each row a label and its value, the value selectable as text. A value that differs between
// the items selected is shown as such, quietly, "Several values" unless told otherwise; a note may
// sit under a value; a warning, with its sign, says when a value needs a look. Nothing to press, so
// no React Aria here: HTML's own `dl`, `dt` and `dd`, drawn by `controls.css`.
import type { ReactNode } from "react";
import { Icon } from "./Icon";

export interface PropertiesProps {
  /** What the list holds, for a screen reader, when no heading near it says so. */
  label?: string;
  className?: string;
  children: ReactNode;
}

export function Properties({ label, className, children }: PropertiesProps) {
  return (
    <dl className={["pu-properties", className].filter(Boolean).join(" ")} aria-label={label}>
      {children}
    </dl>
  );
}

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

export function Property({ label, children, mixed, mixedText = "Several values", note, warning }: PropertyProps) {
  const empty = children === undefined || children === null || children === "" || children === false;
  return (
    <div className="pu-property" data-mixed={mixed || undefined}>
      <dt className="pu-property-label">{label}</dt>
      <dd className="pu-property-value">
        {empty ? <span className={mixed ? "pu-property-mixed" : "pu-property-empty"}>{mixed ? mixedText : "—"}</span> : <span>{children}</span>}
        {note && <span className="pu-property-note">{note}</span>}
        {warning && (
          <span className="pu-property-warning">
            <Icon name="triangle-alert" />
            {warning}
          </span>
        )}
      </dd>
    </div>
  );
}
