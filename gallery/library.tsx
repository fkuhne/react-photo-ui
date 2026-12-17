// The site's page for the library's panels (plan step 5.2, record 0014): Folders, with Sort, Tags
// and Filters under it, as PhotoMatch's library panel holds them, working on a dozen made-up photos,
// in each theme; and a photo's marks.
import { useMemo, useState } from "react";
import {
  DEFAULT_GROUPING,
  DEFAULT_SORT,
  FilterPanel,
  FolderPath,
  FoldersPanel,
  KeysPanel,
  LabelDot,
  matches,
  NO_FILTERS,
  PickMark,
  RatingMarks,
  RenamePanel,
  SortSection,
  Splitter,
  TagsSection,
  WelcomePanel,
  type FolderNode,
  type KeySection,
  type Grouping,
  type Label,
  type PhotoEntry,
  type PhotoInfo,
  type Pick,
  type RenameCheck,
  type Sort,
  type StarsCompare,
} from "../src";
import { Button } from "../src";
import { Code, InThemes, Page } from "./pages";

const folder = (path: string, hasSubfolders = false, missing = false): FolderNode => ({ path, name: path.split("/").pop()!, hasSubfolders, missing, package: false });
const ROOTS = [folder("/Pictures/2026", true), folder("/Volumes/Card/DCIM", true, true)];
const SUBFOLDERS: Record<string, FolderNode[]> = {
  "/Pictures/2026": [folder("/Pictures/2026/Lisbon", true), folder("/Pictures/2026/Porto")],
  "/Pictures/2026/Lisbon": [folder("/Pictures/2026/Lisbon/Alfama")],
};
const loadSubfolders = async (path: string) => SUBFOLDERS[path] ?? [];
/** From the folder added down to `path`, each folder on the way. */
const chainTo = (path: string) => path.slice(ROOTS[0].path.length).split("/").filter(Boolean).reduce((chain, name) => [...chain, `${chain[chain.length - 1]}/${name}`], [ROOTS[0].path]);

/** A dozen photos, made up: their ratings, tags and details. */
const PHOTOS: { entry: PhotoEntry; info: PhotoInfo }[] = [
  ["picked", 5, "red", ["Travel > Portugal", "Tram"], "FE 35mm F1.8", 100, "10:02"],
  ["picked", 4, "none", ["Travel > Portugal"], "FE 35mm F1.8", 100, "10:05"],
  ["unpicked", 3, "green", ["Travel > Portugal", "Food"], "FE 85mm F1.8", 400, "12:40"],
  ["rejected", 1, "none", [], "FE 85mm F1.8", 6400, "21:15"],
  ["unpicked", 0, "none", [], "FE 35mm F1.8", 200, "15:30"],
  ["picked", 5, "yellow", ["Family"], "FE 24-70mm F2.8 GM II", 800, "18:00"],
  ["unpicked", 2, "blue", ["Family"], "FE 24-70mm F2.8 GM II", 1600, "19:10"],
  ["unpicked", 0, "none", ["Tram"], "FE 35mm F1.8", 100, "10:07"],
  ["picked", 3, "red", ["Travel > Portugal", "Tram"], "FE 85mm F1.8", 250, "11:20"],
  ["rejected", 0, "none", [], "FE 35mm F1.8", 3200, "22:00"],
  ["unpicked", 4, "green", ["Food"], "FE 85mm F1.8", 500, "13:05"],
  ["unpicked", 1, "none", [], "FE 24-70mm F2.8 GM II", 100, "16:45"],
].map(([pick, stars, label, tags, lens, iso, time], i) => ({
  entry: { name: `DSC0${1201 + i}.ARW`, folder: "", rating: { pick: pick as Pick, stars: stars as number, label: label as Label }, companion: null, tags: tags as string[] },
  info: {
    make: "Sony", model: i % 3 ? "ILCE-7M4" : "ILCE-1", lens: lens as string, capturedAt: `2026-0${5 + (i % 2)}-1${i % 4} ${time}:00`, capturedMs: null,
    iso: iso as number, shutterSeconds: 1 / (125 * (1 + (i % 4))), aperture: [1.8, 2.8, 4, 5.6][i % 4], focalLengthMm: lens === "FE 85mm F1.8" ? 85 : 35, width: 7008, height: 4672,
  },
}));

