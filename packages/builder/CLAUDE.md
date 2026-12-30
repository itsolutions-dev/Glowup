# packages/builder — the layout builder

Spec: `docs/superpowers/specs/2026-10-26-layout-editor-design.md`. What an app sees is in the package's `README.md`: keep it true
when the API or a behaviour changes.

- **Sits on top of the library, the charts and the pivot.** It may import `@its/glowup-ui`, `@its/glowup-charts` and
  `@its/glowup-pivot`, **by package name only** (the chart is registered in `src/glowup/charts.ts`, the pivot grid in
  `src/glowup/pivot.tsx`). It imports neither the playground, nor `@its/glowup-device`, `@its/glowup-notifications` or `pdf`,
  and nothing below it imports it. ESLint does not enforce this yet (it is not in
  `ADDON_PACKAGES`): keep to it by hand.
- **Knows no app.** No app's entities, routes or words in here: what a binding, an action or a library widget means is the
  app's, through `BuilderHost`. The editor's words come through `labels` (`EditorLabels`): `ITALIAN_LABELS` is the default,
  `ENGLISH_LABELS` the English set, and a new word goes into both, never into a component. The manifest's names and prop labels are translated in `editor/italian.ts`: a new component or prop gets its line there.
- **Colours are roles, never values.** The document holds `{ role, variant }` only (a prop, a rule); `colorForProp` turns it into
  a role's name or the theme's colour when a node is drawn. Every style value comes from the theme's tokens.
- **The generated JSON is never edited by hand.** `src/glowup/props.generated.json` (the Glowup components' prop descriptors)
  and `src/glowup/docgen.json` (the library's prop tables) are written by `npm run gen:props -w @its/glowup-builder`, from the
  playground's catalogue registry and docgen: run it after `npm run docgen -w @its/glowup-playground` or after editing the
  registry. Prettier ignores them and CI regenerates them and fails on a diff.
- **The core is pure.** `src/core/` holds the document, the operations, the placement engine, the history, the checker and
  the importer: no React, no React Native. **Operations never mutate their input**, and return the same document when they
  refuse, so the caller can tell; the tests deep-freeze the input and run `checkDocument` after every operation
  (`operations.test.ts`). Every structural edit places a node through `placeIn`, where the grid's flags are kept: `auto`
  always, `fill` only with nothing under it in its columns (`isLastDown`, which `checkDocument` and the importer apply too):
  several fills share a grid while their columns do not overlap, as `GridLayout` draws them.
- **A view hands a hidden node's cells back.** `LayoutView` does not draw a node the host hides, an action is not available, or
  whose `hasContent` says it has nothing, nor a container none of whose children is drawn; `reclaimHidden` (pure) gives a fixed
  one's cells to its neighbours (down by default, across for a cell with `yieldTo: "left"`), a hidden `auto` one measures 0 dp in `GridLayout`. The canvas draws every node and never asks.
  Its boxes are `settleGridPixels`' (`editor/settled.ts`), the measured heights kept in dp.
- **The importer keeps what a document says.** `parseLayout`/`migrateDocument` rebuild every node, but carry bound texts,
  rules, `float`, `auto`, `fill` and `yieldTo`, and a `$bind`, `$action` or `{ role }` on any prop; a field added to the document needs
  its line there, and the version 2 round trip in `migrate.test.ts` holds it.
- **What floats has no cell.** An entry with `floating: true` (`FAB`, `SpeedDial`) is created with a `float`, refused by `canPlace`
  in a flow container, given a float by the importer when it has none, and `checkDocument` reports one without a `float`.
- **Actions held inside a prop** (`PageHeader`'s list, the speed dial's) are not `resolveProps`' business, which hides a whole node
  for an unavailable top-level action: the node's component (`glowup/frames.tsx`) asks the host for each one and leaves out the
  one it cannot run.
- **A bound value never breaks a page.** `resolveProps` leaves out a value of a shape its descriptor does not take, and a
  host that throws answers nothing. A node that throws anyway is contained by `NodeBoundary`: nothing in `LayoutView` (which
  tells `onError`), a placeholder named by its type on the canvas. A host is read once per object (`LayoutView`'s cache).
- **The canvas writes only what an edit made.** The render tree draws a draft (the document with the dragged or resized node
  at its landing cells) while the edit layer stays on the committed document; release commits one undo step. A measured
  content height grows a fixed container only when the present edit changed it, folded into that edit (`amend` with the
  document the edit was made from): opening, re-measuring or undoing never changes the document, and an `auto` or `fill`
  container is never grown (`growToFit` refuses it). The panel shown of a TabbedPanel is editor state (`editor.tabs`), never
  document. Each inspector field passes its key to `apply`, so the keystrokes in one field are one undo step.
- **No inherited names.** The registry is a `Map` and `COMPONENTS`/`MANIFEST` have a null prototype: a type read from a file
  (`"constructor"`) finds nothing.
- **Published.** `changeset publish` publishes it whenever its version is not on npm yet; it needs its own trusted publisher on
  npmjs.com (see `release.yml`).
- **Type-check and tests read the library's and the charts' source** (`paths` in `tsconfig.json`): CI runs both before the
  build. `tsconfig.build.json` clears the mapping so the declarations name the packages.
- **Tests use `await` on every `fireEvent`**: this version of Testing Library is asynchronous, and an unawaited event overlaps
  `act()` and poisons the tests after it.
