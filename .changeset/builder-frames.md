---
"@its/glowup-builder": minor
---

`PageHeader` (its `actions` and `backAction` held as data and run through the host, each shown only while the host can run it), `FAB` and `SpeedDial` (which can only float: the palette and a drop place them floating, a flow container refuses them, the importer and `checkDocument` hold them to a `float`) and `PivotGrid` (the `PivotEngine` the host binds to `engine`) join the palette. A `TabbedPanel` tab takes a `badge` (written or bound) and the panel a `trailing` binding. The builder now imports `@its/glowup-pivot`, a peer dependency like the charts.
