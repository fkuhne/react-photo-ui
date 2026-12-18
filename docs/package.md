# The package

How `photo-ui` is laid out, built and taken, and what each step measured, with the command, the settings and the machine.

## Layout

- **`src/`:** the package's source, TypeScript and CSS. `src/index.ts` is what an app imports.
- **`dist/`:** the built package, committed ([0002](../spec/decisions/0002-one-package-of-tokens-icons-and-controls-in-its-own-repository-pinned-by-each-app.md)): JavaScript, type files and the stylesheets. Rebuilt by `npm run make` in every commit that changes `src/`.
- **`tokens/`:** the design tokens, in the W3C Design Tokens format 2025.10 ([0006](../spec/decisions/0006-tokens-in-the-w3c-format-made-into-css-variables-by-a-script-of-our-own.md)): `palette.tokens.json`, the raw colours named by hue and lightness, CIE L* rounded down; `ui.tokens.json`, the type, corners, space and sizes every theme shares; a file of names by purpose for each theme, `graphite-dark`, `graphite-light` and `paper-light`, a draft of PhotoBook's; and `photo-ui.resolver.json`, which ties them together, the theme as its one modifier, and says each theme's CSS selector in its `$extensions`.
- **`icons/lucide/`:** Lucide's SVG files the apps use, copied unchanged, its licence and `version.json` ([0005](../spec/decisions/0005-lucide-s-icons-those-used-copied-as-svg-files.md)); `src/icon-data.ts` is made from them.
- **`gallery/`:** the site to browse the design system, run by `npm run dev` from the source, never shipped ([0008](../spec/decisions/0008-a-site-of-its-own-to-browse-the-design-system.md)).
- **`scripts/make.mjs`:** the build. It checks `src/index.ts`'s version is `package.json`'s, makes the tokens' CSS and table with `scripts/tokens.mjs`, failing on a pair of text and background under 4.5:1, compiles `src/` with `tsconfig.build.json`, copies the stylesheets, and prints each built file's size.
- **`scripts/tokens.mjs`:** the tokens into `dist/tokens.css`, `dist/tokens.json` and `dist/contrast.json`; its tests in `scripts/tokens.test.mjs`.
- **`scripts/icons.mjs`:** the icons' shapes into `src/icon-data.ts`; its tests in `scripts/icons.test.mjs`. `npm test` runs both.
- **`scripts/snapshot.swift`:** draws pages of the site in WebKit, off screen, into PNG files, on a Mac.
- **`src/library/` and `src/library.css`:** the library's model and panels, PhotoMatch's code, shared by PhotoMatch and PhotoDev ([0014](../spec/decisions/0014-the-library-s-panels-photomatch-s-code-the-apps-data-through-our-own-types.md)); the stylesheet exported as `photo-ui/library.css`, loaded after the controls'.

## Choices the build makes

- **No script an install would run.** npm's `package.json` docs (npm 11, read on 2026-11-27) say a git dependency is built on install when it defines `build`, `prepare`, `prepack`, `preinstall`, `install` or `postinstall`. So the build is `make`, and the scripts are `dev`, `make`, `check` and `test` alone.
- **React as a peer,** `^19.3.1`, so that an app's own React is the one used; the package's own tooling pins `react`, `react-dom`, `typescript` 6.0.3, `vite` 8.3.5, `@vitejs/plugin-react` 6.1.2 and the React types at exactly PhotoMatch's versions.
- **React Aria Components** 1.22.1, pinned exactly, a dependency the apps install with the package ([0004](../spec/decisions/0004-the-controls-built-on-react-aria-components.md)); no control uses it before phase 2.
- **Imports left as written,** for the apps' bundlers, Vite in each: the package isn't meant for Node itself.
- **`private: true`:** never published on npm by mistake.

## Step 1.1: the package

On the owner's planning Mac (Apple M3, 8 GB, macOS 14.3, Node 22.22.0, npm 10.9.4), 2026-11-27:
- **`npm install`:** 36 packages in 6 s; `node_modules` 125 MB.
- **`npm run check`:** no error.
- **`npm run make`:** `dist/index.js` 303 bytes, 238 gzipped; `dist/index.d.ts` 144 bytes, 146 gzipped; 447 bytes in all.
- **`npm pack --dry-run`,** what an app's install takes: `LICENSE-APACHE`, `LICENSE-MIT`, `README.md`, `dist/index.d.ts`, `dist/index.js` and `package.json`, 6,211 bytes packed, 16,175 unpacked.
- **`npm run dev`:** the gallery page on port 5180, its page and its script answering `200`.
- **`npx vite build`** of the gallery page: 220.47 KB of JavaScript, 69.07 KB gzipped, React's nearly all.

## Step 1.2: the tokens

The token files were first written on 2026-11-27 from Graphite's values in PhotoMatch's record 0070, and PhotoBook's light palette from its `App.css`, by a one-off generator, so that no colour was mistyped; they're edited by hand from now on. What the format asks, from its 2025.10 Format, Color and Resolver modules ("Final Community Group Report", 28 October 2025, read that day): a colour as `{colorSpace, components, alpha?, hex?}`, a dimension as `{value, unit}` in px or rem, references as `{group.token}` to a whole token only, files named `.tokens.json`, and themes as a resolver's modifier with one context each.

