// The pivot grid as the editor knows it: one palette entry, `PivotGrid`,
// whose document holds plain values only (a height, a switch, a file name) and
// whose engine is the host's, read through a binding: a `PivotEngine` with its
// data and report already set. It registers when the package is imported, like
// the chart does.

import React, { useState } from "react";
import { View, type LayoutChangeEvent } from "react-native";
import { PivotEngine, PivotGrid } from "@its/glowup-pivot";
import { registerComponent } from "../core/registry";
import type { PropDescriptor } from "../core/props";
// The palette lists entries in registration order, and the grid comes after
// the Glowup components whichever file an app imports.
import "./manifest";

const PROPS: PropDescriptor[] = [
  {
    name: "engine",
    label: "Engine",
    control: "binding",
    group: "data",
    bindable: true,
    accepts: ["record"],
  },
  {
    name: "toolbar",
    label: "Toolbar",
    control: "boolean",
    group: "look",
    type: "boolean",
    default: false,
  },
  {
    name: "fileName",
    label: "File name",
    control: "text",
    group: "data",
    type: "string",
    appliesWhen: { toolbar: [true] },
  },
  {
    name: "height",
    label: "Height",
    control: "number",
    group: "look",
    type: "number",
  },
];

/** The grid, as tall as the cells it is placed in unless a height is written. */
const PivotNode = ({
  engine,
  height,
  toolbar,
  fileName,
}: Record<string, unknown>) => {
  const [measured, setMeasured] = useState<number | undefined>(undefined);
  // Without an engine of the host's there is nothing to draw.
  if (!(engine instanceof PivotEngine)) return null;
  const own =
    typeof height === "number" && Number.isFinite(height) ? height : undefined;
  const onLayout = (event: LayoutChangeEvent) =>
    setMeasured(Math.floor(event.nativeEvent.layout.height));
  return (
    <View style={{ flex: 1 }} onLayout={onLayout}>
      <PivotGrid
        engine={engine}
        toolbar={toolbar === true}
        {...(typeof fileName === "string" && fileName ? { fileName } : {})}
        {...((own ?? measured) !== undefined
          ? { height: (own ?? measured) as number }
          : {})}
      />
    </View>
  );
};

/** A small report, for the canvas: sales by region and quarter. */
const sample = (): PivotEngine => {
  const engine = new PivotEngine();
  engine.setData([
    {
      region: { type: "string", caption: "Region" },
      quarter: { type: "string", caption: "Quarter" },
      amount: { type: "number", caption: "Amount" },
    },
    { region: "North", quarter: "Q1", amount: 120 },
    { region: "North", quarter: "Q2", amount: 150 },
    { region: "South", quarter: "Q1", amount: 90 },
    { region: "South", quarter: "Q2", amount: 130 },
    { region: "East", quarter: "Q1", amount: 70 },
    { region: "East", quarter: "Q2", amount: 110 },
  ]);
  engine.setSlice({
    rows: [{ uniqueName: "region" }],
    columns: [{ uniqueName: "quarter" }],
    measures: [{ uniqueName: "amount", aggregation: "sum" }],
    filters: [],
    expands: { expandAll: true },
  } as never);
  return engine;
};

registerComponent({
  type: "PivotGrid",
  kind: "leaf",
  defaultProps: {},
  defaultSize: { w: 12, h: 8 },
  minSize: { w: 4, h: 4 },
  palette: { group: "Charts", icon: "table-pivot" },
  props: PROPS,
  render: PivotNode,
  // Scrolls on its own, inside the rows it is given.
  bounded: true,
  mock: () => ({ engine: sample() }),
});
