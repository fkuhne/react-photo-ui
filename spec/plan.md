# Plan

The work, as small steps in order. Each step names the decision records it depends on or will create; see the [decision index](decisions/README.md). Each step ends in a few small commits.

**How we work through it**
- One step at a time. Before a step with design choices, the agent lays out the options, the evidence and a recommendation; the owner picks.
- A new decision gets its record first, in its own commit. A Proposed record becomes Accepted in the commit that implements it.
- Guesses go into the matching record's "Assumptions to verify", ticked with evidence once checked.
- Tick the step here in the commit that finishes it.

**What a step leaves behind.** A step that measures something writes down the number, the command that produced it, and the settings and machine it ran on, in `docs/`. A number that lives only in a terminal is lost.

## Phase 0: The spec

- [x] 0.1 The product spec, the requirements, this plan and the first records ([0001](decisions/0001-work-from-a-spec-and-record-every-decision.md) to [0007](decisions/0007-shared-controls-each-app-its-own-palette.md)). Also a first pass of the notes: today's styles, the platforms' guidelines, and the libraries, icon sets and token tools compared, measured on 2026-11-27 ([`docs/foundations.md`](../docs/foundations.md)).
- [x] 0.2 The owner reviews the spec, the records and the notes, and the first commit is made: the public GitHub repository `fkuhne/react-photo-ui`, with its two licence files ([0003](decisions/0003-open-from-the-start-under-mit-or-apache-2-0.md)).

  Done on 2026-11-27 ([0003](decisions/0003-open-from-the-start-under-mit-or-apache-2-0.md) accepted): the owner read the spec and the README and said "go ahead"; the first commit, and the repository created public on GitHub.

## Phase 1: The foundations

PhotoMatch's plan step 2.86.

- [x] 1.1 The package: `photo-ui`, not published on npm, in TypeScript 6.0.3, React 19.3.1 as the apps', Vite 8.3.5, and React Aria Components 1.22.1, each pinned; built into `dist/`, committed, with no install scripts; and the gallery page, `npm run dev` ([0002](decisions/0002-one-package-of-tokens-icons-and-controls-in-its-own-repository-pinned-by-each-app.md), [0004](decisions/0004-the-controls-built-on-react-aria-components.md)). Measures the built files' size.

  Done on 2026-11-27: `package.json`, the two TypeScript settings, `src/index.ts`, `scripts/make.mjs`, the gallery page and `dist/`; the build named `make`, as npm runs a git dependency's `build` or `prepare` on install. 447 bytes built; 6.2 KB packed for an app, the licences and `dist/`; the gallery page served and built. See [`docs/package.md`](../docs/package.md#step-11-the-package).
