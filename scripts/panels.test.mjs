// The library's panels (plan step 5.2, record 0014), as built into dist/: rendered to HTML on a few
// made-up photos, without a browser, to check that each renders with what an app gives it, and
// counts what it should. Their clicks and keys are PhotoMatch's, checked by its self-check, and by
// PhotoDev's once it takes them (plan step 5.3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("./extensionless.mjs", import.meta.url);
const { createElement: h } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const ui = await import("../dist/index.js");
const { DEFAULT_GROUPING, DEFAULT_SORT, NO_FILTERS, FilterPanel, FoldersPanel, PanelButton, RatingMarks, SortSection, TagsSection } = ui;

const photo = (name, pick, stars, label, tags = []) => ({ name, folder: "", rating: { pick, stars, label }, companion: null, tags });
const photos = [photo("a.ARW", "picked", 4, "red", ["Travel > Japan"]), photo("b.ARW", "rejected", 1, "none"), photo("c.ARW", "unpicked", 5, "green", ["Travel > Japan", "Family"])];
const infos = photos.map(() => null);
const nothing = () => {};

test("the filters say how many photos pass, and count each tag", () => {
  const html = renderToStaticMarkup(
    h("div", { className: "pu-library" },
      h(FilterPanel, { photos, infos, filters: NO_FILTERS, onChange: nothing, starsCompare: "atLeast", onStarsCompare: nothing, shown: 2, reading: null, open: true, onToggle: nothing, onRenameTag: nothing, onRemoveTag: nothing }),
    ),
  );
  assert.match(html, /2 of 3 photos/);
  assert.match(html, /data-tag="Travel &gt; Japan"/);
  assert.match(html, /data-check="stars-5"/);
  // Folded, only the header and the count show.
  const folded = renderToStaticMarkup(h(FilterPanel, { photos, infos, filters: NO_FILTERS, onChange: nothing, starsCompare: "atLeast", onStarsCompare: nothing, shown: 3, reading: null, open: false, onToggle: nothing, onRenameTag: nothing, onRemoveTag: nothing }));
  assert.match(folded, /3 of 3 photos/);
  assert.doesNotMatch(folded, /data-check="stars-5"/);
});

test("Sort, Tags and a photo's marks render", () => {
  const sort = renderToStaticMarkup(h(SortSection, { sort: DEFAULT_SORT, onSort: nothing, onWay: nothing, grouping: DEFAULT_GROUPING, onGroup: nothing, onGroupWay: nothing, severalFolders: false, open: true, onToggle: nothing }));
  assert.match(sort, /data-check="sort-by"/);
  const tags = renderToStaticMarkup(h(TagsSection, { photos: photos.slice(0, 2), folderTags: ["Family", "Travel > Japan"], onAdd: nothing, onRemove: nothing, open: true, onToggle: nothing }));
  assert.match(tags, /1 of 2/);
  assert.match(tags, /Add tags to 2 photos/);
  const marks = renderToStaticMarkup(h(RatingMarks, { rating: photos[0].rating }));
  assert.match(marks, /aria-label="4 stars"/);
  assert.match(marks, /data-label="red"/);
});

test("the folders' tree shows the folders added, and reads subfolders through the app", async () => {
  const asked = [];
  const loadSubfolders = async (path) => (asked.push(path), []);
  const roots = [{ path: "/shots", name: "shots", hasSubfolders: false, missing: false, package: false }, { path: "/gone", name: "gone", hasSubfolders: true, missing: true, package: false }];
  const html = renderToStaticMarkup(h(FoldersPanel, { id: "folders", side: "left", roots, chain: ["/shots"], counts: { "/shots": 3 }, onOpen: nothing, onAdd: nothing, onMenu: nothing, loadSubfolders, openKey: "⌘O" }));
  assert.match(html, /role="tree"/);
  // The + button's title, with `openKey`, is set once it's on the page, which HTML alone doesn't show.
  assert.match(html, /aria-label="Open Folder…"/);
  assert.match(html, /aria-selected="true"[^>]*data-path="\/shots"/);
  assert.match(html, /Not found/);
  // Rendering to HTML runs no effects, so nothing is read yet.
  assert.deepEqual(asked, []);
  const empty = renderToStaticMarkup(h(FoldersPanel, { id: "folders", side: "right", roots: [], chain: [], counts: {}, onOpen: nothing, onAdd: nothing, onMenu: nothing, loadSubfolders }));
  assert.match(empty, /folders-empty/);
});

test("a panel's button is pressed while its panel shows, its part drawn on its side", () => {
  const strip = renderToStaticMarkup(h(PanelButton, { name: "Filmstrip", side: "bottom", shown: true, keyName: "F6", onToggle: nothing, check: "strip-button" }));
  assert.match(strip, /aria-pressed="true"/);
  assert.match(strip, /data-check="strip-button"/);
  assert.match(strip, /pu-panel-button--bottom/);
  assert.match(strip, /<rect class="pu-panel-button-part" x="1.5" y="8.5" width="15" height="4"/);
  const left = renderToStaticMarkup(h(PanelButton, { name: "Library Panel", side: "left", shown: false, onToggle: nothing }));
  assert.match(left, /aria-pressed="false"/);
  assert.match(left, /<line x1="7" y1="1" x2="7" y2="13"/);
});

