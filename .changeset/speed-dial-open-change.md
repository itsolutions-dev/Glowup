---
"@its/glowup-ui": minor
"@its/glowup-charts": patch
---

- `SpeedDial` takes `onOpenChange`, told each time the actions open or close.
- `textScale="large"` draws body and label type a pixel bigger, not a whole step: columns keep their width.
- `BarChart`: when the bars scroll sideways on the web, the labels stay clear of the scrollbar.
- `Chip`: in a place narrower than the chip, the label ends in an ellipsis and the chip keeps its shape.
- `Chip` takes `fullWidth`: the whole width of its place, the label centred, so the chips of a list column come out alike.
- `StatusBadge` takes `fullWidth`, as `Chip` does.
