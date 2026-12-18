// The site's Editing page (plan steps 3.1 and 3.2, record 0015): the editor's sliders, as PhotoDev's
// develop panel shows them, and the colours' swatches, in each theme.
import { useState } from "react";
import { EditSlider, Swatch } from "../src";
import { Code, InThemes, Page } from "./pages";

const signed = (v: number, digits = 0) => `${v > 0 ? "+" : v < 0 ? "−" : ""}${Math.abs(v).toFixed(digits)}`;
const TEMP = "linear-gradient(to right, #4f7fd6, #9aa3ad 50%, #d9c64a)";
const TINT = "linear-gradient(to right, #4caf62, #9aa3ad 50%, #c45bb8)";
// A colour mixer's red: its hue toward magenta or orange, its luminance from dark to light.
const RED = "#e5484d";
const RED_HUE = "linear-gradient(to right, #d6409f, #e5484d, #f08c2e)";
const RED_LUMINANCE = "linear-gradient(to right, #3d1314, #e5484d, #f6c3c4)";

function EditingExamples() {
  const [exposure, setExposure] = useState(0.2);
  const [contrast, setContrast] = useState(0);
  const [highlights, setHighlights] = useState(-35);
  const [temp, setTemp] = useState(5200);
  const [tint, setTint] = useState(4);
  const [hue, setHue] = useState(0);
  const [luminance, setLuminance] = useState(-20);
  const [sharpening, setSharpening] = useState(40);
  return (
    <div style={{ width: 260, display: "flex", flexDirection: "column", gap: "var(--pu-space-8)" }}>
      <EditSlider label="Exposure" value={exposure} onChange={setExposure} minValue={-5} maxValue={5} step={0.01} format={(v) => `${signed(v, 2)} EV`} changed={exposure !== 0} onReset={() => setExposure(0)} />
      <EditSlider label="Contrast" value={contrast} onChange={setContrast} minValue={-100} maxValue={100} format={(v) => signed(v)} changed={contrast !== 0} onReset={() => setContrast(0)} />
      <EditSlider label="Highlights" value={highlights} onChange={setHighlights} minValue={-100} maxValue={100} format={(v) => signed(v)} changed={highlights !== 0} onReset={() => setHighlights(0)} />
      <EditSlider label="Temp" track={TEMP} zero={5500} value={temp} onChange={setTemp} minValue={2000} maxValue={12000} step={50} format={(v) => `${v} K`} changed={temp !== 5500} onReset={() => setTemp(5500)} />
      <EditSlider label="Tint" track={TINT} value={tint} onChange={setTint} minValue={-150} maxValue={150} format={(v) => signed(v)} changed={tint !== 0} onReset={() => setTint(0)} />
      <EditSlider label="Red" swatch={RED} track={RED_HUE} value={hue} onChange={setHue} minValue={-100} maxValue={100} format={(v) => signed(v)} changed={hue !== 0} onReset={() => setHue(0)} />
      <EditSlider label="Red" swatch={RED} track={RED_LUMINANCE} value={luminance} onChange={setLuminance} minValue={-100} maxValue={100} format={(v) => signed(v)} changed={luminance !== 0} onReset={() => setLuminance(0)} />
      <EditSlider label="Sharpening" value={sharpening} onChange={setSharpening} minValue={0} maxValue={150} format={(v) => `${v}`} changed={sharpening !== 40} onReset={() => setSharpening(40)} isDisabled />
      <div style={{ display: "flex", alignItems: "center", gap: "var(--pu-space-12)" }}>
        <Swatch colour={RED} name="Red" />
        <Swatch colour="#f08c2e" name="Orange" />
        <Swatch colour="#3e63dd" name="Blue" />
        <Swatch colour="rgb(0, 255, 0)" name="Green" shape="square" />
        <Swatch colour="var(--pu-color-label-yellow)" name="Yellow label" shape="square" />
      </div>
    </div>
  );
}

export function Editing() {
  return (
    <Page
      title="Editing"
      lead="An editor's slider, as Lightroom's: its name and value above a thin groove, a ring for a handle, a fill from its zero, or a coloured groove. A click on the value types one; a drag across it moves it; a double-click on the name or the groove resets it. And a colour's swatch."
    >
      <InThemes>
        <EditingExamples />
      </InThemes>
      <h2>Keys and gestures</h2>
      <p>
        Tab reaches the handle, then the value. The arrows move a step; Shift with an arrow, or Page Up and Page Down, a tenth of the range; Home and End go
        to the ends. Enter on the value opens it to type: Enter keeps what's typed, Esc drops it. Option, or Alt on Windows, held while dragging the handle
        or the value, moves a tenth as far. A typed or dragged value is kept on the slider's steps.
      </p>
      <h2>Colour</h2>
      <p>
        A coloured groove is a CSS background the app gives, such as Temp's blue to yellow or a colour's hue toward its neighbours; it takes the fill's
        place. A swatch takes any CSS colour, a token's too; beside a name that says it, it's hidden from screen readers, and alone, its name is read.
      </p>
      <Code>{`
import { EditSlider, Swatch } from "photo-ui";

<EditSlider label="Exposure" value={ev} onChange={setEv} minValue={-5} maxValue={5} step={0.01}
  format={(v) => \`\${v.toFixed(2)} EV\`} changed={ev !== 0} onReset={() => setEv(0)} />
<EditSlider label="Temp" track="linear-gradient(to right, #4f7fd6, #9aa3ad 50%, #d9c64a)" zero={asShot}
  value={position} onChange={setPosition} minValue={0} maxValue={1000}
  format={(p) => \`\${kelvinAt(p)} K\`} parse={(text) => positionOf(Number(text))} changed={…} onReset={…} />
<Swatch colour="var(--pu-color-label-red)" name="Red" />`}</Code>
    </Page>
  );
}
