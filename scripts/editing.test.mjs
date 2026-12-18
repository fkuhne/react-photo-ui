// The editor's slider and the swatch (plan steps 3.1 and 3.2, record 0015), as built into dist/: the
// value kept on the steps, a typed text read, and each rendered to HTML without a browser. Their
// drags, clicks and keys are checked in a browser by PhotoDev's self-check, which takes them.
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register("./extensionless.mjs", import.meta.url);
const { createElement: h } = await import("react");
const { renderToStaticMarkup } = await import("react-dom/server");
const { EditSlider, FINE, Swatch, stepValue, typedNumber } = await import("../dist/index.js");

test("a value is kept within the range and on the steps, with the step's decimals", () => {
  assert.equal(stepValue(0.123, -5, 5, 0.01), 0.12);
  assert.equal(stepValue(0.1 * 3, -5, 5, 0.1), 0.3);
  assert.equal(stepValue(7, -5, 5, 0.01), 5);
  assert.equal(stepValue(-37.4, -100, 100, 1), -37);
  assert.equal(stepValue(5230, 2000, 12000, 50), 5250, "steps count from the slider's least");
  assert.equal(FINE, 0.1);
});

test("a typed text gives its first number, with a minus sign or a decimal comma", () => {
  assert.equal(typedNumber("+0.20 EV"), 0.2);
  assert.equal(typedNumber("−30"), -30);
  assert.equal(typedNumber("0,5"), 0.5);
  assert.equal(typedNumber("5500 K · as shot"), 5500);
  assert.equal(typedNumber(".5"), 0.5);
  assert.equal(typedNumber("as shot"), null);
});

const nothing = () => {};
const exposure = (props = {}) =>
  renderToStaticMarkup(
    h(EditSlider, { label: "Exposure", value: 0.2, onChange: nothing, minValue: -5, maxValue: 5, step: 0.01, format: (v) => `+${v.toFixed(2)} EV`, changed: true, onReset: nothing, ...props }),
  );

test("the slider shows its name, its value as a button, and a fill from its zero", () => {
  const html = exposure({ data: { "data-check": "exposure" } });
  assert.match(html, /class="pu-edit-slider pu-edit-slider--changed"/);
  assert.match(html, /data-check="exposure"/);
  assert.match(html, /<label[^>]*class="pu-edit-slider-name"[^>]*>Exposure<\/label>/);
  assert.match(html, /<button type="button" class="pu-edit-slider-value"[^>]*>\+0.20 EV<\/button>/);
  // From the middle, its zero, to 0.2 EV: 52 % of the way along.
  assert.match(html, /--pu-edit-from:50%;--pu-edit-to:52%/);
  assert.match(html, /class="pu-edit-slider-fill"/);
  assert.match(html, /type="range"/, "React Aria's input, which takes the keys");
  // A slider that starts at nothing fills from its left end, the groove's own, half a handle
  // before the track's; one given a zero, from there.
  assert.match(exposure({ minValue: 0, maxValue: 10, value: 5 }), /--pu-edit-from:-7px;--pu-edit-to:50%/);
  assert.match(exposure({ zero: 2.5, value: 0 }), /--pu-edit-from:50%;--pu-edit-to:75%/);
});

test("a coloured groove takes the fill's place; a swatch is hidden beside its name, named alone", () => {
  const coloured = exposure({ track: "linear-gradient(to right, blue, yellow)", swatch: "#e5484d", changed: false });
  assert.match(coloured, /class="pu-edit-slider pu-edit-slider--coloured"/);
  assert.match(coloured, /--pu-edit-track:linear-gradient\(to right, blue, yellow\)/);
  assert.doesNotMatch(coloured, /pu-edit-slider-fill/);
  assert.match(coloured, /<span class="pu-swatch" style="--pu-swatch:#e5484d" aria-hidden="true"><\/span>Exposure/);
  const off = exposure({ isDisabled: true });
  assert.match(off, /data-disabled="true"/);
  assert.match(off, /<button type="button" class="pu-edit-slider-value" disabled=""/);
  const named = renderToStaticMarkup(h(Swatch, { colour: "var(--pu-color-label-red)", name: "Red", shape: "square" }));
  assert.equal(named, '<span class="pu-swatch pu-swatch--square" style="--pu-swatch:var(--pu-color-label-red)" role="img" aria-label="Red"></span>');
});