- [x] 1.2 The tokens: Graphite, dark and light, from PhotoMatch's record 0070, in the W3C format; the script that writes them as CSS variables, and prints each pair of text and background with its contrast; on the gallery page ([0006](decisions/0006-tokens-in-the-w3c-format-made-into-css-variables-by-a-script-of-our-own.md), [0007](decisions/0007-shared-controls-each-app-its-own-palette.md)).

  Done on 2026-11-27 ([0006](decisions/0006-tokens-in-the-w3c-format-made-into-css-variables-by-a-script-of-our-own.md) and [0007](decisions/0007-shared-controls-each-app-its-own-palette.md) accepted): `tokens/`, the palette, the shared sizes, Graphite dark and light and a draft of PhotoBook's palette, tied by a resolver; `scripts/tokens.mjs` and its 5 tests; `dist/tokens.css`, 1 KB gzipped; the gallery page showing each theme. 57 pairs of text checked, all 4.5:1 or more; PhotoBook's own quieter text on its stage found at 4.39:1. See [`docs/package.md`](../docs/package.md#step-12-the-tokens).
- [x] 1.3 The icons: the Lucide icons PhotoMatch uses, copied as SVG files with Lucide's licence; an `Icon` component with Graphite's line width; on the gallery page ([0005](decisions/0005-lucide-s-icons-those-used-copied-as-svg-files.md)).

  Done on 2026-11-27 ([0005](decisions/0005-lucide-s-icons-those-used-copied-as-svg-files.md) accepted): 39 of Lucide's icons, 1.82.0, in `icons/lucide/` with its licence; `scripts/icons.mjs`, which lets only shapes and their geometry through, and its 4 tests; `Icon`, its line `--pu-icon-stroke` wide at any size; Lucide's licence beside the built files. See [`docs/package.md`](../docs/package.md#step-13-the-icons).
- [x] 1.4 A site to browse the design system, from the owner on 2026-11-27, "I want react-photo-ui repo to have some kind of UI to navigate through the design system and its components": the overview, the foundations, the icons and each family of controls, down the left; a search and the theme along the top; each page in every theme ([0008](decisions/0008-a-site-of-its-own-to-browse-the-design-system.md)).

  Done on 2026-11-27 ([0008](decisions/0008-a-site-of-its-own-to-browse-the-design-system.md) accepted): `gallery/`, its pages reading the built tokens, contrast and icons; drawn in WebKit, dark, light and paper, by `scripts/snapshot.swift`. At the owner's word, published on GitHub Pages by `scripts/publish-site.sh`, at <https://fkuhne.github.io/react-photo-ui/> ([0009](decisions/0009-the-site-on-github-pages-published-by-hand.md)). See [`docs/package.md`](../docs/package.md#step-14-the-site).
- [x] 1.5 PhotoMatch takes it, by its git URL over HTTPS pinned to a commit, its tokens' CSS loaded and nothing yet changed in its look; PhotoMatch's tests and self-check pass (PhotoMatch's record 0071).


  Done on 2026-11-27 ([0002](decisions/0002-one-package-of-tokens-icons-and-controls-in-its-own-repository-pinned-by-each-app.md) accepted): PhotoMatch takes `photo-ui` at `52226ac`, `tokens.css` loaded and its look unchanged, its JavaScript the same size, its CSS 656 bytes larger gzipped; its self-check passing on one folder; its notices listing the package, what it brings and Lucide's licence. PhotoMatch's plan step 2.86 and record 0071. See [`docs/package.md`](../docs/package.md#step-15-photomatch-takes-it).

- [x] 1.6 What PhotoMatch's styles need of the tokens, from its plan step 2.87, the owner's picks of 2026-11-27: two more type sizes, `heading` 15 px and `display` 20 px; space 24 and 32; a round corner, `radius.full`; and four purposes, `backdrop`, `on-photo`, `scrim` and `scrim-soft`, and `error`, checked at 4.5:1 ([0010](decisions/0010-two-more-type-sizes-space-24-and-32-a-round-corner-and-colours-for-photos-and-errors.md)).

  Done on 2026-11-27: Graphite light's error red is `#b12424`, as PhotoMatch's own `#c62828` is 3.88:1 on its canvas; 69 pairs of text checked, all 4.5:1 or more. See [`docs/package.md`](../docs/package.md#step-16-what-photomatchs-styles-need).

## Phase 2: The controls

PhotoMatch's plan step 2.88. Each family on its page of the site, in every theme, its keys checked, then taken by PhotoMatch with its self-check. *Design choices.*

- [x] 2.1 Buttons and the dropdown, the most seen first, PhotoMatch's order of 2026-11-27: the accented, the plain, the quiet and the icon-only button, turned off too; the dropdown and its list.

  Done on 2026-11-27 ([0004](decisions/0004-the-controls-built-on-react-aria-components.md) accepted): `Button` and `Select` on React Aria's, drawn by `controls.css` from the tokens and React Aria's data attributes alone; on the site's Buttons and Fields pages, in each palette. PhotoMatch takes them in its step 2.88, its self-check passing. See [`docs/package.md`](../docs/package.md#step-21-buttons-and-the-dropdown).
- [x] 2.2 Fields: a text field and a field that suggests as one types.

  Done on 2026-11-27: `Field`, React Aria's `Input`, 24 px high, the accent's edge while typed in, the error's while invalid. The field that suggests as one types keeps PhotoMatch's own behaviour for now, drawn with the design system's field, popover and list rows; on React Aria's `ComboBox` in step 2.6. See [`docs/package.md`](../docs/package.md#step-22-the-text-field).
- [x] 2.3 Segmented choices, sliders and switches.

  Done on 2026-11-27 ([0011](decisions/0011-a-knob-colour-for-switches-and-sliders.md) accepted): `ToggleButton`, `Segmented`, joined or apart, `Switch`, `Checkbox`, `RadioGroup` and `Slider`, its value in a box beside it, on React Aria's; a switch where a setting takes effect at once, as Microsoft's guidelines ask, a checkbox for any of a list, as both Apple's and Microsoft's do. On the site's Choices page. See [`docs/package.md`](../docs/package.md#step-23-the-choices).
- [x] 2.4 Popovers, menus, tooltips, dialogs and messages.

  Done on 2026-11-27: `Dialog` and `DialogTitle`, on React Aria's `ModalOverlay`, `Modal` and `Dialog`, focus kept inside while open, a click on the scrim closing it, Esc too unless the app's keys handle it (`isKeyboardDismissDisabled`); the message, `.pu-message`, a popover with its words and an action; the popover from step 2.1. The menus stay each system's (PhotoMatch's record 0075), and the tooltips too (its record 0074). On the site's Popovers page. See [`docs/package.md`](../docs/package.md#step-24-dialogs-and-messages).
- [x] 2.5 Panels, lists, the folder tree and the tags field.

  Done on 2026-11-27, drawn: the lists with the design system's checkboxes (step 2.3); the folder tree's rows, the tags field's chips and the panels' headers on the tokens, PhotoMatch's own behaviour kept, the self-check covering their keys, their right clicks and the photos dropped on folders.
- [x] 2.6 The folder tree, the field that suggests as one types and the tags field on React Aria's `Tree`, `ComboBox` and `TagGroup`, each keeping PhotoMatch's keys, its right clicks and its drops, and its self-check passing.

  Done on 2026-11-27 ([0012](decisions/0012-an-app-s-tree-keeps-its-behaviour-the-design-system-draws-its-rows.md) accepted): `ComboBox`, React Aria's, the app holding its text and suggestions, its own button kept out of the combo box's; `Tags`, on `TagGroup`, a chip acting on a click and its × removing it; a tree's rows, `.pu-tree-row` and its parts, the tree's behaviour its app's. On the site's Panels page. See [`docs/package.md`](../docs/package.md#step-26-the-suggesting-field-tags-and-a-trees-rows).

Version 1 is done when PhotoMatch's controls are all the design system's: drawn by it after step 2.5, built on it after 2.6, the folder tree's behaviour its own (record 0012).

## Phase 3: PhotoDev's controls

From the owner on 2026-11-27: "we should also expand the current design system to other components also, like sliders, color pickers, color sliders/spheres, I mean, the type of component that will be used in PhotoDev (a photo editor). but this is low priority, let's try get PhotoMatch done first, for its basic version". After version 1. *Design choices.*

- [x] 3.1 An editor's sliders: a value beside each, typed or dragged, a double click back to its default, fine steps with a key held. For PhotoDev's plan step 2.14, from the owner on 2026-12-15. [0015](decisions/0015-an-editor-s-slider-on-react-aria-s-its-value-typed-or-dragged-coloured-grooves-and-swatches-first.md): `EditSlider`, on React Aria's `Slider`; a click on the value to type it, a drag across it to move it; Option or Alt for fine moves.
- [x] 3.2 Colour, what PhotoDev shows: coloured grooves, such as Temp's and a colour's in the mixer, and swatches. [0015](decisions/0015-an-editor-s-slider-on-react-aria-s-its-value-typed-or-dragged-coloured-grooves-and-swatches-first.md): the groove a background the app gives; `Swatch`, any CSS colour, a token's too. The owner's pick of 2026-12-18, "What PhotoDev shows".

  3.1 and 3.2 done on 2026-12-18 ([0015](decisions/0015-an-editor-s-slider-on-react-aria-s-its-value-typed-or-dragged-coloured-grooves-and-swatches-first.md) accepted): `EditSlider` and `Swatch`, their styles in `controls.css`, the site's Editing page, 4 tests; PhotoDev's photo self-check drives the slider's keys, typing and drags, with and without Option. See [`docs/package.md`](../docs/package.md#steps-31-and-32-an-editors-slider-coloured-grooves-and-swatches).
- [ ] 3.3 Colour, the rest: a picker, a colour area and wheel, and colour fields, on React Aria's colour components (`ColorPicker`, `ColorArea`, `ColorWheel`, `ColorField`, `ColorSwatchPicker`, in 1.22.1), when an app needs them, such as for colour grading. Split from 3.2 on 2026-12-18 (record 0015).

## Phase 4: PhotoExif's controls

From the owner on 2026-12-03, for PhotoExif, the owner's fourth photo app, which edits photos' details: "don't forget to use react-photo-ui. feel free to create new components there, as well".

- [x] 4.1 A panel's sections that fold, and labelled values, a value that differs between photos shown as such, for PhotoExif's details panel.

  Done on 2026-12-03 ([0013](decisions/0013-a-panel-s-section-on-react-aria-s-disclosure-and-labelled-values-a-mixed-value-shown-as-such.md)): `Section`, on React Aria's `Disclosure`; `Properties` and `Property`, a description list. On the site's Panels page. See [`docs/package.md`](../docs/package.md#step-41-a-panels-sections-and-labelled-values).

## Phase 5: The library's panels, shared

From the owner on 2026-12-15, in PhotoDev's work, asked whether the panels both apps use should be copied again or moved here: "y" to moving them here. PhotoMatch's code at its commit `342e5af`, made to take the apps' data through its own types and callbacks. *Design choices.*

- [x] 5.1 The library's model: the types a photo's entry and details take, and the filters, the sorts and the groups, in TypeScript, with tests.

  Done on 2026-12-15 ([0014](decisions/0014-the-library-s-panels-photomatch-s-code-the-apps-data-through-our-own-types.md)): PhotoMatch's model in `src/library/`, our own types, 3 tests. See [`docs/package.md`](../docs/package.md#step-51-the-librarys-model).
- [x] 5.2 The panels: Sort and Group, Filters, Tags and Folders, with the pick, star and label marks, and the field that suggests as one types; on the site.

  Done on 2026-12-15 ([0014](decisions/0014-the-library-s-panels-photomatch-s-code-the-apps-data-through-our-own-types.md)): PhotoMatch's six panels in `src/library/`, the app's folders, tag menu and key as props; their styles in `photo-ui/library.css`, inside `pu-library`; the site's Library panels page; 3 tests. See [`docs/package.md`](../docs/package.md#step-52-the-librarys-panels).
- [x] 5.3 PhotoDev takes them, in place of its copies (its plan step 2.13b); PhotoMatch moves to them in its own work.

  Done on 2026-12-17 for PhotoDev, at `142b983`: its seven copies deleted, Sort with Group By, Tags and Filters in its side panel inside `pu-library`, its folder self-check tagging, renaming and undoing through them. See [`docs/package.md`](../docs/package.md#step-53-photodev-takes-them). PhotoMatch's move is its own work, and record 0014's one assumption waits for it.
- [x] 5.4 A panel's button: PhotoMatch's, a window drawn with the panel's part filled while it shows, on the left or the right, and on the bottom, new, for PhotoDev's strip of photos, which the owner asked to close on 2026-12-17.

  Done on 2026-12-17: `PanelButton`, its styles in `controls.css`, on the site's Panels page, 1 test. See [`docs/package.md`](../docs/package.md#step-54-a-panels-button).
- [x] 5.5 The rename panel: PhotoMatch's File → Rename…, one photo by its name or many by a pattern, the app checking the names; for PhotoDev's plan step 2.13c (its record 0044).

  Done on 2026-12-17, by record 0014's rules, which settled its choices: `RenamePanel` and `naming.ts`, PhotoMatch's, the core's two calls the app's callbacks; its styles in `library.css`; on the site's Library panels page; 1 test. See [`docs/package.md`](../docs/package.md#step-55-the-rename-panel).
- [x] 5.6 The window's frame: PhotoMatch's side panel's edge, its panels' widths, and the open folder's path at the window's foot; for PhotoDev's plan step 2.13e, its library laid out as PhotoMatch's, the owner's word of 2026-12-17.

  Done on 2026-12-17, by record 0014's rules: `Splitter`, `FolderPath` and `panels.ts`, PhotoMatch's at `31ff2ae`, unchanged; their styles in `library.css`; on the site's Library panels page; 1 test. See [`docs/package.md`](../docs/package.md#step-56-the-windows-frame).
- [x] 5.7 A panel's edge at the bottom: `Splitter`'s line across the top of a panel at the photos' foot, dragged up and down, for PhotoDev's strip of photos, which the owner asked to resize on 2026-12-17, as the side panels are.

  Done on 2026-12-17, by record 0014's rules, as step 5.4's bottom side of the panel's button: `side: "bottom"`, its style in `library.css`, on the site's Library panels page; the frame's test checks it. See [`docs/package.md`](../docs/package.md#step-57-a-panels-edge-at-the-bottom).
- [x] 5.8 Bursts and the help panels: PhotoMatch's bursts model, its Keyboard Shortcuts panel with each app's keys, and its welcome's frame, for PhotoDev's plan step 2.13d, the owner's pick of 2026-12-17 ("photo-ui, shared").

  Done on 2026-12-17, by record 0014's rules: `bursts.ts`, PhotoMatch's at `31ff2ae`, unchanged but for its import, with `serial` and `drive` in `PhotoInfo`; `KeysPanel`, its layout, the keys given as `sections`; `WelcomePanel`, its frame, the words given as children; their styles in `library.css`; on the site's Library panels page; 1 test. See [`docs/package.md`](../docs/package.md#step-58-bursts-and-the-help-panels).
- [x] 5.9 Two icons for turning a photo: Lucide's square with an arrow round it, left and right, for PhotoDev's crop panel, whose turn buttons the owner took for an undo on 2026-12-17, as they had the reset's arrow (its plan step 2.13g).

  Done on 2026-12-17, by record 0005's rules: `rotate-ccw-square` and `rotate-cw-square`, copied unchanged from `lucide-static` 1.82.0, the version of the others; on the site's Icons page by themselves; the icons' test counts 47. See [`docs/package.md`](../docs/package.md#step-59-two-icons-for-turning-a-photo).
