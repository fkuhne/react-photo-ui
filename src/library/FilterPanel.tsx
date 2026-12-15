// From PhotoMatch's app/src/FilterPanel.tsx at its commit 342e5af (plan step 5.2, record 0014): its types from the library's own, the controls from beside it, and the app's menu for a tag, `onTagMenu`, given by the app.
// The filters, a section of the side panel (plan steps 2.4, 2.5 and 2.39). Each checklist
// counts the photos that pass the other filters. Every filter clears back to Any on its own,
// with a circled ×. Pick, label and stars are clicked as the marks themselves (plan step 2.17).
// The order is the owner's (plan step 2.19): the ratings, the date, the place (plan step 6.7c,
// record 0109), the settings, then the gear.
import { Fragment, useMemo, useState, type ReactNode } from "react";
import type { Label, Pick, PhotoEntry, PhotoInfo } from "./types";
import { ClearButton, ComboField } from "./ComboField";
import {
  describeStars,
  FACETS,
  facetValues,
  isFiltering,
  LABEL_NAMES,
  matches,
  NO_FILTERS,
  NO_TAGS,
  parseTaken,
  passesStars,
  PICK_NAMES,
  RANGES,
  rangeOptions,
  takenDays,
  type Facet,
  type Filters,
  type OrientationFilter,
  type RangeDef,
  type StarsCompare,
  type StarsFilter,
} from "./filters";
import { LabelDot, PickMark } from "./RatingMarks";
import { PanelSection } from "./SidePanel";
import { Button } from "../Button";
import { Checkbox, Segmented as SegmentedChoice, ToggleButton } from "../Choices";
import { Field } from "../Field";
import { Icon } from "../Icon";

interface Props {
  photos: PhotoEntry[];
  infos: (PhotoInfo | null)[];
  filters: Filters;
  onChange: (filters: Filters) => void;
  /** How the stars filter compares; it stays as chosen when the filter clears. */
  starsCompare: StarsCompare;
  onStarsCompare: (compare: StarsCompare) => void;
  /** Photos that pass the filters. */
  shown: number;
  /** Photos whose details are read, while some aren't yet. */
  reading: { done: number; total: number } | null;
  /** Unfolded, or folded away to its header and count (plan step 2.39). */
  open: boolean;
  onToggle: () => void;
  /** A tag renamed, or taken off, on every photo of the folder that has it (record 0042). */
  onRenameTag: (from: string, to: string) => void;
  onRemoveTag: (tag: string) => void;
  /** A tag's right click: the app's own menu, which offers Rename, then `rename`, and Remove From
   * All Photos, then `remove`. Without it, a tag has no menu. */
  onTagMenu?: TagMenu;
}

/** The app's menu for a tag, such as PhotoMatch's native one. */
export type TagMenu = (tag: string, rename: () => void, remove: () => void) => void | Promise<void>;

/** The mark that stands for each pick and label value. */
const PICKS = Object.fromEntries(Object.entries(PICK_NAMES).map(([pick, name]) => [name, pick as Pick]));
const LABELS = Object.fromEntries(Object.entries(LABEL_NAMES).map(([label, name]) => [name, label as Label]));
const pickMark = (value: string) => <PickMark pick={PICKS[value]} />;
const labelMark = (value: string) => <LabelDot label={LABELS[value]} />;

const PLACE_FACETS = [FACETS.country, FACETS.region, FACETS.town];

const photosCount = (n: number) => `${n.toLocaleString()} photo${n === 1 ? "" : "s"}`;