function LibraryExample() {
  const [open, setOpen] = useState(["/Pictures/2026", "/Pictures/2026/Lisbon"]);
  const [sort, setSort] = useState<Sort>(DEFAULT_SORT);
  const [grouping, setGrouping] = useState<Grouping>(DEFAULT_GROUPING);
  const [filters, setFilters] = useState(NO_FILTERS);
  const [starsCompare, setStarsCompare] = useState<StarsCompare>("atLeast");
  const [photos, setPhotos] = useState(PHOTOS.map((p) => p.entry));
  const [folds, setFolds] = useState({ sort: true, tags: false, filters: true });
  const infos = PHOTOS.map((p) => p.info);
  const shown = useMemo(() => photos.filter((p, i) => matches(p, infos[i], filters)).length, [photos, infos, filters]);
  const folderTags = useMemo(() => [...new Set(photos.flatMap((p) => p.tags))].sort(), [photos]);
  const retag = (change: (tags: string[]) => string[], only?: (p: PhotoEntry) => boolean) =>
    setPhotos((all) => all.map((p) => (!only || only(p) ? { ...p, tags: [...new Set(change(p.tags))] } : p)));
  const fold = (key: keyof typeof folds) => () => setFolds((f) => ({ ...f, [key]: !f[key] }));
  /** The first two photos stand for those selected, for the Tags section. */
  const selected = (p: PhotoEntry) => p.name === photos[0].name || p.name === photos[1].name;

  return (
    <div className="pu-library library-sample">
      <FoldersPanel
        id="library-sample"
        side="left"
        roots={ROOTS}
        chain={open}
        counts={{ "/Pictures/2026/Lisbon": 12, "/Pictures/2026/Lisbon/Alfama": 30, "/Pictures/2026/Porto": 48 }}
        onOpen={(path) => path.startsWith(ROOTS[0].path) && setOpen(chainTo(path))}
        onAdd={() => {}}
        onMenu={() => {}}
        loadSubfolders={loadSubfolders}
        openKey="⌘O"
        sections={
          <>
            <SortSection
              sort={sort}
              onSort={(key) => setSort((s) => ({ ...s, key }))}
              onWay={(way) => setSort((s) => ({ ...s, ways: { ...s.ways, [s.key]: way } }))}
              grouping={grouping}
              onGroup={(key) => setGrouping((g) => ({ ...g, key }))}
              onGroupWay={(way) => setGrouping((g) => ({ ...g, ways: { ...g.ways, [g.key]: way } }))}
              severalFolders={false}
              open={folds.sort}
              onToggle={fold("sort")}
            />
            <TagsSection
              photos={photos.filter(selected)}
              folderTags={folderTags}
              onAdd={(tags) => retag((t) => [...t, ...tags], selected)}
              onRemove={(tag) => retag((t) => t.filter((x) => x !== tag), selected)}
              open={folds.tags}
              onToggle={fold("tags")}
            />
            <FilterPanel
              photos={photos}
              infos={infos}
              filters={filters}
              onChange={setFilters}
              starsCompare={starsCompare}
              onStarsCompare={setStarsCompare}
              shown={shown}
              reading={null}
              open={folds.filters}
              onToggle={fold("filters")}
              onRenameTag={(from, to) => retag((t) => t.map((x) => (x === from ? to : x)))}
              onRemoveTag={(tag) => retag((t) => t.filter((x) => x !== tag))}
            />
          </>
        }
      />
    </div>
  );
}

function MarksExample() {
  return (
    <div className="pu-library" style={{ display: "grid", gap: "var(--pu-space-8)" }}>
      <RatingMarks rating={{ pick: "picked", stars: 4, label: "red" }} />
      <RatingMarks rating={{ pick: "rejected", stars: 0, label: "none" }} />
      <span style={{ display: "flex", gap: "var(--pu-space-8)", alignItems: "center" }}>
        {(["red", "yellow", "green", "blue"] as Label[]).map((label) => (
          <LabelDot key={label} label={label} />
        ))}
        <PickMark pick="unpicked" />
      </span>
    </div>
  );
}