**What the CSS holds** (`dist/tokens.css`): the shared tokens once under `:root`, as `--pu-font-*`, `--pu-radius-*`, `--pu-space-*` and `--pu-size-*`, the font sizes and line heights scaled by `--pu-text-scale`, Settings' text size; each theme's 21 colours and two shadows under its selector, Graphite dark on `:root` and `[data-theme="dark"]`, light on `[data-theme="light"]` and, by `prefers-color-scheme`, on a root with no theme set or `data-theme="system"`; the draft paper palette on `[data-palette="paper"]`. The palette itself isn't in the CSS: the controls name purposes only.

On the owner's planning Mac (as in step 1.1), 2026-11-27:
- **`npm test`:** 5 tests pass: aliases through the palette, types from their group, the CSS's blocks, WCAG 2's contrast, references to a group, to nothing or in a circle refused by name, translucent colours and shadows.
- **`npm run make`:** 57 pairs of text and background checked, every one 4.5:1 or more. The closest: Graphite light's accent as text on a caption, 4.84:1, its quieter text on the canvas, 4.95:1; Graphite dark's quieter text on a control, 5.06:1.
- **A finding for PhotoBook:** its quieter text, `#6b6760`, on its stage, `#e7e3da`, is 4.39:1, under 4.5:1. The draft uses `#67635c`, 4.66:1.
- **The built files:** `dist/tokens.css` 4,448 bytes, 1,027 gzipped; `dist/tokens.json` 15,787 bytes, 996 gzipped; `dist/` 20,682 bytes in all.
- **The gallery page,** built: 234.54 KB of JavaScript, 71.00 KB gzipped, and 3.85 KB of CSS, 0.90 KB gzipped.

## Step 1.3: the icons

39 of Lucide's icons, from the npm package `lucide-static` 1.82.0, its `icons/` folder and `LICENSE`, copied unchanged on 2026-11-27: the ones PhotoMatch draws today and those Graphite's mock-ups show. Lucide's licence is ISC, with an MIT notice for the icons derived from Feather, among them `check`, `chevron-*`, `crosshair`, `info`, `minus`, `plus`, `search`, `trash-2`, `x` and `zoom-*`; both travel in `LICENSE-LUCIDE` beside the built files.

- **Added since,** from the same version, unchanged: `pencil`, on 2026-12-06, for the pencils beside the headings of PhotoMatch's Metadata panel; `crop`, `history`, `spline`, `palette` and `rotate-ccw`, on 2026-12-15, for PhotoDev's rail of tools, its tone curve and colour mixer, and its turn left. 45 icons in all.
- **What the files hold:** four shapes, path, circle, line and rect; one fill, the text's colour, on the dot of `tag` and the four of `palette`. Every root is Lucide's, a 24-unit grid with a line 2 units wide.
- **`Icon`** draws an icon's shapes in the text's colour at `--pu-icon-size`, 14 px, with a line `--pu-icon-stroke`, 1.4 px, that doesn't scale with the icon (`vector-effect: non-scaling-stroke`): Lucide's own 2 units would be 1.17 px at 14 px (computed). Both follow `--pu-text-scale`. Named for a screen reader with `label`, else hidden from it.
- **`npm test`:** 9 tests pass, 4 of them the icons': Lucide's files read, `line`'s `x1` to `y2` kept, a script, an image, a style, a handler, another fill and another grid refused by name.
- **`npm run make`:** `dist/icon-data.js` 7,732 bytes, 2,133 gzipped; `dist/Icon.js` 805 bytes, 459 gzipped.

## Step 1.4: the site

From the owner on 2026-11-27: "I want react-photo-ui repo to have some kind of UI to navigate through the design system and its components" ([0008](../spec/decisions/0008-a-site-of-its-own-to-browse-the-design-system.md)).

- **Its frame** (`gallery/main.tsx`, `gallery/site.css`): a bar along the top with the name and version, a search of the pages and icons, and the theme, System, Dark, Light or Paper, kept in the browser; the sections down the left, Overview, Foundations, Icons and Controls, each control family marked with the plan step that builds it; the page beside them. Each page has its address, `#/foundations/colour`, so that it links and works as a static site anywhere. Its styles name the tokens alone.
- **Its pages** (`gallery/pages.tsx`): the overview, with how an app takes the package and its themes; colour, every token by purpose with its value in each theme and every pair's contrast; type, the scale at 100% to 200% text; space and size; corners and depth; the icons, at 14, 20 and 28 px, a click copying `<Icon name="…" />`; and a page for each family of controls, which phase 2 fills.
- **Built** as a static site, `npx vite build --base ./`, on the owner's planning Mac on 2026-11-27: 257.93 KB of JavaScript, 77.06 KB gzipped, and 9.22 KB of CSS, 2.12 KB gzipped.
- **Drawn in WebKit** by `scripts/snapshot.swift`, at 1280 × 820: the overview dark, colour dark, the icons light and type in the paper palette, each as designed; the icons' lines crisp at 14 px.
- **Online** at <https://fkuhne.github.io/react-photo-ui/>, published by `scripts/publish-site.sh` from a clean commit to the `gh-pages` branch ([0009](../spec/decisions/0009-the-site-on-github-pages-published-by-hand.md)).

## Step 1.5: PhotoMatch takes it

