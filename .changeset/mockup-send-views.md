---
"@its/glowup-ui": minor
---

Optional props for the mass sends of the mockup, all defaulting to today's look: `FAB` takes `tone="brand"` (the palette's gradient and its content colour, as `Button brand`; `animated` draws it as `primary`, and a palette without a gradient falls back to `primary`); `DataGridRowCells` takes `actions` (what a sub row shows in the grid's action column, at its end: the delete button of a queued send under its campaign).

`dateFormat="numeric"` of the pickers writes the two ends of a range as digits (`22/08/2026 – 30/09/2026`) and a `DateTimePicker`'s date and time as `26/08/2026 09:00`.

`RecurrenceEditor` takes `endField` (`false` leaves out the date or count field after the end choice, for a send whose end date is a field of its own).

`FilterDropdownChip` takes `compact` (the name in `bodySmall` with a 14 px chevron, neutral while no option is set, 28 px high with no outer margin, for the filter bar of dense rows).

`DataGrid` takes `headerAfterChevron` (with `renderSubRows`, the first header label lines up with the text of its cells, after the chevron).

`FunnelSteps` takes `formatValue` (writes the figures where `Intl` leaves four digits ungrouped).

`MetricTile` and `FunnelSteps` take `compact` (8 above and below, 6 between the lines, the figure at 22/28); `Chip` takes `fillOpacity` (a filled chip's accent at that opacity, the label unchanged).

`DevicePreview`: the title of the window shrinks and is cut with an ellipsis instead of running under the three dots.
