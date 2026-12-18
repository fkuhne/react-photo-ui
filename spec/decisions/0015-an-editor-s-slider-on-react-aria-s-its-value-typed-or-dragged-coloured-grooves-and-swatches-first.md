# 0015. An editor's slider on React Aria's, its value typed or dragged; coloured grooves and swatches first

- Status: Accepted
- Date: 2026-12-18

## Context

Plan phase 3 is PhotoDev's controls. The owner asked for them on 2026-11-27, as low priority after PhotoMatch's: "sliders, color pickers, color sliders/spheres, I mean, the type of component that will be used in PhotoDev (a photo editor)". On 2026-12-15 the owner put them in PhotoDev's plan, as its step 2.14: "an editor's slider, as step 2.9's, and the colour controls; PhotoDev takes them".

**PhotoDev's slider until now** is its own, from its record 0037. It's the browser's range input, restyled as Lightroom's:
- the slider's name on the left and its value on the right, above a 2-pixel groove;
- a 14-pixel ring for the handle;
- a brighter fill from the slider's zero to the handle;
- Temp's and Tint's grooves coloured instead;
- a double-click back to the default.

It can't take a typed value, and it has no fine steps.

**What PhotoDev shows in colour:**
- Temp's groove, blue to yellow, and Tint's, green to magenta;
- the colour mixer: eight colours, each with a swatch beside its sliders;
- Settings' four focus-peaking colours.

PhotoDev has no colour grading, the place a colour wheel would serve.

**React Aria Components 1.22.1,** the version pinned here:
- **The keys,** from its code, since its Slider page doesn't list them (`react-aria/dist/private/slider/useSliderThumb.mjs`):
  - an arrow moves the slider one step;
  - Shift with an arrow, or Page Up and Page Down, moves it its page size, a tenth of the range, at least a step (`react-stately/dist/private/slider/useSliderState.mjs`);
  - Home and End go to the ends.
- **Its values:**
  - a press on the track moves the handle there;
  - a value given to it is snapped to its step;
  - it has no reset and no finer steps of its own.
- **An editable value** is a NumberField inside the Slider, by its Slider page.
- **Its colour controls:**
  - `ColorSlider` draws one channel of a colour, such as hue or alpha;
  - `ColorSwatch` parses its colour from a string, so it can't take a CSS variable, and it names the colour itself (`useColorSwatch.mjs`);
  - `ColorWheel` turns a hue, `ColorArea` sets two channels, and `ColorPicker` holds one value for several of them.

**Microsoft's slider guidance** (updated 2026-09-21): "Is the setting an exact, known numeric value? If so, use a numeric text box." It doesn't cover modifier keys or a reset.

**Unchecked:**
- Lightroom's own behaviour: a click on a slider's number to type it, a drag across the number to move it, and a key held for fine moves. This comes from memory: Adobe's help pages refused automated reads (HTTP 403) on 2026-12-18, and Lightroom Classic's strings on the owner's Mac don't describe it.
- Apple's slider page didn't render for reading.

The owner's picks on 2026-12-18, each the recommendation: "React Aria's", "Click the number" and "What PhotoDev shows".

## Decision

**`EditSlider`,** an editor's slider on React Aria's `Slider`, drawn as Lightroom's:
- **The look:**
  - its name on the left and its value on the right, with the groove under them;
  - the groove 2 pixels high, and the handle a 14-pixel ring, filled while it's dragged;
  - a fill from the slider's zero to the handle. The zero is the middle for a slider that goes both ways, the left end for one that starts at nothing, or a value the app gives;
  - the name in the accent colour while the value differs from its default.
- **A coloured groove:** the app gives it as a CSS background, Temp's gradient or one of a colour's. It's drawn 3 pixels high, without the fill.
- **The keys:** React Aria's, as above.
- **The value is a button:**
  - **a click opens a field** to type in. Enter, or leaving the field, keeps what's typed; Esc drops it.
    - **By default,** the first number in the text is read, kept within the range and snapped to the step.
    - **An app's own `parse`** reads it instead, such as Temp's kelvin to its position. Its value is kept within the range only, since the steps may be coarser than what's typed: Temp's 1000 positions would turn a typed 5000 K into about 4996.
  - **A drag across the value moves it.** The groove's whole width is the slider's whole range.