On 2026-11-27, PhotoMatch's plan step 2.86 and its record 0071, on the owner's planning Mac (Node 22.22.0, npm 10.9.4):
- **The address:** `npm install "photo-ui@git+https://github.com/fkuhne/react-photo-ui.git#<commit>"` saved it as `github:fkuhne/react-photo-ui#<commit>`; written by hand in `package.json` as `git+https://…`, it stays so. The lockfile's `resolved` is `git+ssh://git@github.com/fkuhne/react-photo-ui.git#<commit>` either way, npm's own way for GitHub.
- **No key needed:** `npm ci --ignore-scripts` on a copy of PhotoMatch's `package.json` and lockfile, with an empty `--cache` and `GIT_SSH_COMMAND=false`, so that SSH fails as on a CI runner, installed `photo-ui` 0.1.0 with its `dist/`.
- **What it brings** into an app's `node_modules`: 14 packages, 61 MB, `react-aria` 37 MB, `react-aria-components` 10 MB and `react-stately` 9.8 MB of it; `photo-ui` itself 108 KB. Into its built interface, with `tokens.css` imported and nothing else: 3,955 bytes of CSS, 656 gzipped, and no JavaScript.
- **Licences:** each of the 14 has its licence text, but `client-only` 0.0.1, an empty marker package of the React project, MIT, which an app's notices may take from React's own `LICENSE`; Lucide's is `dist/LICENSE-LUCIDE`.

## Step 1.6: what PhotoMatch's styles need

On 2026-11-27, for PhotoMatch's plan step 2.87, from a count of its `App.css`: 13 of its 57 text sizes off Graphite's 11, 12 and 13 px, at 14, 15, 18 and 20 px for headings; its dialogs' 24 px of padding, nine times; circles and pills; white text on black scrims over photos; a backdrop behind them; and error text ([0010](../spec/decisions/0010-two-more-type-sizes-space-24-and-32-a-round-corner-and-colours-for-photos-and-errors.md)).

- **Added:** `--pu-font-size-heading` 15 px and `--pu-font-size-display` 20 px, with lines of 20 and 28 px; `--pu-space-24` and `--pu-space-32`; `--pu-radius-full`, 999 px; and in each theme `--pu-color-backdrop`, `--pu-color-on-photo`, `--pu-color-scrim`, black at 72%, `--pu-color-scrim-soft`, black at 45%, and `--pu-color-error`.
- **The check found** PhotoMatch's light error red, `#c62828`, at 3.88:1 on Graphite light's canvas, and 4.39:1 on paper's. The lightest red of its hue at 4.6:1 or more on every light surface, by stepping its lightness down by 1%, is `#b12424`.
- **`npm run make`:** 69 pairs, all 4.5:1 or more; the closest, the light error red on the canvas, 4.60:1. `dist/` 65,060 bytes, 10,695 gzipped.

## Step 2.1: buttons and the dropdown

On 2026-11-27, PhotoMatch's plan step 2.88, its first family, the owner's order: the most seen first ([0004](../spec/decisions/0004-the-controls-built-on-react-aria-components.md)).

- **`Button`:** React Aria's `Button` as `variant` `accent`, `plain` or `quiet`, `size` `large` for a dialog's foot, 26 px, else 24; an `icon`, before the text or alone, named then by `aria-label`. React Aria's `filterDOMProps` passes no `title` in 1.22.1, so `Button` sets it on the element itself, the system's tooltip, until the overlays' step.
- **`Select`:** React Aria's `Select` with `value` and `onChange`, its `selectedKey` deprecated in 1.22.1; its button shows the choice and a chevron, its list a `ListBox` in a `Popover` at least as wide as the button, `--trigger-width`, rows 22 px, the focused one in the accent, the chosen one ticked. Each option carries `data-key`, its id, from React Aria's `useSelectableItem`.
- **`controls.css`:** every colour, size, space and corner from the tokens; the states from React Aria's data attributes, `data-hovered`, `data-pressed`, `data-focus-visible`, `data-disabled`, `data-open`, `data-focused`, `data-selected`. Exported as `photo-ui/controls.css`, loaded after the tokens.
- **Read on 2026-11-27:** React Aria's Styling, Select, Slider, Switch, ToggleButtonGroup and Testing pages, now at react-aria.adobe.com, with no dates; and its 1.22.1 code for what they leave out: `usePress` takes `element.click()` as a press, "as if it were a keyboard click"; the slider's hidden input is a `range`, the switch's a `checkbox`; its overlays always give focus back, `restoreFocus`.
- **`npm run make`:** `dist/` 75,342 bytes, 11,273 gzipped, from 65,060 and 10,695.
- **Drawn in WebKit** by `scripts/snapshot.swift`, the site's Buttons and Fields pages, dark and light: each kind in the three palettes, the turned-off ones faded, the dropdown's list with its tick.

## Step 2.3: the choices

On 2026-11-27, PhotoMatch's plan step 2.88, its second family ([0004](../spec/decisions/0004-the-controls-built-on-react-aria-components.md), [0011](../spec/decisions/0011-a-knob-colour-for-switches-and-sliders.md)).