export function FilterPanel({ photos, infos, filters, onChange, starsCompare, onStarsCompare, shown, reading, open, onToggle, onRenameTag, onRemoveTag, onTagMenu }: Props) {
  const set = (change: Partial<Filters>) => onChange({ ...filters, ...change });
  const days = useMemo(() => takenDays(infos), [infos]);
  /** The folder opened brings its subfolders' photos too; the Folder filter picks among them,
   * so it shows only when there are two folders or more (plan step 2.19). */
  const severalFolders = useMemo(() => new Set(photos.map((photo) => photo.folder)).size > 1, [photos]);
  /** Country, Region and Town show once a photo has a place, or while one of them is ticked: in a
   * folder without positions each would list only "No place", with every photo (record 0109). */
  const anyPlace = useMemo(() => infos.some((info) => info?.place), [infos]);
  const placed = anyPlace || PLACE_FACETS.some((facet) => filters.ticked[facet.key]?.length);

  const checklist = (facet: Facet) => (
    <Checklist
      facet={facet}
      photos={photos}
      infos={infos}
      filters={filters}
      onChange={(ticked) => set({ ticked: { ...filters.ticked, [facet.key]: ticked } })}
    />
  );
  const toggles = (facet: Facet, mark: (value: string) => ReactNode) => (
    <Toggles
      facet={facet}
      mark={mark}
      photos={photos}
      infos={infos}
      filters={filters}
      onChange={(ticked) => set({ ticked: { ...filters.ticked, [facet.key]: ticked } })}
    />
  );
  const range = (def: RangeDef) => (
    <RangeFields
      def={def}
      infos={infos}
      range={filters.ranges[def.key] ?? { from: null, to: null }}
      onChange={(r) => set({ ranges: { ...filters.ranges, [def.key]: r } })}
    />
  );

  return (
    <PanelSection
      name="Filters"
      className="filters"
      open={open}
      onToggle={onToggle}
      extra={
        <Button variant="quiet" data-check="clear-all" isDisabled={!isFiltering(filters)} onPress={() => onChange(NO_FILTERS)}>
          Clear all
        </Button>
      }
      summary={
        <>
          <p className="filter-count">
            {shown.toLocaleString()} of {photos.filter((photo) => !photo.gone).length.toLocaleString()} photos
          </p>
          {open && reading && reading.done < reading.total && (
            <p className="muted small">
              Reading details: {reading.done.toLocaleString()} of {reading.total.toLocaleString()}. The filters cover the photos read so
              far.
            </p>
          )}
        </>
      }
    >
      {/* The Map's Only Photos in View, while it's on (plan step 2.95, record 0083). */}
      {filters.area && (
        <Section title="Map" facet="map-area" onClear={() => set({ area: null })}>
          <p className="muted small" data-check="map-area-filter">
            Only the photos in the map's view
          </p>
        </Section>
      )}
      {toggles(FACETS.pick, pickMark)}
      <StarsField
        photos={photos}
        infos={infos}
        filters={filters}
        onChange={(stars) => set({ stars })}
        compare={starsCompare}
        onCompare={(compare) => {
          onStarsCompare(compare);
          if (typeof filters.stars === "object") set({ stars: { ...filters.stars, compare } });
        }}
      />
      {toggles(FACETS.label, labelMark)}
      <TagsChecklist photos={photos} infos={infos} filters={filters} onChange={(ticked) => set({ ticked: { ...filters.ticked, tags: ticked } })} onRename={onRenameTag} onRemove={onRemoveTag} onMenu={onTagMenu} />
      <Section title="Taken">
        <div className="field">
          <span>From</span>
          <ComboField
            name="Taken from"
            value={filters.takenFrom || null}
            options={days}
            format={(day) => day}
            parse={parseTaken}
            onChange={(day) => set({ takenFrom: day ?? "" })}
            hint={days[0]}
          />
        </div>
        <div className="field">
          <span>To</span>
          <ComboField
            name="Taken to"
            value={filters.takenTo || null}
            options={days}
            format={(day) => day}
            parse={parseTaken}
            onChange={(day) => set({ takenTo: day ?? "" })}
            hint={days[days.length - 1]}
          />
        </div>
      </Section>
      {placed && PLACE_FACETS.map((facet) => <Fragment key={facet.key}>{checklist(facet)}</Fragment>)}
      {range(RANGES.iso)}
      {range(RANGES.aperture)}
      {range(RANGES.shutter)}
      {range(RANGES.focal)}
      <Section title="Orientation" onClear={filters.orientation === "all" ? undefined : () => set({ orientation: "all" })}>
        <Segmented<OrientationFilter>
          name="orientation"
          label="Orientation"
          options={[
            ["all", "All"],
            ["landscape", "Landscape"],
            ["portrait", "Portrait"],
          ]}
          value={filters.orientation}
          onChange={(orientation) => set({ orientation })}
        />
      </Section>
      {checklist(FACETS.make)}
      {checklist(FACETS.model)}
      {checklist(FACETS.lens)}
      {checklist(FACETS.type)}
      {severalFolders && checklist(FACETS.folder)}
    </PanelSection>
  );
}

/** A filter's section. `onClear`, when given, puts a circled × in its header. */
function Section({ title, children, facet, onClear, note }: { title: string; children: ReactNode; facet?: string; onClear?: () => void; note?: ReactNode }) {
  return (
    <section className="filter" data-facet={facet}>
      <h3>
        <span className="filter-name">{title}</span>
        {note}
        {onClear && <ClearButton name={title} onClear={onClear} />}
      </h3>
      {children}
    </section>
  );
}

