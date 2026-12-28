# @its/glowup-pivot

Pivot tables for Expo apps on iOS, Android and the web, built on [`@its/glowup-ui`](https://www.npmjs.com/package/@its/glowup-ui):
rows and column groups that open and close, totals, the header and the label columns kept in view while the numbers scroll, and an
export to Excel. The calculation engine is a copy of AuraPivot's (2.6.0, MIT); the grid and the export are written in this package,
with no third-party dependency.

> Version 0.x: the API may still change between minor versions.

## Install

```bash
npx expo install @its/glowup-pivot @its/glowup-ui expo-file-system expo-sharing
```

- `expo-file-system` and `expo-sharing` are **optional**: on iOS and Android the toolbar's "Export to Excel" uses them to write the
  file and hand it to the share sheet. Without them the grid works and the export shows a readable error. The web needs neither.
- Pure JavaScript: it runs in Expo Go, a development build or a release build.
- Requires React Native 0.86 and React 19.

## Use

An engine holds the data and the report; `PivotGrid` shows it.

```tsx
import { useMemo } from "react";
import { PivotEngine, PivotGrid } from "@its/glowup-pivot";

const rows = [
  { site: "Harbour", category: "Premium", active: "Yes", n: 124 },
  { site: "Harbour", category: "Premium", active: "No", n: 204 },
  // …
];

export function Report() {
  const engine = useMemo(() => {
    const engine = new PivotEngine();
    engine.setLocale("it-IT"); // how numbers are written
    // The first item names the fields and their types; the rest is the data.
    engine.setData([
      {
        site: { type: "string", caption: "Site" },
        category: { type: "string", caption: "Category" },
        active: { type: "string", caption: "Active" },
        n: { type: "number", caption: "Count" },
      },
      ...rows,
    ]);
    engine.setSlice({
      rows: [{ uniqueName: "site" }, { uniqueName: "category" }],
      columns: [{ uniqueName: "active" }],
      measures: [{ uniqueName: "n", aggregation: "sum" }],
      expands: { expandAll: true },
      filters: [],
    });
    return engine;
  }, []);

  return <PivotGrid engine={engine} height={528} toolbar fileName="report" />;
}
```

`aggregation` is one of `sum`, `count`, `distinctcount`, `avg`, `min` and `max`. Change the data, the report or the locale later
with the same calls: the grid follows the engine.

| `PivotGrid` prop           | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `engine`                   | The `PivotEngine` to show.                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `height`                   | Height of the grid in pixels (with `toolbar`, of the toolbar and the grid together).                                                                                                                                                                                                                                                                                                                                                         |
| `toolbar`                  | A bar above the grid: Export to Excel, Fullscreen and Reset (back to the report as it was first shown).                                                                                                                                                                                                                                                                                                                                      |
| `toolbar` as `{ leading }` | `leading`: the app's own controls, at the left of the toolbar before the configurations and the Fields button.                                                                                                                                                                                                                                                                                                                               |
| `configurations`           | With `toolbar`: `{ items: { id, name }[], value, onChange, onCreate(name), onRename(id, name), onDelete(id), onSave(id) }`. A select of the saved configurations with «Create new» at its end, and Rename, Delete and Save for the one on show; a control shows only when its callback is given. The app keeps them (`engine.getReport()` to save, `engine.setReport()` to apply). Captions: the `configurations` section of the dictionary. |
| Calculated values          | In the field panel, «Add calculated value» writes a measure as a formula (`sum("value") * avg("prob")`); it is edited and removed on its row, and joins Values as a chip with the function icon.                                                                                                                                                                                                                                             |
| `look` | `standard` (default) or `report` (web): a dense report to read in one view. Rows are 26 px; the header is bands, one for each field of the columns (a year over its months, with an arrow on the ones that open and close) and a last one of the measures' captions; the label column and the header stay in view; every cell has its lines, the columns that total a group are tinted and the grand total is the last row. Native draws the standard grid whatever `look` says. |
| `measureWidths` | With `look="report"`: the width in dp of the columns of a measure, by its `uniqueName`; the others are 120. |
| `measureTones` | With `look="report"`: the text colour of the cells of a measure, a colour role of the theme (`"primary"`), by its `uniqueName`. |
| `fileName`                 | Name of the exported file; `.xlsx` is added when missing. Defaults to `pivot.xlsx`.                                                                                                                                                                                                                                                                                                                                                          |
| `localization`             | The grid's texts: English by default, `localizationIt` for Italian.                                                                                                                                                                                                                                                                                                                                                                          |

The export is an `.xlsx` of what the grid shows (open groups only, the header in colour, totals in bold, labels indented). It is
downloaded on the web and handed to the share sheet on iOS and Android. `gridToXlsx`, `saveXlsx` and `xlsxName` are exported for
an app that wants its own button.

For another renderer, `usePivotGrid(engine)` and `buildGridModel` give the grid's rows, columns and cells without drawing them. Both take `bands: true` (the header as a row of cells for each field of the columns, `GridModel.bands`, with the caption of the first row field as `corner`, and the measure and group-total marks on the columns) and `grandTotal: "bottom"` (the grand-total row last instead of first). A field with `fieldSort: { mode: "source" }` keeps its members in the order the data gives them instead of sorting them.

## Where it works

The same grid on the web (phone browsers included) and in the iOS and Android app. Only the area of the numbers scrolls: the header
and the label columns move with it but do not start a drag. Rows are drawn as they come into view.

Measured on invented data with the shape of a real report: 50,000 rows calculate in about 80 ms in Chrome on a laptop; on the
Android emulator (a debug build, slower than a release one) 5,000 rows calculate in about 0.6 s and open or close a group in
about 0.1 s.

Checked in unit tests, in Chrome, and on the iOS simulator and the Android 14 and 15 emulators in CI (the grid's size, a tap on a
group's arrow before and after a scroll, the export reaching Android's share sheet). **Not yet tried on a real phone.**

## Limits, on purpose

- A table to read and export. There is no field panel, no filters in the grid, no calculated fields, conditional formats,
  drill-through or saved configurations yet.
- In full screen on a phone, the grid's height is an estimate: the package does not read the size of the phone's system bars.

## License

MIT. The engine is copied from AuraPivot 2.6.0 (MIT); the changes made to it are listed in the repository.