- **`ToggleButton`:** React Aria's, `plain` or `quiet`, pressed while `isSelected`; standalone, it says so by `aria-pressed`.
- **`Segmented`:** React Aria's `ToggleButtonGroup`, one choice always on, a `radiogroup` of `radio`s with `aria-checked` (its `useToggleButtonGroup`, 1.22.1); `joined`, one control, or `apart`, each a button, as the canvas draws colours. Each option may carry `data-*` attributes, for an app's checks.
- **`Switch`, `Checkbox`, `RadioGroup`:** React Aria's, each with its hidden input, `checkbox` or `radio`, inside the `label` that carries the app's `data-*`; a switch 28 by 16 px, a box and a circle of 14 px, in the accent while on.
- **`Slider`:** React Aria's, its track a 2 px line with the accent up to a 12 px thumb, its value in a box beside it, as Apple's and Microsoft's guidelines suggest; its hidden input a `range`, its `min` and `max` set.
- **Which to use,** read on 2026-11-27: Apple's Toggles (changed 2024-03-29), "To present a single setting that can be on or off, prefer a checkbox" and "Prefer a switch for settings that you want to emphasize"; Microsoft's Toggle switches (updated 2026-09-21), "Use a toggle switch for binary settings when changes become effective immediately"; both, a checkbox for any combination of a list. PhotoMatch's settings take effect at once and the canvas draws switches: switches there. Apple's Sliders and Microsoft's Slider: the value beside the slider; Apple's Segmented controls: "no more than about five to seven segments".
- **`color.knob`,** a light knob in every theme ([0011](../spec/decisions/0011-a-knob-colour-for-switches-and-sliders.md)).
- **`npm run make`:** `dist/` 92,901 bytes, 18,532 gzipped by the sum of each file's, the build's own count.
- **Drawn in WebKit,** the Choices page, dark and light: each control in the three palettes, the knobs light in each.

## Step 2.2: the text field

On 2026-11-27, PhotoMatch's plan step 2.88, its last family.

- **`Field`:** React Aria's `Input`, which passes every property to its `<input>` (its 1.22.1 code), a ref and an app's key handlers among them, so that it stands in for an `<input>`; 24 px high, the `field` ground, the `edge`, the `accent` while typed in, the `error` while `aria-invalid`.
- **The field that suggests as one types,** the folder tree and the tags field keep PhotoMatch's behaviour for now, drawn with `.pu-field`, `.pu-popover` and `.pu-listbox-item`: their keys, right clicks and drops are what its self-check covers most, and React Aria's `ComboBox`, `Tree` and `TagGroup` each change them; step 2.6 moves them.

## Step 2.4: dialogs and messages

On 2026-11-27, PhotoMatch's plan step 2.88, its third family.

- **`Dialog`:** React Aria's `ModalOverlay`, `Modal` and `Dialog`: the app behind `scrim-soft`, the dialog a `panel` with an `edge`, 6 px corners and the dialog's shadow; focus kept inside it, given back after; a click on the scrim closes it. Esc closes it too unless `isKeyboardDismissDisabled`: PhotoMatch's own keys handle Esc for every dialog, and toggle its keyboard shortcuts with it, which React Aria's closing as well would open again. Its content is the app's, and so are the classes on the element named `dialog`, its size and layout, as the box around it, its edge, corners, ground and shadow, is ours; `DialogTitle` names it.
- **`.pu-message`:** a message that comes and goes, as the canvas draws it: a popover 30 px high, its words, and an action such as Undo as a quiet button.
- **Not drawn here:** the menus, each system's own, and the tooltips, the system's, by PhotoMatch's records 0074 and 0075, from Apple's and Microsoft's pages read on 2026-11-27: their Tooltips and Offering help describe the system's own; their Menus ask for the system's.
- **Read on 2026-11-27:** Apple's Sheets (updated 2026-03-24) and Alerts (2024-02-02), the default button on the trailing side, Cancel on the leading side; Microsoft's Dialogs (2026-07-15), the "do it" buttons first and the safe one last, Esc as the close button. The foot's order is the app's, by system.
- **`npm run make`:** `dist/` 96,514 bytes, 19,739 gzipped.

## Step 2.6: the suggesting field, tags and a tree's rows

On 2026-11-27, PhotoMatch's plan step 2.91.

- **`ComboBox`:** React Aria's, `allowsCustomValue`, the app holding its text (`inputValue`) and its suggestions (`items`), nothing selected in it (`selectedKey={null}`): a suggestion taken calls `onChoose`; Enter on typed text, Esc and leaving it are the app's, as React Aria's state then only closes its list (its `useComboBoxState`, 1.22.1). Its list opens as the field takes the keys, or as one types (`opensOnFocus={false}`). An app's own button at its end, such as a filter's ×, is kept out of the `ButtonContext` React Aria's combo box gives its trigger: inside it, the × also opened the list and took the keys, and leaving the field then took its text again, which PhotoMatch's self-check found.
- **`Tags`:** React Aria's `TagGroup`, each `Tag` a chip with a × (`slot="remove"`), `onRemove`; a tag may act on a click, `onAction`; the arrows move between them, Delete removes one. Its title set on the element, as React Aria passes none.
- **In PhotoMatch,** the Tags field takes `Tags`; its filter fields and its Tags input keep their own: with `ComboBox` in the filter fields, its self-check stopped answering at the move of two photos in two folders, in three runs, with the committed field the same build passing; the cause not found, `ComboBox` kept here, unused, until it is.
- **A tree's rows:** `.pu-tree-row`, 24 px times the text scale, the current one by `data-current` in `selected`, a quiet one by `data-quiet`, one things are dragged onto by `data-drop-target`; `.pu-tree-twisty`, turned by `data-open`; `.pu-tree-icon`, a folder or such, in `accent-text`, as Apple's Sidebars page (changed 2026-06-08) has a sidebar's icons by default, "Consider using familiar symbols to represent items in the sidebar", quiet in a quiet row; `.pu-tree-name` and `.pu-tree-count`. An app's tree keeps its behaviour ([0012](../spec/decisions/0012-an-app-s-tree-keeps-its-behaviour-the-design-system-draws-its-rows.md)).
- **Drawn in WebKit,** the site's Panels page, dark and light.
- **`npm run make`:** `dist/` 108,363 bytes, 23,782 gzipped.

