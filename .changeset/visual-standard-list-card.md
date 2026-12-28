---
"@its/glowup-ui": minor
---

For a list or a board as the content of a card: `Table` and `DataGrid` take `variant="plain"` (no frame, no corners, no line between columns), `SearchBar` takes `variant="outlined"` and `density="dense"`, `ButtonGroup` takes `type="segmented"` (one outlined track), `Button` takes `endIconName` (a caret after the label) and `badgeColor`, `FilterButton` draws its count in the primary colour, `FAB` takes `tone="primary"`, `EmptyState` takes `variant="plain"` (a bare icon and an outlined action) and `Stat` takes `overline`, `NumberField` takes `stepper`, `align` and `style`. `KanbanBoard` draws its head as an inset pill with a larger count, its figures in capitals with `emphasis` on the one that matters, and exposes `testID-head`.
