---
"@its/glowup-charts": minor
"@its/glowup-pivot": minor
"@its/glowup-ui": minor
---

For the redemption report of the mockup, all opt-in and drawn as before without them.

`BarChart` takes `maxBarWidth` (no bar wider than that, centred in its category), `barRadius` (the end away from the base rounded), `valueLabelStyle` (`size`, `bold`), `tickStep` (ticks and grid lines every step, the axis ending at a multiple of it) and `dashedGrid` (dashed grid lines, the one at zero stronger); `referenceLine` takes `color`, `width` and `bold`.

`Tabs` takes `pill="raised"` (in the `rounded` variant, a surface pill lifted off the track by a shadow, its label in the role colour).

`PivotGrid` takes `look="report"` (web: a grid of banded column headers over the fields, a sticky label column, rows of 26, subtotal columns tinted and the grand total in the last row), `measureWidths` (the width of each measure's column) and `measureTones` (a colour role for each measure's figures); `usePivotGrid` and `buildGridModel` take `bands` and `grandTotal`; the engine's `fieldSort` takes `mode: "source"` (members stay in the order they first appear in the data instead of alphabetical).