/** File → Rename… on three made-up photos: "Paris_002" is a file's already, as the app would say. */
const KEY_SECTIONS: KeySection[] = [
  {
    id: "rating",
    name: "Rating",
    keys: [
      { keys: "P", what: "Pick" },
      { keys: "X", what: "Reject" },
      { keys: "1 – 5", what: "Stars" },
      { keys: "Caps Lock", what: "Auto advance while it's on", note: "The next photo after a pick, a reject, stars or a label" },
    ],
  },
  {
    id: "window",
    name: "Window",
    intro: "Each app gives its own keys; the panel lays them out.",
    keys: [
      { keys: "\\", what: "Show or hide the Tools panel" },
      { keys: "?", what: "These keys" },
    ],
  },
];

function HelpExample() {
  const [shown, setShown] = useState<"keys" | "welcome" | null>(null);
  return (
    <div style={{ display: "flex", gap: "var(--pu-space-12)" }}>
      <Button onPress={() => setShown("keys")}>Keyboard shortcuts…</Button>
      <Button onPress={() => setShown("welcome")}>Welcome…</Button>
      {shown === "keys" && <KeysPanel sections={KEY_SECTIONS} onClose={() => setShown(null)} />}
      {shown === "welcome" && (
        <WelcomePanel title="Welcome to the app" foot="Open this again from Help → Getting Started." onClose={() => setShown(null)}>
          <section>
            <h3>Open a folder</h3>
            <p>Choose File → Open Folder…, and every photo in it and its subfolders shows.</p>
          </section>
          <section>
            <h3>Rate with the keys</h3>
            <p>
              <kbd>P</kbd> picks, <kbd>X</kbd> rejects, <kbd>1</kbd> to <kbd>5</kbd> give stars. Press <kbd>?</kbd> for every key.
            </p>
          </section>
        </WelcomePanel>
      )}
    </div>
  );
}

function RenameExample() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState("");
  const photos = [
    { index: 0, name: "DSC00412.ARW", capturedAt: "2026-11-24 14:03:07" },
    { index: 1, name: "DSC00413.ARW", capturedAt: "2026-11-24 14:05:51" },
    { index: 2, name: "IMG_0081.jpg", capturedAt: null },
  ];
  const check = async (names: { index: number; stem: string }[]): Promise<RenameCheck[]> =>
    names.map((n) => ({ index: n.index, fault: null, taken: n.stem.toLowerCase() === "paris_002", shared: false, unchanged: false }));
  return (
    <div style={{ display: "flex", gap: "var(--pu-space-12)", alignItems: "center" }}>
      <Button onPress={() => setOpen(true)}>Rename 3 photos…</Button>
      <span>{done}</span>
      {open && (
        <RenamePanel
          check={check}
          photos={photos}
          renamer={{ pattern: "Paris_{Sequence}", date: "dashed", digits: 3 }}
          onRename={(names, keepBoth) => {
            setDone(`${names.map((n) => n.stem).join(", ")}${keepBoth ? ", keeping both" : ""}`);
            setOpen(false);
          }}
          onClose={() => setOpen(false)}
        />
      )}
    </div>
  );
}

function FrameExample() {
  const [width, setWidth] = useState(220);
  const least = 160;
  const most = 320;
  return (
    <div style={{ position: "relative", display: "grid", gridTemplateColumns: `${width}px minmax(0, 1fr)`, gridTemplateRows: "120px auto", border: "1px solid var(--pu-color-line)" }}>
      <aside id="frame-panel" style={{ background: "var(--pu-color-panel)", borderRight: "1px solid var(--pu-color-line)", padding: "var(--pu-space-8)" }}>
        Panel, {width} points
      </aside>
      <div />
      <Splitter
        name="Library panel"
        side="left"
        at={width}
        least={least}
        most={most}
        controls="frame-panel"
        check="frame-edge"
        onResize={(w) => setWidth(Math.round(Math.min(most, Math.max(least, w))))}
        onReset={() => setWidth(220)}
        onHide={() => setWidth(least)}
      />
      <footer style={{ gridColumn: "1 / -1", display: "flex", gap: "var(--pu-space-6)", padding: "var(--pu-space-4) var(--pu-space-12)", background: "var(--pu-color-panel)", borderTop: "1px solid var(--pu-color-line)", fontSize: "var(--pu-font-size-caption)", color: "var(--pu-color-text-quiet)", minWidth: 0 }}>
        <span>Folder</span>
        <FolderPath path="/Users/photographer/Pictures/2026/Portugal/Lisbon/Day 2 – Alfama" />
      </footer>
    </div>
  );
}

