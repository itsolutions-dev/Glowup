// The chart as the editor knows it (spec §8): one palette entry, `Chart`, whose
// document holds plain values only (a type, the rows, a title, a palette's name,
// a switch) and never a function or a colour. The rows are the host's, read
// through a binding: `{ label, value, series? }[]`. `render` turns them into
// what `Chart` takes. It registers when the package is imported, like the
// Glowup components of `manifest.ts`.

import { createElement } from "react";
import { useTheme, type Theme } from "@its/glowup-ui";
import {
  Chart,
  type ChartDatum,
  type ChartProps,
  type ChartSeries,
  type PartDatum,
} from "@its/glowup-charts";
import { registerComponent } from "../core/registry";
import type { PropDescriptor } from "../core/props";
// The palette lists entries in registration order, and the chart comes after
// the Glowup components whichever file an app imports.
import "./manifest";

/** One row of the chart's data: a category, its value, and the series it belongs to. */
interface Row {
  label: string;
  value: number;
  series?: string;
}

type ChartType = ChartProps["type"];

const TYPES: ChartType[] = ["bar", "line", "area", "donut", "pie", "stacked"];
const PARTS: ChartType[] = ["donut", "pie", "stacked"];
const PALETTES = ["categorical", "sequential"];

const options = (values: string[]) =>
  values.map((value) => ({
    value,
    label: value.charAt(0).toUpperCase() + value.slice(1),
  }));

const PROPS: PropDescriptor[] = [
  {
    name: "type",
    label: "Type",
    control: "select",
    group: "look",
    type: TYPES.map((one) => `"${one}"`).join(" | "),
    options: options(TYPES),
    default: "bar",
  },
  {
    name: "data",
    label: "Data",
    control: "binding",
    group: "data",
    bindable: true,
    accepts: ["list"],
  },
  { name: "title", label: "Title", control: "text", group: "look" },
  {
    name: "palette",
    label: "Palette",
    control: "select",
    group: "look",
    type: PALETTES.map((one) => `"${one}"`).join(" | "),
    options: options(PALETTES),
    default: "categorical",
  },
  {
    name: "showLegend",
    label: "Legend",
    control: "boolean",
    group: "look",
    type: "boolean",
    default: false,
  },
];

/**
 * The rows the host gave, without any that is not a label with a finite
 * number. A `series` of null (a SQL NULL) is none, a number is its text, and
 * a row whose `series` is anything else (an object, a boolean) is dropped:
 * it is never handed on to be drawn as a name.
 */
const rowsOf = (data: unknown): Row[] =>
  Array.isArray(data)
    ? data.flatMap((row) => {
        if (
          typeof row !== "object" ||
          row === null ||
          typeof row.label !== "string" ||
          typeof row.value !== "number" ||
          !Number.isFinite(row.value)
        ) {
          return [];
        }
        const { label, value, series } = row;
        if (series === undefined || series === null) return [{ label, value }];
        if (typeof series === "string") return [{ label, value, series }];
        if (typeof series === "number" && Number.isFinite(series)) {
          return [{ label, value, series: String(series) }];
        }
        return [];
      })
    : [];

/**
 * `count` colours spread across the theme's sequential ramp (light to dark),
 * from the part of it that stands out from the surface: the light end is lost
 * on a light surface and the dark end on a dark one. One colour is a step
 * three quarters of the way through that part.
 */
const sequentialColors = (theme: Theme, count: number): string[] => {
  const ramp = theme.charts.sequential;
  const [from, to] = theme.isDark ? [0, 0.65] : [0.5, 1];
  return Array.from({ length: count }, (_, index) => {
    const at = count === 1 ? 0.75 : index / (count - 1);
    return ramp[Math.round((from + (to - from) * at) * (ramp.length - 1))];
  });
};

/** Categories in the order they first appear, one series per name (rows with none are one series); a category's values in a series add up. */
const byCategory = (
  rows: Row[],
  unnamed: string,
): { data: ChartDatum[]; series: ChartSeries[] } => {
  const names: (string | undefined)[] = [];
  const data = new Map<string, ChartDatum>();
  for (const { label, value, series } of rows) {
    if (!names.includes(series)) names.push(series);
    // A key per series by position: a series named "label" cannot shadow the category.
    const key = `s${names.indexOf(series)}`;
    const datum = data.get(label) ?? { label };
    datum[key] = (Number(datum[key]) || 0) + value;
    data.set(label, datum);
  }
  return {
    data: [...data.values()],
    series: names.map((name, index) => ({
      key: `s${index}`,
      // A series with no name is called by the title (or nothing): never by its key.
      label: name ?? unnamed,
    })),
  };
};

const parts = (rows: Row[]): PartDatum[] =>
  rows.map(({ label, value }, index) => ({
    id: String(index),
    label,
    value,
  }));

const ChartNode = ({
  type,
  data,
  title,
  palette,
  showLegend,
  loading,
}: Record<string, unknown>) => {
  const { theme } = useTheme();
  // Without rows there is nothing to draw (the canvas shows the mock instead).
  if (!Array.isArray(data)) return null;
  const rows = rowsOf(data);
  const kind = TYPES.includes(type as ChartType) ? (type as ChartType) : "bar";
  const name = typeof title === "string" ? title : "";
  const shared = {
    ...(name ? { title: name } : {}),
    ...(loading === true ? { loading } : {}),
  };
  const colors = (count: number) =>
    palette === "sequential" && count > 0
      ? { colors: sequentialColors(theme, count) }
      : {};
  if (PARTS.includes(kind)) {
    const slices = parts(rows);
    return createElement(Chart, {
      ...shared,
      legend: showLegend === true,
      ...colors(slices.length),
      type: kind,
      data: slices,
    } as ChartProps);
  }
  const { data: categories, series } = byCategory(rows, name);
  return createElement(Chart, {
    ...shared,
    // A key for one series that has no name would read as an empty item.
    legend: showLegend === true && !(series.length === 1 && !series[0].label),
    ...colors(series.length),
    type: kind,
    data: categories,
    series,
  } as ChartProps);
};

registerComponent({
  type: "Chart",
  kind: "leaf",
  defaultProps: {},
  defaultSize: { w: 6, h: 5 },
  minSize: { w: 3, h: 3 },
  palette: { group: "Charts", icon: "chart-bar" },
  props: PROPS,
  render: ChartNode,
  ownLoading: { while: ["data"], props: { data: [], loading: true } },
  mock: () => ({
    data: [
      { label: "Jan", value: 12 },
      { label: "Feb", value: 19 },
      { label: "Mar", value: 8 },
      { label: "Apr", value: 15 },
      { label: "May", value: 22 },
    ] satisfies Row[],
  }),
});
