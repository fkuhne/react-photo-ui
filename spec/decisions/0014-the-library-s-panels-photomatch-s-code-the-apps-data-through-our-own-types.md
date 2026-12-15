# 0014. The library's panels: PhotoMatch's code, the apps' data through our own types

- Status: Accepted
- Date: 2026-12-15

## Context

PhotoDev copied PhotoMatch's library panels in November, and by 2026-12-15 the copies had drifted:
- **The filter panel** differed on 186 lines;
- **the side panel** on 107;
- **`filters.ts`** on 101.

Asked whether to copy them again or move them here, the owner answered "y" to moving them here, on 2026-12-15, in PhotoDev's work (plan phase 5).

PhotoMatch's code at its commit `342e5af`, read on 2026-12-15:
- **The model,** about 740 lines: `filters.ts`, `sorting.ts`, `grouping.ts` and `format.ts`.
- **The panels,** about 1,100 lines: `FilterPanel.tsx`, `SidePanel.tsx`, `TagsPanel.tsx`, `FoldersPanel.tsx`, `ComboField.tsx` and `RatingMarks.tsx`.

They read PhotoMatch's own types, `PhotoEntry` and `PhotoInfo`, from its `api.ts`. They also call into it:
- PhotoMatch's core, for a folder's subfolders;
- its native right-click menu, for a tag;
- a small helper of its own, for focus.

PhotoDev's details carry the same field names, as both come from `rust-photo-library`. Its folder entries don't yet carry a name, a folder or tags.

## Decision

- **The code is PhotoMatch's,** copied unchanged but for its imports, each file saying so at its top, under `src/library/`. A change one app needs is made here, then each app's pin moves.
- **The data comes through the design system's own types** ([`src/library/types.ts`](../../src/library/types.ts)):
  - **`PhotoEntry`:** a photo's name, folder, rating, companion and tags.
  - **`PhotoInfo`:** its camera, lens, time, exposure and size, and its position and place, which an app may leave out.

  The fields are the ones the model reads, under PhotoMatch's names, so PhotoMatch's own types pass as they are. PhotoDev fills them from its core.
- **What's an app's own comes in as a callback or a value:**
  - a folder's subfolders, a promise from the app, `loadSubfolders`;
  - a tag's right-click menu, the app's native one, `onTagMenu`; without it, a tag has no menu;
  - the key named in a tooltip, such as Open Folder's, `openKey`.

  The focus helpers come along, as they're the panels' own.
- **The model's exports keep their names,** but for grouping's `Section`, exported as `PhotoSection`, since `Section` is the panel's folding section.
- **Their styles,** PhotoMatch's rules for them, are `photo-ui/library.css`, loaded after the controls'. Each applies inside an element of class `pu-library` only, written `:where(.pu-library) …`: the rules' plain names, such as `.muted` and `.field`, reach nothing else in an app, and `:where()` adds no weight, so an app's own rule still wins over one of them.
- **Its tests** run on the built `dist/`, with a resolve hook for the tests alone. `dist/` writes its imports without an extension, as the apps' bundlers take them, which Node's own loader doesn't.

## Alternatives considered

| Option | Why we didn't choose it |
|---|---|
| Copy into PhotoDev again | The copies would drift again: the problem this repository was made to end ([`spec/product.md`](../product.md)). |
| Rewrite the panels here, from scratch | PhotoMatch's are the ones its self-check and its photographer have proven. Copying them unchanged keeps that. |
| The filters, sorts and groups in `rust-photo-library`, as commands | A move of PhotoMatch's interface logic into its core, a larger change for PhotoMatch than this. The panels would still need the model in the page, to count and filter as the photographer clicks. |
| The apps' `api.ts` types imported here | The design system would depend on an app's code. |
| The styles' classes renamed `pu-…`, as the controls' are | Every class PhotoMatch's code, its self-check and its own CSS name would change with them, a larger change than the move, and away from "copied unchanged". |
| The styles unscoped | `.muted`, `.small`, `.field`, `.stars` and `.clear` are plain names that another app, PhotoBook among them, may use for its own. |

## Consequences

- **PhotoDev's list command** gains a photo's name, folder and tags, so its entries fill `PhotoEntry` (its plan step 2.13b).
- **PhotoMatch moves to them in its own work.** Its own files are left as they are until then, so the two copies can drift until it moves.
- **The Map's area filter** comes along in the model. PhotoDev, which has no Map, never sets it.

## Assumptions to verify

- [ ] PhotoMatch's self-check passes on the shared panels once it moves to them.

## Sources

- PhotoMatch's `app/src/` at `342e5af`, read on 2026-12-15.
- PhotoDev's diff against it, on 2026-12-15: 186, 107 and 101 lines.
- Our own tests: [`docs/package.md`](../../docs/package.md), steps 5.1 and 5.2.