## Step 4.1: a panel's sections and labelled values

On 2026-12-03, for PhotoExif's details panel (its record 0011).

- **`Section`:** React Aria's `Disclosure`, its header a `Heading` holding the trigger, a `Button` with `slot="trigger"`, which React Aria's disclosure wires to its state (its `Disclosure.d.ts`, 1.22.1): Lucide's `chevron-down`, turned a quarter while the section is folded, by `data-expanded`; the name in the title's size and weight; an app's buttons at the header's right, `extra`, outside the trigger; a `summary` under the header, folded or not; the content in `DisclosurePanel`, inset to the name. Enter or Space folds it.
- **`Properties` and `Property`:** HTML's `dl`, its rows `div`s each holding a `dt` and a `dd`, a grid of a label column and a value column (`display: contents` on the rows); the values selectable as text. `mixed` shows "Several values" in quiet italics, or the app's `mixedText`; `note` a quieter line under the value; `warning` a line in `accent-text` with Lucide's `triangle-alert` ([0013](../spec/decisions/0013-a-panel-s-section-on-react-aria-s-disclosure-and-labelled-values-a-mixed-value-shown-as-such.md)).
- **Drawn in WebKit,** the site's Panels page, dark and light, by `scripts/snapshot.swift`: each theme's sections, folded and open, with their values, mixed, noted and warned.
- **`npm run make`:** `dist/` 118,304 bytes, 27,191 gzipped; `npm run check` and `npm test`, 9 tests, pass.

## Step 5.1: the library's model

On 2026-12-15, in PhotoDev's work ([0014](../spec/decisions/0014-the-library-s-panels-photomatch-s-code-the-apps-data-through-our-own-types.md)).

- **`src/library/`:** PhotoMatch's `filters.ts`, `sorting.ts`, `grouping.ts`, `format.ts` and `focusing.ts`, from its commit `342e5af`, unchanged but for their imports. `placeName` also takes a missing place, for an app that reads none.
- **`types.ts`:** the fields the model reads of a photo's entry and details, by PhotoMatch's names.
- **Exported** from the package's index, grouping's `Section` as `PhotoSection`.
- **`scripts/library.test.mjs`:** 3 tests on made-up photos. A pick, stars and an ISO range filter them; the tags' facet counts each tag; the file type names a RAW file's JPEG; they sort by time and by stars, and group by day, every photo once. Through `scripts/extensionless.mjs`, a resolve hook for the tests alone.
- **The checks:** `npm run check` passes, and `npm test`, 12 tests, passes. `npm run make`: `dist/` 164,379 bytes, 44,561 gzipped.

## Step 5.2: the library's panels

On 2026-12-15, in PhotoDev's work, on the owner's planning Mac (Apple M3, 8 GB, macOS 14.3, Node 22.22.0) ([0014](../spec/decisions/0014-the-library-s-panels-photomatch-s-code-the-apps-data-through-our-own-types.md)).

- **`src/library/`:** PhotoMatch's `FilterPanel.tsx`, `SidePanel.tsx`, `TagsPanel.tsx`, `FoldersPanel.tsx`, `ComboField.tsx` and `RatingMarks.tsx`, from its commit `342e5af`, each saying so at its top. Changed only where they reached into PhotoMatch:
  - **imports:** the design system's controls from beside them, the types from `types.ts`;
  - **`FoldersPanel`:** `loadSubfolders(path)`, a promise from the app, in place of PhotoMatch's `subfolders`; `openKey`, the key named on its + button, in place of PhotoMatch's `OPEN_KEY`;
  - **`FilterPanel`:** `onTagMenu(tag, rename, remove)`, the app's menu for a tag, in place of PhotoMatch's native `tagMenu`; without it, a tag has no menu. PhotoMatch passes its `tagMenu` as it is.
  - **`types.ts`:** `FolderNode`, PhotoMatch's fields.
- **Exported** from the package's index: `FilterPanel`, `FoldersPanel`, `SortSection`, `TagsSection`, `TagsEditor`, `PanelSection`, `ComboField`, `ClearButton`, `RatingMarks`, `LabelDot`, `PickMark`, and the type `TagMenu`.
- **`src/library.css`,** exported as `photo-ui/library.css`: PhotoMatch's 84 rules for them, from its `App.css` at `342e5af`, every one on the design system's tokens. 8 rules of PhotoMatch's own were left out: its grid's captions, its large view's overlay and its details panel. 76 are kept, 507 lines.
  - **Scoped:** each rule applies inside an element of class `pu-library` only, so their plain names, such as `.muted`, `.field` and `.chevron`, reach nothing else in an app, or in PhotoBook. Each selector is `:where(.pu-library) …`, which adds no weight, so an app's own rule wins over it as it did over PhotoMatch's.
  - **Every token it names** is defined in `tokens.css` or `controls.css`, checked with `grep`.