/** Buttons side by side, one of them on, the design system's segmented choice (plan step 2.88). An
 * option's third part, when given, names it, and says it on hover. */
function Segmented<T extends string>(props: { name: string; label: string; options: [T, string, string?][]; value: T; onChange: (value: T) => void; className?: string }) {
  return (
    <SegmentedChoice
      aria-label={props.label}
      className={props.className}
      options={props.options.map(([value, label, title]) => ({ id: value, name: label, label: title, title, data: { "data-check": `${props.name}-${value}` } }))}
      value={props.value}
      onChange={(value) => props.onChange(value as T)}
    />
  );
}

/**
 * A checklist drawn as its marks: buttons side by side, each with its count, lit while on.
 * Several can be on at once; while some are, the others dim. Each says what it is on hover.
 */
function Toggles(props: {
  facet: Facet;
  mark: (value: string) => ReactNode;
  photos: PhotoEntry[];
  infos: (PhotoInfo | null)[];
  filters: Filters;
  onChange: (ticked: string[]) => void;
}) {
  const { facet, mark, photos, infos, filters, onChange } = props;
  const values = useMemo(() => facetValues(photos, infos, filters, facet), [photos, infos, filters, facet]);
  const ticked = filters.ticked[facet.key] ?? [];
  return (
    <Section title={facet.label} facet={facet.key} onClear={ticked.length ? () => onChange([]) : undefined}>
      <ul className={`toggles ${facet.key}${ticked.length ? " filtering" : ""}`}>
        {values.map(({ value, count }) => {
          const on = ticked.includes(value);
          return (
            <li key={value}>
              <ToggleButton
                data-check={`${facet.key}-${value}`}
                isSelected={on}
                title={`${value}: ${photosCount(count)}`}
                onChange={() => onChange(on ? ticked.filter((v) => v !== value) : [...ticked, value])}
              >
                <span className="toggle-mark" aria-hidden>
                  {mark(value)}
                </span>
                <span className="value">{value}</span>
                <span className="count">{count.toLocaleString()}</span>
              </ToggleButton>
            </li>
          );
        })}
      </ul>
    </Section>
  );
}

const COMPARES: [StarsCompare, string, string][] = [
  ["atMost", "≤", "Or less"],
  ["exactly", "=", "Exactly"],
  ["atLeast", "≥", "Or more"],
];

/**
 * Five stars to click, and Lightroom's switch: or less, exactly or or more (plan steps 2.17 and
 * 2.18). The stars lit are the counts that pass: up to the one clicked, only it, or from it.
 * Clicking it again goes back to Any. Pointing at a star says what clicking it would show.
 */
function StarsField(props: {
  photos: PhotoEntry[];
  infos: (PhotoInfo | null)[];
  filters: Filters;
  onChange: (stars: StarsFilter) => void;
  compare: StarsCompare;
  onCompare: (compare: StarsCompare) => void;
}) {
  const { photos, infos, filters, onChange, compare } = props;
  const chosen = filters.stars;
  const [pointed, setPointed] = useState<StarsFilter | null>(null);
  const said = pointed ?? chosen;
  const count = useMemo(
    () => (said === "any" ? 0 : photos.reduce((n, photo, i) => n + Number(matches(photo, infos[i], { ...filters, stars: said })), 0)),
    [photos, infos, filters, said],
  );
  const choose = (stars: StarsFilter, on: boolean) => {
    setPointed(null);
    onChange(on ? "any" : stars);
  };

  return (
    <Section
      title="Stars"
      onClear={chosen === "any" ? undefined : () => onChange("any")}
      note={<span className="stars-says">{said === "any" ? "Any" : `${describeStars(said)} · ${photosCount(count)}`}</span>}
    >
      <div className="stars-line">
      <Segmented<StarsCompare> name="stars-compare" label="Which stars" className="stars-compare" options={COMPARES} value={compare} onChange={props.onCompare} />
      <div className={`star-row${pointed ? " pointing" : ""}`} onMouseLeave={() => setPointed(null)}>
        {[1, 2, 3, 4, 5].map((n) => {
          const on = typeof chosen === "object" && chosen.count === n;
          return (
            <button
              key={n}
              className={`star${said !== "any" && passesStars(n, said) ? " lit" : ""}`}
              data-check={`stars-${n}`}
              aria-pressed={on}
              aria-label={`${n} star${n === 1 ? "" : "s"}`}
              onMouseEnter={() => setPointed({ count: n, compare })}
              onClick={() => choose({ count: n, compare }, on)}
            >
              <Icon name="star" size="calc(16px * var(--pu-text-scale, 1))" />
            </button>
          );
        })}
      </div>
      </div>
    </Section>
  );
}

