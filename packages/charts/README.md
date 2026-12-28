# @its/glowup-charts

Charts for Expo apps on iOS, Android and the web, built on [`@its/glowup-ui`](https://www.npmjs.com/package/@its/glowup-ui) and
`react-native-svg`: bars, lines, areas, donuts, pies, stacked bars and sparklines, with a legend, a data table for screen readers
and a dense mode for thousands of points. There is **no third-party chart library**: the scales and shapes are d3 source (ISC)
copied into the package.

> Version 0.x: the API may still change between minor versions.

## Install

```bash
npx expo install @its/glowup-charts @its/glowup-ui react-native-svg
```

Pure JavaScript on top of `react-native-svg`: it runs in Expo Go, a development build or a release build. Requires React Native
0.86 and React 19. The colours come from the theme of `@its/glowup-ui` (`theme.charts`), in light and dark.

## What is in it

- **`BarChart`**: grouped or stacked bars, several columns per category (stacked or overlapping), vertical or horizontal, a target
  line or a target per category, an outcome mark per category, dimmed categories, a tooltip on tap or hover, `onSelect`, loading
  and empty states.
- **`FunnelChart`**: a stage per row, as wide as the stage's count against the largest, split into what advanced, what was lost
  and what is still open (dashed).
- **`LineChart` and `AreaChart`**: one or more lines over categories in order, straight or smooth, a gap where a value is missing,
  a dot per point, a guide and a tooltip on tap or hover, a target line.
- **`DonutChart`, `PieChart`, `StackedBar` and `Sparkline`**: parts of a whole, and a trend with no axes. A gauge is a
  `DonutChart` with a `total`.
- **`ScatterChart` and `TimelineChart`**: points on two value axes (or on time, when x is a `Date`), optionally joined per
  group (a level held until the next event with `line="stepAfter"`); and intervals of time on lanes, with moments as dots and a
  marker line.
- **`ChartLegend`, the `legend` prop and `Chart`**: a key under the chart whose items switch a series (or a part) off, and one
  entry point that picks the component by `type`.
- **Dense mode** for thousands of points: from 400 bars (200 points for lines) a chart draws one path per series and one touch
  layer instead of a node per bar; `dense` forces it on or off. 10,000 bars draw in about 75 ms in Chrome. Past about one point
  (or one bar) per two pixels, the points that share a column are folded into their mean, drawn over a faint strip from their
  lowest to their highest; the tooltip still reads the exact point.

Checked in unit tests, in Chrome, and on the iOS simulator and the Android 14 and 15 emulators in CI (sizes, a tap on a bar and on
a donut slice, outcome marks over the right bars). **Not yet tried on a real phone.**

## Use

```tsx
import { BarChart } from "@its/glowup-charts";

<BarChart
  data={[
    { label: "Jan", answered: 120, missed: 30 },
    { label: "Feb", answered: 98, missed: 41 },
  ]}
  series={[
    { key: "answered", label: "Answered" },
    { key: "missed", label: "Missed" },
  ]}
  stacked
  target={150}
  locale="it-IT"
/>;
```

| Prop                       | Meaning                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `data`                     | One object per category: `label` and a number per series key (a missing value draws no bar).                                                                                                                                                                                                                                                                                                                                              |
| `series`                   | `{ key, label?, color?, column? }` per series. Series with the same `column` share one bar of the category; a series without one is a bar of its own.                                                                                                                                                                                                                                                                                     |
| `height`                   | Height in pixels, default 240. The width is the box the chart sits in.                                                                                                                                                                                                                                                                                                                                                                    |
| `stacked`                  | Pile every series up in one bar per category (wins over `column`).                                                                                                                                                                                                                                                                                                                                                                        |
| `columnMode`               | `"stack"` (default) or `"overlap"`, for every column or per column id (`{ in: "overlap" }`): an overlapping column starts each series from zero, the longest behind.                                                                                                                                                                                                                                                                      |
| `horizontal`               | One row per category, bars running left to right; long labels are cut with an ellipsis.                                                                                                                                                                                                                                                                                                                                                   |
| `dense`                    | One path per series and one touch layer instead of a node per bar. Default: on from 400 bars. A band behind the active category replaces the dimming of the other bars. With more bars than about one per two pixels, they are folded into columns (mean, with a faint peak up to the highest; a stacked column: mean only). Does not draw `marker`, `dimmed` or a target per category; the `table` still lists the targets and outcomes. |
| `target`                   | A number: a dashed reference line across the chart, labelled with its value. A function `(datum, index) => number`, or null for none: a short dashed line across each category, also in the tooltip, the table and the screen reader text.                                                                                                                                                                                                |
| `marker`                   | `(datum, { index, totals, target }) => { icon, color, label }`, or null for none: an icon past the longest bar of the category. `totals` has one entry per column (sum when stacked, highest when overlapping). `label` is read in the tooltip, the table and the screen reader text.                                                                                                                                                     |
| `dimmed`                   | `(datum, index) => boolean`: the category is drawn in the theme's `outline` colour, faded; its values read as they are.                                                                                                                                                                                                                                                                                                                   |
| `categoryColor`            | `(datum, index) => colour \| undefined`: one colour for every bar of a category (a colour of your tokens); none: the series' own.                                                                                                                                                                                                                                                                                                         |
| `valueLabels`, `valueTone` | `valueLabels`: the value written over each bar (past it when `horizontal`), not when dense. `valueTone(value, index)` gives its colour role (`"success"` from the average up, `"error"` below, say); none: the text colour.                                                                                                                                                                                                               |
| `referenceLine`            | `{ value, label?, color?, width?, bold? }`: a solid line across the chart, with its label (default the value) in the same colour on the value axis (above the line when `horizontal`); a value tick label that would sit under it is left out. A fact of the data, as an average; `target` is a goal. `color` (a colour of your tokens) tints the line and its label (default `tertiary`), `width` is its width in pixels (default 2), `bold` sets the label in the bold weight.                                                                                                                                                            |
| `minBarWidth`              | The least width of a category in pixels (vertical, not dense): when they do not fit the bars scroll sideways under a value axis that stays put.                                                                                                                                                                                                                                                                                           |
| `maxBarWidth` | The widest a bar is drawn, in pixels, centred in its category (a few categories no longer give a few huge bars). Default: the category's width less its gap. |
| `barRadius` | Rounds the end of each bar away from the base (the top of a vertical bar, the right of a horizontal one) to this radius in pixels; made for values of 0 and more, not when dense. Default: a 2 px corner all round. |
| `valueLabelStyle` | `{ size?, bold? }`: the size in pixels and the weight of the value labels. Default: the label size and weight. |
| `tickStep` | Value ticks and grid lines every `tickStep`, the axis ending at a multiple of it, instead of at nice values. |
| `dashedGrid` | Dashed grid lines, the one at zero stronger. Default: solid lines of one weight. |
| `colors`                   | One colour per series; a series' own `color` wins. Default: the theme's `charts.categorical`.                                                                                                                                                                                                                                                                                                                                             |
| `title`                    | Starts the text a screen reader gets for the chart.                                                                                                                                                                                                                                                                                                                                                                                       |
| `locale`, `numberFormat`   | BCP 47 tag (default `en-US`) and `Intl.NumberFormat` options for every number shown.                                                                                                                                                                                                                                                                                                                                                      |
| `formatValue`              | Replaces the number formatting altogether.                                                                                                                                                                                                                                                                                                                                                                                                |
| `loading`, `emptyLabel`    | A skeleton while loading; the text shown when there is no data.                                                                                                                                                                                                                                                                                                                                                                           |
| `onSelect(index \| null)`  | A category was tapped, or the same one again.                                                                                                                                                                                                                                                                                                                                                                                             |

## Limits, on purpose

- **Eight series colours.** Series take the theme's chart palette (`theme.charts.categorical`) in order. Past eight they
  repeat: fold the rest into "Other" or split the chart. Pass `colors` to choose.
- **A screen reader gets one text for the whole chart** (`title`, then each series' values, or its lowest, highest and last when
  there are more than 12 categories). To read exact values and pick a category or part by screen reader (or by eye), pass `table`: the data as a table under the chart, each row one element labelled with the whole row ("Jan, North 10, South 20") and a button that selects that category.
- **No animation** and no zoom or pan.
- The category axis shows every nth label when they do not fit side by side; the width of a label is estimated, not measured.

## Funnel

```tsx
import { FunnelChart } from "@its/glowup-charts";

<FunnelChart
  stages={[
    { label: "Qualified", count: 148, advanced: 96, lost: 46, open: 6 },
    { label: "Proposal", count: 96, advanced: 65, lost: 27, open: 4 },
  ]}
  onSelect={(i) => openStage(i)}
  onLostPress={(i) => openLosses(i)}
/>;
```

`count` is cumulative and resolves as `advanced` + `lost` + `open`, so the bands nest: what advanced is the whole width of the next band.
Props: `stages` (`{ label, count, advanced, lost, open, color? }`; the colour defaults to the categorical palette in turn), `split` (true; false draws
each stage whole), `rowHeight` (56), `colors`, `labels` (`{ advanced, lost, open }`: the words of the screen reader text), `title`, `locale`,
`numberFormat`, `formatValue`, `loading`, `emptyLabel`, `onSelect(index)`, `onLostPress(index)`. The name and count of a stage sit inside its band, or
past the bands when it is too narrow; the lost count shows where the wedge is wide enough.

Optional looks, all off by default:

| Prop             | Meaning                                                                                                                                                                                                              |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `columns`        | Columns of figures after the bands, each `{ label, width, strong?, small? }`, under their own headings; a stage fills them with `cells` (a string, or `{ text, color }` with a theme colour token or colour string). |
| `stages[].note`  | A caption in capitals at the far end of the stage's row (a stage switched off on a date).                                                                                                                            |
| `openStyle`      | `"hatched"` fills the part still open with diagonal stripes instead of the dashed outline.                                                                                                                           |
| `radius`         | Corner radius of the bands in px, default the theme's `small`.                                                                                                                                                       |
| `lostColor`      | The fill of the lost part, default the theme's `errorContainer`.                                                                                                                                                     |
| `minInsideShare` | The share of the width (0 to 1) a band's coloured part must reach for its name and count to sit inside; below it they go past the bands. Default 0: inside whenever they fit.                                        |

## Lines and areas

```tsx
import { AreaChart, LineChart } from "@its/glowup-charts";

<LineChart data={data} series={series} curve="monotone" target={150} />
<AreaChart data={data} series={series} />
```

Same `data`, `series`, `colors`, `locale`, `formatValue`, `loading`, `onSelect` and `title` as `BarChart`, plus:

| Prop       | Meaning                                                                                                                                                                                                                   |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `curve`    | `"linear"` (default), `"monotone"`, `"natural"` or `"step"`.                                                                                                                                                              |
| `area`     | Fill under each line (`AreaChart` is `LineChart` with it set).                                                                                                                                                            |
| `zero`     | Keep 0 on the value axis, default true; a line in a narrow band reads better with `zero={false}`.                                                                                                                         |
| `showDots` | A dot on every point; default up to 24 categories (beyond that only the active one has a dot).                                                                                                                            |
| `dense`    | One touch layer instead of a Pressable per category. Default: on from 200 categories. With more points than about one per two pixels, the line runs through the mean of each column over a faint lowest-to-highest strip. |
| `target`   | A dashed reference line at this value.                                                                                                                                                                                    |

The x axis is the order of the points, evenly spaced, with one `label` per point: it is not a time scale (the CRM's own line charts
work this way). A missing value leaves a gap in the line. Areas of several series overlap, they do not pile up.

## Parts of a whole

```tsx
import { DonutChart, PieChart, Sparkline, StackedBar } from "@its/glowup-charts";

const outcomes = [
  { id: "answered", label: "Answered", value: 120 },
  { id: "missed", label: "Missed", value: 30 },
];

<DonutChart data={outcomes} centerValue="150" centerLabel="calls" />
<PieChart data={outcomes} showPercent />
<StackedBar data={outcomes} />
<DonutChart data={[{ id: "done", value: 72 }]} total={100} centerValue="72%" /> {/* a gauge */}
<Sparkline values={[3, 5, 4, 8, 6]} area />
```

`DonutChart`, `PieChart` and `StackedBar` take `data: { id, value, label?, color? }[]` and the `colors`, number, `title`, `loading` and
`emptyLabel` props of the other charts. `onSelect` gets the **id** of the part, or `null`.

| Prop                         | Meaning                                                                                                                                                                                                                                                             |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `total`                      | The whole the parts are shares of. More than their sum leaves the rest empty: 30 of 100 fills 30% of the ring.                                                                                                                                                      |
| `centerValue`, `centerLabel` | The text in the hole of a donut. While a part is active it shows that part's value and label instead. `centerValue` may be a function of the sum of the parts still shown, for a total that follows the legend. A pie has no hole: its active slice gets a tooltip. |
| `thickness`                  | Width of the ring in pixels (donut).                                                                                                                                                                                                                                |
| `showPercent`                | Each share written on its slice, where the slice is wide enough.                                                                                                                                                                                                    |
| `height`                     | In pixels; the ring is as big as fits. A stacked bar is 32 by default.                                                                                                                                                                                              |

A tap or a pointer over a slice makes it active; a tap on the hole does nothing. Zero and negative values are not drawn. A donut with a `total`
and no part with a value is a gauge at zero: it keeps its ring and its centre.

`Sparkline` takes `values`, `height` (32), `color`, `area`, `curve`, `lastDot` and `accessibilityLabel`. It has no axes and no tooltip: it shows
the shape of a series.

There is no separate gauge component: the library's `CircularProgress` has no centre text and no share, and a donut with a `total` does what a
gauge needs. Colour it by threshold in the app (`colors`, or a part's `color`).

## Points and intervals

```tsx
import { ScatterChart, TimelineChart } from "@its/glowup-charts";

<ScatterChart
  data={[
    { x: new Date(2026, 4, 1), y: 20, label: "Called" },
    { x: new Date(2026, 4, 6), y: 60, label: "Appointment" },
  ]}
  yDomain={[0, 100]}
  line="stepAfter"
  formatValue={(v) => `${v}%`}
  locale="it-IT"
/>;

<TimelineChart
  items={[
    {
      id: "1",
      lane: "Import",
      start: new Date(2026, 4, 1),
      end: new Date(2026, 4, 3),
    },
    { id: "2", lane: "Simulation", start: new Date(2026, 4, 4) },
  ]}
  marker={new Date(2026, 4, 2)}
/>;
```

`ScatterChart` takes `data` (`{ x, y, label?, series?, color?, r? }`, `x` a number or a `Date`), `series` (the groups, for colours and
the legend; a point names its group by key), `line` (a `CurveName`: join each group's points in the order of x), `yDomain`, `zero` (false),
`radius` (5), `formatValue` (y), `formatX`, `locale`, `numberFormat`, `legend`, `title`, `height` (240), `loading`, `emptyLabel` and
`onSelect` (the point's index). With dates on x the axis is a time scale whose ticks are hours, days or months by the span. Each point is
a button with a 24 px target; there is no dense mode, so keep it to a few hundred points.

`TimelineChart` takes `items` (`{ id, lane, start, end?, label?, series?, color? }`: an item without `end` is a moment, drawn as a dot),
`lanes` (their order; default as the items name them), `series`, `laneHeight` (32; the chart is as tall as its lanes), `domain`,
`marker`, `formatTime`, `locale`, `legend`, `title`, `loading`, `emptyLabel` and `onSelect` (the item's id). A tap or a hover shows the
item's start and end. Dates are read and written in the device's time zone.

## Legend and `Chart`

```tsx
import { Chart, ChartLegend } from "@its/glowup-charts";

<BarChart data={data} series={series} legend />        {/* the chart keeps its own legend */}
<Chart type="area" data={data} series={series} legend />  {/* the chart that fits, by type */}
<ChartLegend items={[{ key: "a", label: "North", color: "#6750a4" }]} />  {/* a key on its own */}
```

`legend` puts a key under any chart. Tapping an item switches that series (or part) off: its marks go, the value axis is redrawn for the
rest and the other series **keep their colours**. With everything off the chart shows its `emptyLabel` and the legend stays, so a series can
be brought back. To a screen reader each item is a checkbox, checked while the series is shown.

`table` puts the data under any chart as a table (`ChartTable`, also exported on its own: `header`, `rows`, `activeRow`, `onRowPress`, `rowColors`, `limit`). A category chart has a column per series still shown, a donut or stacked bar has "Value" and "Share" (named in the app's language with `tableLabels`) and a dot in the part's colour. A row presses like a tap on the chart (`onSelect`) and the active category's row is highlighted. A table past 50 rows ends with how many it left out. Not shown while loading or with no data.

`ChartLegend` on its own takes `items` (`{ key, label, color }`), `hidden` (keys switched off), `onToggle` and `muted` (labels small, regular and
grey, for a key under a chart); without `onToggle` it is only a key.

`Chart` takes `type` (`"bar"`, `"line"`, `"area"`, `"donut"`, `"pie"` or `"stacked"`) and then the props of that component, so
`<Chart type="bar" … />` is a `BarChart`. Use the component itself when the type never changes: it is the smaller import.

## License

MIT. The d3 source copied into the package is ISC.