- **The site's Library panels page,** `#/library/panels`: Folders, with Sort, Tags and Filters under it, working on a dozen made-up photos, in each theme; and a photo's marks.
- **`scripts/panels.test.mjs`:** 3 tests, the panels rendered to HTML by `react-dom/server` on made-up photos: the filters' "2 of 3 photos", a tag's row and the stars; folded, the count alone; Sort, Tags' "1 of 2" and "Add tags to 2 photos", a photo's stars and label; the folders' tree, the folder open selected, one missing "Not found", and nothing read before the page runs its effects. `scripts/extensionless.mjs` also tries a folder's `index.js`, as a bundler does.
- **The checks:** `npm run check` passes, and `npm test`, 15 tests, passes. `npm run make`: `dist/` 226,229 bytes, 65,132 gzipped; `library.css` 13,388 bytes, 3,365 gzipped.
- **Drawn in WebKit** by `scripts/snapshot.swift`, the Library panels page, dark: in each theme, the folders open three levels, the open one in the soft accent; the filters count 12 of 12, picks 4, 6 and 2, labels 2, 1, 2, 1 and 6, tags with "No tags" 4; Taken, ISO and aperture show the folder's bounds as hints. In a first drawing the open folders' arrows pointed right: an off-screen WebKit view didn't run the arrow's 0.12 s turn. Drawn again with transitions off, they point down.
- **Not tried:** clicks and keys, which the snapshot tool can't make. They're PhotoMatch's, checked by its self-check, and by PhotoDev's once it takes them (step 5.3).

## Step 5.3: PhotoDev takes them

On 2026-12-17, in PhotoDev's plan step 2.13b, its record 0043, at `142b983`:
- **Its copies of November deleted:** `FilterPanel.tsx`, `SidePanel.tsx`, `ComboField.tsx`, `RatingMarks.tsx`, `filters.ts`, `sorting.ts` and `format.ts`, and 528 lines of their CSS.
- **Its side panel:** Sort with Group By, Tags for the photos selected, and Filters, from here; `photo-ui/library.css` loaded after the controls', and `pu-library` on the app's root.
- **Its entries pass as they are:** its core lists each photo's name, subfolder and tags by the fields `types.ts` names, and its details carry `capturedMs`.
- **Its checks:** the folder self-check tags a photo through the panels' calls, finds the tag in its chips and the Filters' Tags, renames it across the folder, and undoes both; the grid groups by folder.
- **Put right on the way,** at `142b983`: `types.ts` said an entry's `folder` was in full and its tags' levels were joined by `|`. PhotoMatch's own comments, at `342e5af`, say the folder is relative to the folder opened, and the levels are joined by ` > `. The tests' and the site's made-up photos follow.

## Step 5.4: a panel's button

On 2026-12-17, for PhotoDev: the owner asked for "an icon doing the same for the photo strip" as the panels' own.
- **`src/PanelButton.tsx`:** PhotoMatch's `PanelButton.tsx` at `342e5af`, on the design system's quiet toggle. A window drawn in 18 × 14, the panel's part filled while it shows; the tooltip "Hide" or "Show", the panel's name, and its key.
  - **New here:** `side` takes `"bottom"`, a band along the window's foot, for a strip of photos.
  - **`check`** puts an app's `data-check` on it.
- **`controls.css`:** PhotoMatch's rules for it, `.pu-panel-button`: no edge, small padding, the part filled while `data-selected`.
- **The site's Panels page:** the three, each showing and hiding its own, in each theme.
- **`scripts/panels.test.mjs`:** 1 test: pressed while shown, its `data-check`, the bottom band and the left line where they belong.
- **The checks:** `npm run check` passes, and `npm test`, 16 tests, passes. `npm run make`: `dist/` 229,140 bytes, 66,484 gzipped.

## Step 5.5: the rename panel

On 2026-12-17, for PhotoDev's plan step 2.13c. Record 0014's rules settled its choices: PhotoMatch's code, unchanged but for its imports; what's an app's own, as a callback.
- **`src/library/RenamePanel.tsx`:** PhotoMatch's `RenamePanel.tsx` at `342e5af`. File → Rename…: one photo by a name typed, or many by a pattern of text and parts, `{Name}`, `{Date}`, `{Time}` and `{Sequence}`, each photo's name before and after, before anything moves. What changed:
  - **The core's two calls are the app's callbacks:** `check(names)`, each name's fault, taken, shared or unchanged; and `modifiedTimes(indices)`, optional, the files' times for the photos with no capture time. PhotoMatch passed its folder's generation to both; the app's callbacks close over theirs.
  - **The dialog's frame carries `pu-library`,** as a dialog opens at the page's end, outside the app's view, where `library.css` wouldn't reach it otherwise.
  - **`IS_MAC`,** for the buttons' order, is PhotoMatch's own test, `navigator.userAgent.includes("Mac")`.
- **`src/library/naming.ts`:** PhotoMatch's, its imports alone changed: the parts, the ready patterns, `whenOf`, `namesFor`.
- **`types.ts`:** PhotoMatch's `DateForm`, `Renamer`, `NewName`, `NameFault` and `RenameCheck`, from its `api.ts`, by its own names; a photo is known by its index in the folder open.
- **`library.css`:** PhotoMatch's 19 rules for the dialog, and its dialogs' box, `.keys-panel`, `.rename-keys` and `.setting-name`. The frame's own rules are written on it, `.rename-panel:where(.pu-library)`; the others inside it, as the library's are.
- **The site:** the Library panels page opens it on three made-up photos, one new name a file's already.
- **`scripts/panels.test.mjs`:** 1 test of the names: a part not known, a brace left open, the date from the capture time or the file's, the sequence padded.
- **The checks:** `npm run check` passes, and `npm test`, 17 tests, passes. `npm run make`: `dist/` 252,585 bytes, 74,394 gzipped. The dialog wasn't looked at on screen here; PhotoDev's self-check opens it.

## Step 5.6: the window's frame