- **A double-click** on the name or the groove goes back to the default, through the app's `onReset`.
- **Fine moves:** Option, or Alt on Windows, held while dragging the handle or the value, moves the value a tenth as far. It still snaps to the step, so it's for a finer touch, not for values between steps.

**`Swatch`,** a colour's dot:
- **Its colour** may be any CSS colour, a token's variable too.
- **Its name:** beside a name that already says the colour, it's hidden from screen readers. Alone, it's named.

**Their styles** go in `controls.css`, as `pu-edit-slider…` and `pu-swatch`.

**Not built now:** the colour picker, area, wheel and fields. They move to plan step 3.3, for when an app needs them, such as for colour grading.

**PhotoMatch is unchanged:** `Slider`, the settings slider it uses, stays as it is.

## Alternatives considered

| Option | Why we didn't choose it |
|---|---|
| The browser's range input, PhotoDev's, moved here | Two kinds of slider in the design system, against record 0004. Shift with an arrow doesn't give a large step. |
| A number box beside every slider, React Aria's NumberField inside the Slider | About 40 boxes in PhotoDev's panel, unlike Lightroom's, which the owner asked PhotoDev to look like. |
| React Aria's `ColorSlider` for the coloured grooves | It draws only a channel of a colour. Temp's and Tint's grooves, and a colour's luminance from dark to light, aren't channels of one colour. |
| React Aria's `ColorSwatch` for the swatches | It parses its colour from a string, so a token's variable can't be given. It also names the colour, which the apps' own words already do beside it. |
| The whole colour set now: picker, area, wheel and fields | About a day more, for controls no app uses or checks yet. |
| Shift for the fine moves | React Aria's Shift already gives the large step. |

## Consequences

- **PhotoDev takes them** in its plan step 2.14, in place of its own slider and its swatches.
- **PhotoDev measures** whether a change reaches its screen as fast through React Aria's slider as through the range input.
- **The site** gains an Editing page, and lists the colour picker as planned, in step 3.3.

## Assumptions to verify

- [ ] Lightroom Classic types a value on a click on its number, moves it on a drag across the number, and moves finely with a key held, as this slider does. From memory; the owner can try it in Lightroom Classic 16.
- [ ] On Windows, letting go of Alt after a fine drag doesn't open the window's menu bar. Not tried: the owner's Windows PC is where to see it.
- [x] A slider's change reaches PhotoDev's screen as fast as with the range input. PhotoDev's photo self-check timed ten arrows on Exposure's handle beside the same ten changes made straight to the app, on the owner's Mac on 2026-12-18 (its record 0051, at its commit `b441ee7`): medians of 33.0 against 33.0 ms, 20.0 against 18.0, and 30.0 against 32.0, in three runs, each one or two frames of a 60 Hz screen.

## Sources

- React Aria Components' pages Slider, ColorSlider, ColorWheel, ColorArea, ColorPicker and NumberField, at https://react-aria.adobe.com/, read on 2026-12-18. None shows a date.
- React Aria 1.22.1's code, in this repository's `node_modules`, read on 2026-12-18:
  - `react-aria/dist/private/slider/useSliderThumb.mjs`;
  - `react-stately/dist/private/slider/useSliderState.mjs`;
  - `react-aria/dist/private/color/useColorSwatch.mjs`.
- Microsoft, "Sliders", Windows apps, updated 2026-09-21, read on 2026-12-18: https://learn.microsoft.com/en-us/windows/apps/develop/ui/controls/slider
- Adobe's Lightroom Classic keyboard shortcuts page refused the request (HTTP 403) on 2026-12-18: https://helpx.adobe.com/lightroom-classic/help/keyboard-shortcuts.html
- PhotoDev's record 0037, and its `app/src/Slider.tsx` at its commit `9b1a182`.