test("rename's names: a pattern's parts in any case, the date from the capture time or the file's, the sequence padded", () => {
  const { namesFor, parse, whenOf, extensionOf, stemOf } = ui;
  assert.equal(parse("{date}_{Lens}_{Sequence}").unknown, "{Lens}");
  assert.equal(parse("Shoot_{Sequence").unknown, null, "a brace left open is text");
  const shot = whenOf("2026-11-24 14:03:07", null);
  assert.deepEqual(shot, { year: "2026", month: "11", day: "24", time: "140307", fromFile: false });
  const file = whenOf(null, new Date(2025, 0, 2, 3, 4, 5).getTime());
  assert.equal(file.fromFile, true);
  const renamer = { pattern: "", date: "compact", digits: 3 };
  const names = namesFor("{Date}_{Name}_{Sequence}", [{ name: "DSC1.ARW", when: shot }, { name: "DSC2.ARW", when: file }, { name: "IMG.jpg", when: null }], renamer, 9);
  assert.deepEqual(names, ["20261124_DSC1_009", "20250102_DSC2_010", "_IMG_011"]);
  assert.equal(stemOf("DSC1.ARW") + extensionOf("DSC1.ARW"), "DSC1.ARW");
});

test("the window's frame: the panels' widths as the window narrows, a panel's edge, and the folder's path", () => {
  const { layOut, withinLimits, PANEL_WIDTHS, GRID_LEAST, Splitter, FolderPath } = ui;
  const both = { folders: { shown: true, width: 270 }, tools: { shown: true, width: 270 } };
  assert.deepEqual(layOut(1400, 1, both, "folders"), { folders: 270, tools: 270 });
  // Too narrow for both at their least beside the photos: the one that gives way hides.
  assert.deepEqual(layOut(700, 1, both, "folders"), { folders: 0, tools: 270 });
  // Both fit at their least: each gives up its share.
  const shared = layOut(GRID_LEAST + 500, 1, both, "folders");
  assert.equal(shared.folders + shared.tools, 500);
  assert.equal(withinLimits("tools", 9999), PANEL_WIDTHS.tools.most);
  const edge = renderToStaticMarkup(h(Splitter, { name: "Library panel", side: "left", at: 270, least: 240, most: 480, controls: "folders-panel", check: "folders-edge", onResize: nothing, onReset: nothing, onHide: nothing }));
  assert.match(edge, /role="separator"/);
  assert.match(edge, /aria-valuenow="270"/);
  assert.match(edge, /left:266px/);
  // A panel at the bottom: the line across its top, its height from the foot (plan step 5.7).
  const strip = renderToStaticMarkup(h(Splitter, { name: "Filmstrip", side: "bottom", at: 80, least: 60, most: 260, controls: "strip", check: "strip-edge", onResize: nothing, onReset: nothing, onHide: nothing }));
  assert.match(strip, /aria-orientation="horizontal"/);
  assert.match(strip, /bottom:76px/);
  assert.match(strip, /usual height/);
  const path = renderToStaticMarkup(h(FolderPath, { path: "/Users/a/Pictures/Lisbon" }));
  assert.match(path, /title="\/Users\/a\/Pictures\/Lisbon"/);
});

test("bursts, as PhotoMatch finds them: one camera's frames within the gap, together and closed to their cover", () => {
  const { findBursts, gather, runsOf, closeRuns, coverOf, DEFAULT_BURST_GAP_MS } = ui;
  const entry = (name, pick = "unpicked", stars = 0) => ({ name, folder: "", rating: { pick, stars, label: "none" }, companion: null, tags: [] });
  const info = (at, ms, extra = {}) => ({ make: "Sony", model: "ILCE-7M3", lens: "", capturedAt: at, capturedMs: ms, iso: 100, shutterSeconds: 0.001, aperture: 2.8, focalLengthMm: 50, width: 6000, height: 4000, serial: "1", drive: "continuous", ...extra });
  const shots = [entry("a.ARW"), entry("b.ARW", "unpicked", 3), entry("c.ARW", "picked"), entry("d.ARW"), entry("e.ARW")];
  const infos = [
    info("2026-12-17 10:00:00", 100),
    info("2026-12-17 10:00:00", 400),
    info("2026-12-17 10:00:00", 900),
    // Five seconds on: a frame of its own.
    info("2026-12-17 10:00:05", 0),
    // A second body of the same model, at the same time: no burst with the first's.
    info("2026-12-17 10:00:00", 500, { serial: "2" }),
  ];
  const bursts = findBursts(shots, infos, DEFAULT_BURST_GAP_MS);
  assert.deepEqual(bursts.get(0), [0, 1, 2]);
  assert.equal(bursts.has(3), false);
  assert.equal(bursts.has(4), false);
  // Gathered where the first comes, the picked frame its cover, closed to it.
  const order = gather([3, 1, 4, 0, 2], bursts);
  assert.deepEqual(order, [3, 1, 0, 2, 4]);
  assert.equal(coverOf([0, 1, 2], shots), 2);
  const runs = runsOf([order], bursts, shots);
  assert.equal(runs.length, 1);
  assert.deepEqual(closeRuns(order, runs, new Set()), [3, 2, 4]);
  assert.deepEqual(closeRuns(order, runs, new Set([0])), order);
});
