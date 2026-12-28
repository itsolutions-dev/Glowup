---
"@its/glowup-ui": minor
"@its/glowup-builder": minor
---

The layout builder, as its own package, and what it needed of the library.

`@its/glowup-builder` is new: a layout editor and a view over one grid document, on `@its/glowup-ui` and `@its/glowup-charts`. `LayoutEditor` edits a `LayoutDocument` by drag and drop, with a palette, layers, a properties panel, undo and the keyboard; `LayoutView` draws it live. `registerComponent` adds an app's own components, a `BuilderHost` resolves bindings, actions and library widgets, and colours are saved as theme roles, never as values. The Glowup components and the chart register themselves when the package is imported. See the package's README.

`@its/glowup-ui`:

- **New `ColorRolePicker`, `IconPicker`, `IconGrid` and `IconStyleFilter`.** `ColorRolePicker` picks a theme role and one of its variants as a `ColorRef`; `IconPicker` picks an icon of the library's font, over `IconGrid` (the grid of icons) and `IconStyleFilter` (the Contained / Outlined filter of the search).
- **`colorOf` and `themeRoles`.** `colorOf(theme, { role, variant })` gives the colour of a role in the current theme and scheme (`variant` is `"main"`, `"container"` or `"onContainer"`); `themeRoles(theme)` lists the roles a theme declares. Exported with the `ColorRef` and `ColorVariant` types.
- **`GridLayout` `auto`, `fill`, `floating` and `showCells`.** An item marked `auto` is as tall as its content (its rows are the least) and pushes down what it covers; one marked `fill`, with the grid's `fillHeight`, takes the height that is left under it; `floating` draws children over the grid at one of its corners instead of in its cells; `showCells` draws the empty cells of an `editable` grid, and its cells and landing are drawn in place, not stacked in the flow.
- **`DragDrop` `orientation="wrap"` and `handle`.** A zone whose draggables wrap onto the next row, and a `handle` that is the only part lifting its item, in place of the whole item.

`@its/glowup-builder`: the document's `grid.fitRows` divides a view's height into rows; a manifest entry's `hasContent(props, host)` keeps a node with nothing to show out of a view, and `bounded` makes it exactly its rows tall; a node a view does not draw, a container left with no drawn child included, gives its cells to its neighbours (`reclaimHidden`, down by default, across for a cell with `yieldTo: "left"`); several `fill` nodes share a grid in columns that do not overlap; the canvas settles its boxes in dp as `GridLayout` does.
