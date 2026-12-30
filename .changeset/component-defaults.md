---
"@its/glowup-ui": minor
---

- `ThemeProvider` takes `componentDefaults`: the props every use of a component takes unless it says otherwise. New props to set there: `Button height`, `FAB brand`, `Chip minSize`, `StatusBadge size`, `textScale` on `DataGrid`, `Table` and `ListItem`, `Dialog headerAlign`.
- `Button brand` is drawn only with `color="primary"`: another role stays solid. `FAB tone="brand"` is drawn on `animated` too.
- Fixes: the badge of an `IconButton` is no longer clipped; on the web a plain `Tooltip` is drawn in a fixed layer of the document, above the rows around its anchor; the number of a soft `Slider`'s value drop is no longer turned with it.