function StripExample() {
  const [height, setHeight] = useState(64);
  const least = 48;
  const most = 120;
  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", height: 220, border: "1px solid var(--pu-color-line)" }}>
      <div style={{ flex: "1 1 0", display: "grid", placeItems: "center", color: "var(--pu-color-text-quiet)" }}>The photo</div>
      <div id="frame-strip" style={{ flex: "none", height, display: "flex", gap: "var(--pu-space-6)", padding: "var(--pu-space-6)", background: "var(--pu-color-panel)", borderTop: "1px solid var(--pu-color-line)", boxSizing: "border-box" }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ aspectRatio: "3 / 2", height: "100%", background: "var(--pu-color-selected)", borderRadius: 2 }} />
        ))}
      </div>
      <Splitter
        name="Filmstrip"
        side="bottom"
        at={height}
        least={least}
        most={most}
        controls="frame-strip"
        check="strip-edge"
        onResize={(h) => setHeight(Math.round(Math.min(most, Math.max(least, h))))}
        onReset={() => setHeight(64)}
        onHide={() => setHeight(least)}
      />
    </div>
  );
}

export function LibraryPanels() {
  return (
    <Page
      title="Library panels"
      lead="The panels PhotoMatch and PhotoDev both show beside their grid: the photographer's folders, then Sort and Group, Tags and Filters, each folding from its header. Each filter counts the photos that pass the others, and clears back to Any with its circled ×. They take the app's photos through the library's own types, and give back what changed; the app keeps its photos, reads its folders and saves its tags."
    >
      <h2>Folders, Sort, Tags and Filters</h2>
      <p>On a dozen made-up photos. Tags acts on the first two, as though they were selected.</p>
      <InThemes>
        <LibraryExample />
      </InThemes>
      <h2>A photo's marks</h2>
      <InThemes>
        <MarksExample />
      </InThemes>
      <h2>File → Rename…</h2>
      <p>One photo by a name typed, or many by a pattern of text and parts, each photo's name before and after as the app checks them, before anything moves. Here the second name is a file's already.</p>
      <RenameExample />
      <h2>Help: the keys and the welcome</h2>
      <p>Help → Keyboard Shortcuts, each app's keys in sections down the left, ↑ and ↓ between them; and the welcome's frame, around each app's own words.</p>
      <HelpExample />
      <h2>The window's frame</h2>
      <p>A side panel's edge, dragged to resize it, a double click for its usual width, ← and → from the keyboard; and the open folder at the window's foot, as much of its path's end as fits.</p>
      <InThemes>
        <FrameExample />
      </InThemes>
      <p>A panel at the photos' foot, as PhotoDev's strip of photos: the line across its top, dragged up and down, ↑ and ↓ from the keyboard.</p>
      <InThemes>
        <StripExample />
      </InThemes>
      <h2>Using them</h2>
      <p>
        Load <code>photo-ui/library.css</code> after the tokens and the controls, and put the class <code>pu-library</code> on the view that holds the
        panels: its rules reach nothing outside it.
      </p>
      <Code>{`
import "photo-ui/tokens.css";
import "photo-ui/controls.css";
import "photo-ui/library.css";
import { FilterPanel, FoldersPanel, matches, NO_FILTERS } from "photo-ui";

<div className="pu-library">
  <FoldersPanel roots={roots} chain={chain} counts={counts} onOpen={openFolder}
    loadSubfolders={(path) => invoke("subfolders", { path })} openKey="⌘O" … />
</div>`}</Code>
      <h2>Keys</h2>
      <p>
        The folders: the arrows move between them without opening any, ← and → close and open one, Enter opens it, as W3C's tree pattern has it; a click
        leaves the keys with the photos. A filter's field: the arrows move in its list, Enter takes a value or what's typed, Esc puts it back. Tags: Enter adds
        what's typed, commas between tags.
      </p>
    </Page>
  );
}