On 2026-12-17, for PhotoDev's plan step 2.13e: the owner asked that PhotoDev's library look and work as PhotoMatch's, its panels and the bar at the window's foot included. Record 0014's rules settled the choices: PhotoMatch's code, unchanged.
- **`src/library/Splitter.tsx`:** PhotoMatch's at `31ff2ae`. A side panel's edge, an 8-point band over the line, dragged to resize the panel, one layout a frame; a double click for the usual width; ←, →, Home, End and Enter from the keyboard, as W3C's window splitter.
- **`src/library/panels.ts`:** PhotoMatch's. Each panel's least, most and usual width, and `layOut`, which narrows both panels as the window does, then hides the one that gives way, the photos keeping 320 points.
- **`src/library/FolderPath.tsx`:** PhotoMatch's. As much of the open folder's path's end as fits, cut at a folder's edge, the whole path on hover.
- **`library.css`:** PhotoMatch's `.splitter` and `.folder-path`, inside `pu-library`. `.folder-path` gains `white-space: nowrap`, which PhotoMatch's bar gave it.
- **The site:** the Library panels page shows a panel with its edge, and a bar with a long path.
- **`scripts/panels.test.mjs`:** 1 test: the widths as the window narrows, the edge's place and values, the path's title.
- **The checks:** `npm run check` passes, and `npm test`, 18 tests, passes. `npm run make`: `dist/` 264,407 bytes, 79,283 gzipped. The edge wasn't dragged on screen here; PhotoDev's self-check drags it.

## Step 5.7: a panel's edge at the bottom

On 2026-12-17, for PhotoDev: the owner asked to resize its strip of photos under the photo, "like how we do with vertical panels". PhotoMatch has no panel at the bottom, so its `Splitter` has no such side. By record 0014's rules, the change PhotoDev needs is made here, as step 5.4 gave the panel's button its bottom side.
- **`src/library/Splitter.tsx`:** `side: "bottom"`. The line goes across the top of a panel at the photos' foot, `at` points from the bottom, and is dragged up and down. ↑ grows the panel and ↓ shrinks it. Its separator says `aria-orientation="horizontal"`, and its tip says "the usual height". The left and right sides are PhotoMatch's, as they were.
- **`library.css`:** `.splitter.bottom`, 8 points high across the panel, with a row-resize pointer, and the accent line across it on hover and focus.
- **The site:** the Library panels page shows a strip under a photo with its edge.
- **`scripts/panels.test.mjs`:** the frame's test renders the bottom edge too: its orientation, its place 4 points under the line, and its tip.
- **The checks:** `npm run check` passes, and `npm test`, 18 tests, passes. `npm run make`: `dist/` 265,441 bytes, 79,571 gzipped. The edge wasn't dragged on screen here; PhotoDev's self-check drags it.

## Step 5.8: bursts and the help panels

On 2026-12-17, for PhotoDev's plan step 2.13d. The owner picked "photo-ui, shared" for PhotoMatch's bursts model and its Keys panel, so that both apps share them, by record 0014's rules.
- **`src/library/bursts.ts`:** PhotoMatch's at `31ff2ae`, unchanged but for its import. It finds one camera's frames, in one folder and one file type, each within a gap of the one before. The milliseconds decide where both frames have them; otherwise the camera's continuous drive mode does. It also gathers each burst's frames in the grid's order, picks the cover a closed burst shows, and lists the runs.
- **`src/library/types.ts`:** `PhotoInfo` gains `serial` and `drive`, both optional, as PhotoMatch's own type has them.
- **`src/library/KeysPanel.tsx`:** PhotoMatch's layout for Help → Keyboard Shortcuts. The sections go down the left, and ↑ and ↓ move between them. Each app gives its own keys as `sections`, so PhotoMatch's own list stays in PhotoMatch.
- **`src/library/WelcomePanel.tsx`:** the welcome's frame: its dialog, its title, and its foot with the Close button. Each app's words are its children.
- **`library.css`:** PhotoMatch's rules for those panels, from its `App.css`: Settings' layout, `kbd`, the keys' rows and notes, and the welcome's. The frames carry `pu-library`, as Rename's does.
- **The site:** the Library panels page opens both panels.
- **`scripts/panels.test.mjs`:** 1 test. It finds the bursts of five made-up frames: three that join, one five seconds on, and one from a second body of the same model. It also checks they're gathered, closed to their picked cover, and opened.
- **The checks:** `npm run check` passes, and `npm test`, 19 tests, passes. `npm run make`: `dist/` 283,783 bytes, 86,204 gzipped. The panels weren't opened on screen here; PhotoDev's self-check opens them.

## Step 5.9: two icons for turning a photo

On 2026-12-17, for PhotoDev's plan step 2.13g. The owner took PhotoDev's turn buttons in its crop panel for an undo: they drew `rotate-ccw` and `rotate-cw`, the arrows its sections' Reset draws too.
- **`icons/lucide/`:** `rotate-ccw-square.svg` and `rotate-cw-square.svg`, a square with an arrow round its corner, copied unchanged from the npm package `lucide-static` 1.82.0, the version of the others, under ISC. Its `rotate-ccw.svg` is the same, byte for byte, as the copy here. The package's SHA-256 was `4aac939c…a58405a`.
- **The site:** the Icons page lists them by itself.
- **The checks:** `npm run check` passes, and `npm test`, 19 tests, passes, the icons' test counting 47. `npm run make`: `dist/` 284,745 bytes, 86,354 gzipped.

## Steps 3.1 and 3.2: an editor's slider, coloured grooves and swatches

