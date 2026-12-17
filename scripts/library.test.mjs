// The library's model (plan step 5.1, record 0014), as built into dist/: the filters, the sorts and
// the groups that PhotoMatch's and PhotoDev's panels share, on a few made-up photos.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("./extensionless.mjs", import.meta.url);
const { DEFAULT_GROUPING, DEFAULT_SORT, NO_FILTERS, facetValues, FACETS, fileType, groupPhotos, matches, sortPhotos } = await import("../dist/library/index.js");

const photo = (name, pick, stars, label, tags = [], companion = null) => ({ name, folder: "", rating: { pick, stars, label }, companion, tags });
const info = (capturedAt, iso, lens = "FE 35mm F1.8") => ({ // capturedAt as "YYYY-MM-DD HH:MM:SS"
  make: "Sony", model: "ILCE-7M3", lens, capturedAt, capturedMs: null, iso, shutterSeconds: 1 / 200, aperture: 1.8, focalLengthMm: 35, width: 6000, height: 4000,
});
const photos = [
  photo("a.ARW", "picked", 4, "red", ["Travel > Japan"], "a.JPG"),
  photo("b.ARW", "rejected", 1, "none"),
  photo("c.ARW", "unpicked", 5, "green", ["Travel > Japan", "Family"]),
];
const infos = [info("2024-03-26 10:15:00", 100), info("2024-03-25 09:00:00", 6400, "FE 85mm F1.8"), null];

test("a photo passes the pick, stars and label it's filtered by, and one not yet read the details' filters", () => {
  // A facet ticks the names it shows, "Picked", not the rating's own words.
  const picked = { ...NO_FILTERS, ticked: { pick: ["Picked"] } };
  assert.deepEqual(photos.map((p, i) => matches(p, infos[i], picked)), [true, false, false]);
  const fourOrMore = { ...NO_FILTERS, stars: { count: 4, compare: "atLeast" } };
  assert.deepEqual(photos.map((p, i) => matches(p, infos[i], fourOrMore)), [true, false, true]);
  const lowIso = { ...NO_FILTERS, ranges: { iso: { from: 50, to: 800 } } };
  assert.equal(matches(photos[0], infos[0], lowIso), true);
  assert.equal(matches(photos[1], infos[1], lowIso), false);
});

test("the tags' facet counts each tag, and the file type names the JPEG beside a RAW file", () => {
  const tags = facetValues(photos, infos, NO_FILTERS, FACETS.tags);
  const counts = Object.fromEntries(tags.map((v) => [v.value, v.count]));
  assert.equal(counts["Travel > Japan"], 2);
  assert.equal(counts["Family"], 1);
  assert.equal(fileType(photos[0]), "ARW + JPG");
});

test("photos sort by capture time, and by stars, and group by day", () => {
  const byTime = sortPhotos(photos, infos, DEFAULT_SORT, true);
  assert.deepEqual(byTime.slice(0, 2), [1, 0], "the earlier first");
  const byStars = sortPhotos(photos, infos, { ...DEFAULT_SORT, key: "stars" }, true);
  assert.equal(byStars.length, 3);
  const sections = groupPhotos([0, 1, 2], photos, infos, { ...DEFAULT_GROUPING, key: "day" }, true, "shots");
  assert.ok(sections && sections.length >= 2, "a section a day");
  assert.deepEqual(sections.flatMap((s) => s.photos).sort(), [0, 1, 2], "every photo once");
});