/** The Tags checklist (record 0042): the folder's tags with their counts, then "No tags". A
 * tag's right click renames it, in place, or takes it off every photo of the folder; its levels
 * below go with it. */
function TagsChecklist(props: {
  photos: PhotoEntry[];
  infos: (PhotoInfo | null)[];
  filters: Filters;
  onChange: (ticked: string[]) => void;
  onRename: (from: string, to: string) => void;
  onRemove: (tag: string) => void;
  onMenu?: TagMenu;
}) {
  const { photos, infos, filters, onChange, onRename, onRemove, onMenu } = props;
  const facet = FACETS.tags;
  const values = useMemo(() => facetValues(photos, infos, filters, facet), [photos, infos, filters, facet]);
  const ticked = filters.ticked.tags ?? [];
  const [renaming, setRenaming] = useState<string | null>(null);
  const commit = (from: string, to: string) => {
    setRenaming(null);
    if (to.trim() && to.trim() !== from) onRename(from, to);
  };
  return (
    <Section title={facet.label} facet={facet.key} onClear={ticked.length ? () => onChange([]) : undefined}>
      <ul className="checklist tags-list">
        {values.map(({ value, count }) => (
          <li
            key={value}
            data-tag={value}
            onContextMenu={(e) => {
              if (!onMenu) return;
              e.preventDefault();
              if (value !== NO_TAGS) void onMenu(value, () => setRenaming(value), () => onRemove(value));
            }}
          >
            {renaming === value ? (
              <Field
                className="tag-rename"
                data-check="tag-rename"
                aria-label={`Rename ${value}`}
                defaultValue={value}
                autoFocus
                onFocus={(e) => e.target.select()}
                onKeyDown={(e) => {
                  if (e.key === "Enter") commit(value, e.currentTarget.value);
                  if (e.key === "Escape") setRenaming(null);
                  e.stopPropagation();
                }}
                onBlur={() => setRenaming(null)}
              />
            ) : (
              <Checkbox
                data-check={`tags-${value}`}
                isSelected={ticked.includes(value)}
                onChange={(on) => onChange(on ? [...ticked, value] : ticked.filter((v) => v !== value))}
              >
                <span className={`value${value === NO_TAGS ? " muted" : ""}`} title={value}>
                  {value}
                </span>
                <span className="count">{count.toLocaleString()}</span>
              </Checkbox>
            )}
          </li>
        ))}
      </ul>
    </Section>
  );
}

function Checklist(props: {
  facet: Facet;
  photos: PhotoEntry[];
  infos: (PhotoInfo | null)[];
  filters: Filters;
  onChange: (ticked: string[]) => void;
}) {
  const { facet, photos, infos, filters, onChange } = props;
  const values = useMemo(() => facetValues(photos, infos, filters, facet), [photos, infos, filters, facet]);
  const ticked = filters.ticked[facet.key] ?? [];
  return (
    <Section title={facet.label} facet={facet.key} onClear={ticked.length ? () => onChange([]) : undefined}>
      {values.length === 0 ? (
        <p className="muted small">None</p>
      ) : (
        <ul className="checklist">
          {values.map(({ value, count }) => (
            <li key={value}>
              <Checkbox
                data-check={`${facet.key}-${value}`}
                isSelected={ticked.includes(value)}
                onChange={(on) => onChange(on ? [...ticked, value] : ticked.filter((v) => v !== value))}
              >
                <span className="value" title={value}>
                  {value}
                </span>
                <span className="count">{count.toLocaleString()}</span>
              </Checkbox>
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

function RangeFields(props: {
  def: RangeDef;
  infos: (PhotoInfo | null)[];
  range: { from: number | null; to: number | null };
  onChange: (range: { from: number | null; to: number | null }) => void;
}) {
  const { def, infos, range, onChange } = props;
  const options = useMemo(() => rangeOptions(infos, def), [infos, def]);
  /** The folder's lowest and highest values, in grey while a bound is empty (plan step 2.47). */
  const bounds = { from: options[0], to: options[options.length - 1] };
  const field = (bound: "from" | "to") => (
    <ComboField
      name={`${def.label} ${bound}`}
      value={range[bound]}
      options={options}
      format={def.format}
      parse={def.parse}
      onChange={(value) => onChange({ ...range, [bound]: value })}
      hint={bounds[bound] === undefined ? undefined : def.format(bounds[bound])}
    />
  );
  return (
    <Section title={def.label}>
      <div className="range">
        {field("from")}
        <span className="muted">to</span>
        {field("to")}
      </div>
    </Section>
  );
}
