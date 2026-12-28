---
"@its/glowup-ui": minor
---

`Chip`: `dot` also takes a colour string, drawn as it is (a category that carries a colour of its own), and `showCheck={false}` leaves the tick out of a `selected` chip, so a filter chip reads as on from its tone and count alone. `SpeedDial`: `tone="primary"` fills the trigger with the solid primary colour, and a closed stack no longer catches presses meant for what is under its invisible actions. `Upload`: `size="large"` is a roomier dropzone for a dialog of its own, with `icon`, `hint` (the formats it takes), `orLabel` and `browseLabel` (an outlined button in capitals that opens the picker).

`Chip`: `countLook="plain"` draws `count` as the bare number in the regular face, faint until `selected`. `ScorePill`: `versionBadge` (and `versionMuted`) draws the version in a small box on `surface` before the score. `NumberField`: `compact` is a 28 px field with an 8 px corner and nothing under it. `ValueLegend`: `small` sets a column in `bodySmall` and `labelMedium`.

`Banner`: `type="success"` and `tone="solid"` (the type's own colour with the text that reads on it, the actions on the message's row). `ButtonGroup`: `size="xxs"` (24 px), `tone="neutral"` for a segmented track in the outline colour, and an option's `color` for the fill it takes while picked. `StateMatrix`: `variant="soft"` for a roomy grid in a dialog, and `StateMatrixLegend`, the key on its own. `SegmentedProgress`: `segments` paints each segment by place and `thickness` sets its height. `ValueLegend`: a row's `labelColor`.

`PageHeader`: `statusPlacement="block"` draws `status` and `tags` after the whole heading, centred on it, instead of on the title's row.

`Slider`: `look="soft"` is the quiet slider, the filled track in the role's container colour, a white thumb ringed in the role's colour, and the value bubble drawn as a drop in the container colour.

`PageHeader`: with `statusPlacement="block"` the heading takes no more room than its text, so `status` and `tags` stay next to the title, and `backColor` sets the colour role of the back control. `ScorePill`: the `lg` score is drawn in the band's own colour. `StagePath`: `look="quiet"` is the slim path of a detail page. `Tabs`: a tab's `badgeColor` tints its badge in a role's container, active or not. `RepeatableRows`: `removable` leaves out the remove button of a row that cannot be taken out. `ValueLegend`: `dotShape="square"`. `ButtonGroup`: an `xxs` option has no minimum width, its unpicked labels regular. `StateMatrix`: the soft caption is in the regular weight. `Slider`: the soft look is an 8 px track, a 16 px thumb and a bubble in the role's container deepened towards its colour. `Chip`: `toneOpacity` draws the `tone` container at a given opacity, a paler tint.
