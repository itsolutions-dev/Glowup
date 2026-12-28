---
"@its/glowup-ui": minor
---

`DataGrid` takes what a list needs, every prop optional and defaulting to today's grid: `hideHeader`; a column `flex` weight (as `2fr`, over `width`); `rowStyle` as a function of the row returning any style; `selection` (a column of checkboxes with "select all") and `bulkBar` (drawn instead of the header while rows are ticked); `renderSubRows` with `expanded` / `onExpandedChange` (a chevron in the first column unfolds rows under a row) and the new `DataGridRowCells`, a row whose cells sit in the grid's columns, also for `footerRow` (fixed under the rows); `reorderable` / `onReorder` (a handle column, rows dragged between the others); and `rowActions` may return any node, shown on hover or keyboard focus and held while a menu opened from it is open, as `ListItem`'s `hoverActions` (new `rowActionsWidth`; `revealRowActions` now defaults per result). `Table`'s `flex` takes a weight, and `Checkbox` takes `accessibilityLabel`.