On 2026-12-18, for PhotoDev's plan step 2.14, by record 0015, the owner's picks of that day: "React Aria's", "Click the number" and "What PhotoDev shows".
- **`src/EditSlider.tsx`:** `EditSlider`, on React Aria's `Slider`.
  - **The look:** the name on the left, the value on the right, and a 2-pixel groove under them, with a 14-pixel ring for the handle and a fill from the slider's zero. The zero is the middle for a slider that goes both ways, the left end for one that starts at nothing, or a value the app gives.
  - **A coloured groove:** `track`, a CSS background, in place of the fill.
  - **The keys:** React Aria's. An arrow moves a step; Shift with an arrow, or Page Up and Page Down, a tenth of the range; Home and End go to the ends.
  - **Its own:**
    - the value is a button: a click opens a field to type in, and a drag across it moves the value;
    - a double-click on the name or the groove calls `onReset`;
    - Option, or Alt, held while dragging the handle or the value, moves it a tenth as far.
  - **Typed values:** by default, the first number in the text is read, with a minus sign or a decimal comma, kept within the range and snapped to the step. An app's own `parse`, such as Temp's kelvin to its position, is kept within the range only.
  - **Exported with it:** `stepValue` and `typedNumber`, which it uses.
- **`src/Swatch.tsx`:** `Swatch`, a dot or a small square of any CSS colour, a token's too. It's hidden from screen readers beside a name that says the colour; given `name`, it's read alone.
- **`controls.css`:** `pu-edit-slider…` and `pu-swatch`, from the tokens. The track is inset by half the handle, so that the handle stays whole at either end. A fill from the left end starts at the groove's own end, 7 px before the track's: the site's first drawing showed Sharpening's fill starting short of it.
- **What React Aria does with Option,** read in its 1.22.1 code (`useSliderThumb.mjs`, `useSlider.mjs`, `useMove.mjs`): a press on the groove with Option, Ctrl or ⌘ held is ignored, so it doesn't jump the handle. A drag of the handle that starts with Option held still moves.
- **The site:** an Editing section. Its "Sliders and swatches" page shows Exposure, Contrast and Highlights; Temp and Tint coloured; a colour's hue and luminance with its swatch; a turned-off slider; and swatches, in each palette. The colour picker is listed as planned, in step 3.3.
- **`scripts/editing.test.mjs`:** 4 tests:
  - the steps and their decimals;
  - a typed text read;
  - the slider's name, its value as a button, and its fill from the middle, from the left end and from a zero given;
  - a coloured groove without a fill, a swatch hidden beside its name and named alone, and a turned-off slider.
- **The checks:**
  - `npm run check` passes, and `npm test`, 23 tests, passes.
  - `npm run make`: `dist/` 300,192 bytes, 91,658 gzipped, up from 284,745 and 86,354.
  - Drawn in WebKit by `scripts/snapshot.swift`: the Editing page, dark and light.
- **In a browser:** PhotoDev's photo self-check, on the owner's Mac, an M3, on 2026-12-18, drives the slider in its release app:
  - ten → on Exposure's handle moved it +0.10 EV;
  - ⇧→ moved it +1.00 EV, and Page Down brought it back;
  - "+0,5 EV" typed gave 0.5, and Esc dropped a typed 3;
  - Temp typed as 4800 gave 4800 K;
  - 60 points across the value moved it +2.69 EV, and +0.27 with Option;
  - 40 points of the handle moved it +1.79 EV, and +0.18 with Option;
  - a double-click on the name put it back to 0.

  How long a change takes to reach the screen is in PhotoDev's notes, its step 2.14.

## The popovers' theme

On 2026-11-27, from the owner's look at the live site: a dropdown's list opened in the page's theme, not its panel's, bright orange in a green Paper panel. React Aria opens popovers in `<body>`, outside the element that sets `data-theme`. `PopoverContainer` says where they open; `Select` and `ComboBox` use it (`UNSTABLE_portalContainer`, 1.22.1), and the site gives each theme's panel its own. An app with one theme needs nothing. Not tried in a browser by me: the snapshot tool can't click.

## One selected colour

On 2026-11-27, from the owner's look at the live site: "only buttons are ok" on colours. The controls drew a selection three ways, the solid accent (switch, checkbox, radio, an open list's row), the soft accent (a tree row) and grey (segmented choices, toggles). Now one rule: a setting on or off, and a button the first choice, take the solid `accent`; the item or choice that is the current one in a set or list takes the soft `selected` tint, with an `accent` edge on a button. Changed: a list's focused row, toggles, segmented choices, apart or joined.

## The hidden input kept in its row

On 2026-11-28, from the owner: in PhotoMatch, ticking a box at the foot of the scrolled Tools panel moved the whole page up, the grid cut, until the app was opened again. React Aria hides a checkbox's, a switch's and a radio's real input with `position: absolute` (its `VisuallyHidden`, 1.22.1); with no positioned control around it, the input sat outside its row, and the browser scrolled the page to it when a click gave it the focus. `.pu-checkbox`, `.pu-switch` and `.pu-radio` are `position: relative` now. PhotoMatch's self-check reproduced it, the page's body scrolled 523 px, and passes with it.

## Commands

```sh
npm install         # once, and after a dependency changes
npm run dev         # the site, at http://localhost:5180
npm run check       # type-check the package and the site
npm test            # the token and icon scripts' tests
npm run make        # build dist/, to commit with the change; fails under 4.5:1 contrast
```
