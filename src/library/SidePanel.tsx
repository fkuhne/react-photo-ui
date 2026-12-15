// From PhotoMatch's app/src/SidePanel.tsx at its commit 342e5af (plan step 5.2, record 0014): the design system's Select imported from beside it.
// The side panel (plan step 2.39): Sort, then Filters, each folded away from its header. It sits on
// the right of the grid, or the left, as Settings says.
import type { ReactNode } from "react";
import { Select } from "../Select";
import { afterClosing, blurFocus } from "./focusing";
import { GROUP_KEYS, GROUP_NAMES, GROUP_WAYS, type GroupKey, type Grouping } from "./grouping";
import { SORT_KEYS, SORT_NAMES, SORT_WAYS, wayOf, type Sort, type SortKey } from "./sorting";

/** A section of the side panel, its header a button that folds it away. `extra` sits at the
 * header's right, such as Clear all; `summary` shows under it, folded or not. */
export function PanelSection(props: { name: string; open: boolean; onToggle: () => void; className?: string; extra?: ReactNode; summary?: ReactNode; children: ReactNode }) {
  const { name, open, onToggle, className, extra, summary, children } = props;
  return (
    <section className={`panel-section${className ? ` ${className}` : ""}${open ? "" : " folded"}`} aria-label={name}>
      <header>
        <h2>
          <button className="section-toggle" aria-expanded={open} data-check={`toggle-${name}`} onClick={onToggle}>
            <svg className="chevron" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
              <path d="M2.5 4.5h9L7 10.5z" />
            </svg>
            {name}
          </button>
        </h2>
        {extra}
      </header>
      {summary}
      {open && children}
    </section>
  );
}

/** The order, and the way it runs, as two dropdowns (plan steps 2.32, 2.38 and 2.39); under them,
 * Group By and the way its sections run (plan step 2.45). Folder is offered when the photos come
 * from more than one. */
export function SortSection(props: {
  sort: Sort;
  onSort: (key: SortKey) => void;
  onWay: (way: number) => void;
  grouping: Grouping;
  onGroup: (key: GroupKey) => void;
  onGroupWay: (way: number) => void;
  severalFolders: boolean;
  open: boolean;
  onToggle: () => void;
}) {
  const { sort, onSort, onWay, grouping, onGroup, onGroupWay, severalFolders, open, onToggle } = props;
  const groupings = GROUP_KEYS.filter((key) => key !== "folder" || severalFolders || grouping.key === "folder");
  return (
    <PanelSection name="Sort" className="sort-section" open={open} onToggle={onToggle}>
      <div className="sort-fields">
        <Select
          aria-label="Sort by"
          data-check="sort-by"
          data-value={sort.key}
          options={SORT_KEYS.map((key) => ({ id: key, name: SORT_NAMES[key] }))}
          value={sort.key}
          onChange={(key) => {
            onSort(key as SortKey);
            // The keys go back to the photos.
            afterClosing(blurFocus);
          }}
        />
        <Select
          aria-label="Which way"
          data-check="sort-way"
          data-value={wayOf(sort)}
          options={SORT_WAYS[sort.key].map((way, i) => ({ id: i, name: way }))}
          value={wayOf(sort)}
          onChange={(way) => {
            onWay(Number(way));
            afterClosing(blurFocus);
          }}
        />
      </div>
      <div className="sort-fields group-fields">
        <span className="group-label">Group by</span>
        <Select
          aria-label="Group by"
          data-check="group-by"
          data-value={grouping.key}
          options={groupings.map((key) => ({ id: key, name: GROUP_NAMES[key] }))}
          value={grouping.key}
          onChange={(key) => {
            onGroup(key as GroupKey);
            afterClosing(blurFocus);
          }}
        />
        {grouping.key !== "none" && (
          <Select
            aria-label="Which way the sections run"
            data-check="group-way"
            data-value={grouping.ways[grouping.key]}
            options={GROUP_WAYS[grouping.key].map((way, i) => ({ id: i, name: way }))}
            value={grouping.ways[grouping.key]}
            onChange={(way) => {
              onGroupWay(Number(way));
              afterClosing(blurFocus);
            }}
          />
        )}
      </div>
    </PanelSection>
  );
}
