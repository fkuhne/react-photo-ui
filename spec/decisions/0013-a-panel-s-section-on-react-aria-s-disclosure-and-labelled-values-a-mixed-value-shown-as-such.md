# 0013. A panel's section on React Aria's Disclosure, and labelled values, a mixed value shown as such

- Status: Accepted
- Date: 2026-12-03

## Context

PhotoExif, the owner's fourth photo app, edits photos' details. Its window is PhotoMatch's, with a panel on the right that lists a photo's details, or several photos', in sections: time, place, camera and lens, description, and every field (PhotoExif's record 0011). The owner, on 2026-12-03: "don't forget to use react-photo-ui. feel free to create new components there, as well".

PhotoMatch's Tools panel folds its sections with a button of its own (its `SidePanel.tsx`, `PanelSection`); PhotoDev has a `Section.tsx` of its own. The design system has neither, nor a list of labels and values.

React Aria Components 1.22.1 has `Disclosure` and `DisclosurePanel`: "A disclosure is a collapsible section of content. It is composed of a a header with a heading and trigger button, and a panel that contains the content"; its state is on `data-expanded`, its trigger a `Button` with `slot="trigger"` (its `Disclosure.d.ts`, read on 2026-12-03).

## Decision

**`Section`, a panel's section that folds, on React Aria's `Disclosure`:** a header holding a `Heading` and its trigger `Button`, a chevron from Lucide's `chevron-down` that turns as the section folds, and the section's name; room at the header's right for an app's buttons, outside the trigger; a summary under the header, shown folded or not; the content in `DisclosurePanel`. Open or folded as the app holds it, or as it starts. Drawn by `.pu-section` and its parts, on the tokens.

**`Properties` and `Property`, labelled values:** HTML's own description list, `dl`, `dt` and `dd`, as nothing in it is pressed: the labels in a quiet column, each value selectable as text. A value that differs between the items selected, `mixed`, shows "Several values", or the app's words, in quiet italics; a `note` sits under a value; a `warning` says, with Lucide's `triangle-alert`, when a value needs a look. Drawn by `.pu-properties` and `.pu-property` and its parts.

Both on the site's Panels page, in every theme.

## Alternatives considered

| Option | Why we didn't choose it |
|---|---|
| PhotoMatch's `PanelSection` moved here as it is | Its own button and `aria-expanded`, where React Aria's disclosure gives the heading, the keys and the state, as record 0004 has every control |
| A table for the labelled values | A list of names and values is what a description list is; a table adds rows and cells a screen reader announces for nothing |
| Each app's own sections and lists | The same panel three times, drifting, which the design system exists to end |

## Consequences

- **PhotoExif's details panel is built on them;** PhotoMatch's Tools panel and PhotoDev's sections can move to `Section` when they're next changed.
- **Two more parts on the site,** and in `dist/`.

## Assumptions to verify

- [x] Both build, type-check, and show on the site in every theme: on 2026-12-03, `npm run make`, `npm run check` and `npm test` pass; the Panels page drawn in Graphite dark and light by `scripts/snapshot.swift` (`docs/package.md`).
- [ ] PhotoExif's details panel reads right with them: PhotoExif's step 1.2a.

## Sources

- The owner, on 2026-12-03, quoted above; PhotoExif's record 0011.
- React Aria Components 1.22.1, `dist/types/src/Disclosure.d.ts`; PhotoMatch's `app/src/SidePanel.tsx`.
