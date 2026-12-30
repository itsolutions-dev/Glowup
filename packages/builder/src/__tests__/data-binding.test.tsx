// Data without JSON: the picker over the host's catalog (by type, with its
// parameters) and the `api` binding, read once and asynchronously.

import React, { useEffect } from "react";
import { Text } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@its/glowup-ui";

import { emptyHost, type BuilderHost } from "../BuilderHost";
import type { DataEntry } from "../core/data";
import {
  findNode,
  type LayoutDocument,
  type LayoutNode,
} from "../core/document";
import type { PropDescriptor } from "../core/props";
import { registerComponent, unregisterComponent } from "../core/registry";
import { acceptedTypes } from "../core/values";
import "../glowup/manifest";
import "../glowup/charts";
import { BuilderHostProvider } from "../BuilderHost";
import { chosenBinding, entriesFor } from "../editor/DataPicker";
import { ENGLISH_LABELS, EditorLabelsContext } from "../editor/labels";
import { PropertiesPanel } from "../editor/PropertiesPanel";
import { useEditor, type Editor } from "../editor/useEditor";
import { LayoutView } from "../render/LayoutView";
import { RenderTree } from "../render/RenderTree";
import { createRects, RectsProvider } from "../render/rects";

const catalog: DataEntry[] = [
  {
    id: "name",
    label: "Customer name",
    group: "record",
    type: "text",
    binding: { kind: "record", path: "name" },
  },
  {
    id: "year",
    label: "Page year",
    group: "context",
    type: "number",
    binding: { kind: "context", path: "year" },
  },
  {
    id: "rows",
    label: "Page rows",
    group: "context",
    type: "list",
    binding: { kind: "context", path: "rows" },
  },
  {
    id: "practices",
    label: "Practices",
    group: "aggregate",
    type: "number",
    binding: { kind: "aggregate", source: "practices" },
    params: [
      {
        name: "op",
        label: "Operation",
        type: "text",
        default: "count",
        options: [
          { value: "count", label: "Count" },
          { value: "sum", label: "Sum" },
        ],
      },
      {
        name: "field",
        label: "Field",
        type: "text",
        options: [{ value: "amount", label: "Amount" }],
        appliesWhen: { op: ["sum"] },
      },
    ],
  },
  {
    id: "sales",
    label: "Sales by month",
    group: "api",
    type: "list",
    binding: { kind: "api", source: "sales", path: "months" },
    params: [{ name: "year", label: "Year", type: "number", fromPage: true }],
  },
];

const wrap = (children: React.ReactNode) => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { x: 0, y: 0, width: 1280, height: 900 },
      insets: { top: 0, left: 0, right: 0, bottom: 0 },
    }}
  >
    <ThemeProvider>{children}</ThemeProvider>
  </SafeAreaProvider>
);

const cell = { x: 0, y: 0, w: 6, h: 2 };
const docOf = (...items: LayoutNode[]): LayoutDocument => ({
  format: "glowup-layout",
  version: 2,
  name: "t",
  grid: { columns: 12, rowHeight: 48, gap: 8 },
  items,
});

describe("the types a prop takes", () => {
  const prop = (more: Partial<PropDescriptor>): PropDescriptor => ({
    name: "p",
    label: "p",
    control: "json",
    group: "data",
    ...more,
  });

  it.each([
    [prop({ control: "text" }), ["text", "number"]],
    [prop({ control: "number" }), ["number"]],
    [prop({ control: "boolean" }), ["boolean"]],
    [prop({ type: "Option[]" }), ["list"]],
    [prop({ type: "Date" }), ["date"]],
    [prop({ type: "ReportConfig" }), ["record"]],
    [prop({ control: "binding", accepts: ["list"] }), ["list"]],
    [prop({ control: "binding" }), null],
  ])("%#", (given, types) => {
    expect(acceptedTypes(given)).toEqual(types);
  });

  it("filters the catalog by them", () => {
    expect(
      entriesFor(prop({ control: "number" }), catalog).map((one) => one.id),
    ).toEqual(["year", "practices"]);
    expect(
      entriesFor(prop({ type: "Row[]" }), catalog).map((one) => one.id),
    ).toEqual(["rows", "sales"]);
  });

  it("stores an entry with its parameters' defaults", () => {
    expect(chosenBinding(catalog[3])).toEqual({
      $bind: {
        kind: "aggregate",
        source: "practices",
        params: { op: "count" },
      },
    });
  });
});

describe("the picker", () => {
  let editor: Editor;
  const host: BuilderHost = { ...emptyHost, dataCatalog: catalog };

  const draw = async (node: LayoutNode) => {
    const Harness = () => {
      const current = useEditor(docOf(node));
      useEffect(() => {
        editor = current;
      });
      return (
        <EditorLabelsContext.Provider value={ENGLISH_LABELS}>
          <PropertiesPanel editor={current} />
        </EditorLabelsContext.Provider>
      );
    };
    await render(
      wrap(
        <BuilderHostProvider host={host}>
          <Harness />
        </BuilderHostProvider>,
      ),
    );
    await act(async () => editor.select(node.id));
  };
  /** Opens the select labelled `label` and presses `option`. */
  const choose = async (label: string, option: string) => {
    await fireEvent.press(screen.getByLabelText(new RegExp(`^${label}`)));
    await fireEvent.press(screen.getAllByText(option).at(-1)!);
  };
  const stored = (name: string) => findNode(editor.doc, "n1")!.props[name];
  const chart: LayoutNode = {
    id: "n1",
    type: "Chart",
    props: {},
    layout: cell,
  };

  it("offers the sources that have data of the prop's type, and no JSON", async () => {
    await draw(chart);
    await fireEvent.press(screen.getByLabelText(/^Data source/));
    expect(screen.getByText("Page")).toBeTruthy();
    expect(screen.getByText("Reads")).toBeTruthy();
    expect(screen.queryByText("Record fields")).toBeNull();
    expect(screen.queryByText("Aggregates")).toBeNull();
  });

  it("stores the binding chosen from the catalog, and takes it away", async () => {
    await draw(chart);
    await choose("Data source", "Page");
    await choose("Data data", "Page rows");
    expect(stored("data")).toEqual({
      $bind: { kind: "context", path: "rows" },
    });
    await choose("Data source", "No data");
    expect(stored("data")).toBeUndefined();
  });

  it("edits an api read's parameter: written, or a value of the page", async () => {
    await draw(chart);
    await choose("Data source", "Reads");
    await choose("Data data", "Sales by month");
    expect(stored("data")).toEqual({
      $bind: { kind: "api", source: "sales", path: "months" },
    });
    await fireEvent.changeText(screen.getByLabelText("Year"), "2026");
    await fireEvent(screen.getByLabelText("Year"), "blur");
    expect(stored("data")).toMatchObject({
      $bind: { params: { year: 2026 } },
    });
    await choose("Year from", "Page year");
    expect(stored("data")).toMatchObject({
      $bind: { params: { year: { $bind: { kind: "context", path: "year" } } } },
    });
  });

  it("edits an aggregate's operation and field", async () => {
    await draw({
      id: "n1",
      type: "Badge",
      props: {},
      layout: cell,
    });
    await choose("Count source", "Aggregates");
    await choose("Count data", "Practices");
    expect(screen.queryByLabelText(/^Field/)).toBeNull();
    await choose("Operation", "Sum");
    await choose("Field", "Amount");
    expect(stored("count")).toEqual({
      $bind: {
        kind: "aggregate",
        source: "practices",
        params: { op: "sum", field: "amount" },
      },
    });
    await choose("Operation", "Count");
    expect(stored("count")).toMatchObject({
      $bind: { params: { op: "count" } },
    });
  });

  it("keeps a written value possible, the JSON of a list folded", async () => {
    await draw({
      id: "n1",
      type: "DataGrid",
      props: { columns: [{ id: "a", label: "A" }], data: [] },
      layout: cell,
    });
    expect(screen.getAllByLabelText(/^data source/)).not.toHaveLength(0);
    expect(screen.queryByDisplayValue("[]")).toBeNull();
    await fireEvent.press(screen.getAllByText("Edit as JSON")[1]);
    expect(screen.getByDisplayValue("[]")).toBeTruthy();
  });
});

describe("an api binding", () => {
  const Probe = ({ data }: { data?: unknown[] }) => (
    <Text>{data ? `rows ${data.length}` : "no data"}</Text>
  );
  beforeAll(() =>
    registerComponent({
      type: "Probe",
      kind: "leaf",
      defaultProps: {},
      defaultSize: { w: 6, h: 2 },
      minSize: { w: 1, h: 1 },
      palette: { group: "", icon: "table" },
      props: [
        {
          name: "data",
          label: "Data",
          control: "binding",
          group: "data",
          bindable: true,
          accepts: ["list"],
        },
      ],
      render: Probe,
      mock: () => ({ data: [1, 2, 3, 4, 5, 6, 7] }),
    }),
  );
  afterAll(() => unregisterComponent("Probe"));

  const read = (params: Record<string, unknown> = {}) => ({
    $bind: { kind: "api", source: "sales", path: "months", params },
  });
  const probe = (id: string, params?: Record<string, unknown>): LayoutNode => ({
    id,
    type: "Probe",
    props: { data: read(params) },
    layout: { ...cell, y: id === "n1" ? 0 : 2 },
  });
  const deferred = () => {
    let resolve!: (value: unknown) => void;
    let reject!: () => void;
    const promise = new Promise((yes, no) => {
      resolve = yes;
      reject = () => no(new Error("down"));
    });
    return { promise, resolve, reject };
  };
  const hostOf = (
    resolveApi: BuilderHost["resolveApi"],
    year = 2026,
  ): BuilderHost => ({
    ...emptyHost,
    resolveBinding: (binding) => (binding.path === "year" ? year : undefined),
    resolveApi,
  });
  const view = (doc: LayoutDocument, host: BuilderHost) =>
    wrap(<LayoutView document={doc} host={host} />);
  const fromPage = { year: { $bind: { kind: "context", path: "year" } } };

  it("is loading, then its value, asked once however often it is drawn", async () => {
    const answer = deferred();
    const resolveApi = jest.fn(() => answer.promise);
    const doc = docOf(probe("n1", fromPage), probe("n2", fromPage));
    const screenOf = await render(view(doc, hostOf(resolveApi)));
    expect(screen.queryByText(/rows|no data/)).toBeNull();
    await act(async () => answer.resolve({ months: [1, 2, 3] }));
    expect(screen.getAllByText("rows 3")).toHaveLength(2);
    // A new host (the page's data changed) with the same parameters.
    await screenOf.rerender(view(doc, hostOf(resolveApi)));
    expect(screen.getAllByText("rows 3")).toHaveLength(2);
    expect(resolveApi).toHaveBeenCalledTimes(1);
    expect(resolveApi).toHaveBeenCalledWith("sales", { year: 2026 });
  });

  it("is read again when its parameters change", async () => {
    const resolveApi = jest.fn(
      async (_source: string, params: Record<string, unknown>) => ({
        months: params.year === 2026 ? [1] : [1, 2],
      }),
    );
    const doc = docOf(probe("n1", fromPage));
    const screenOf = await render(view(doc, hostOf(resolveApi)));
    await act(async () => {});
    expect(screen.getByText("rows 1")).toBeTruthy();
    await screenOf.rerender(view(doc, hostOf(resolveApi, 2027)));
    await act(async () => {});
    expect(screen.getByText("rows 2")).toBeTruthy();
    expect(resolveApi).toHaveBeenCalledTimes(2);
  });

  it("is the empty state when it fails, and is not asked again", async () => {
    const resolveApi = jest.fn(() => Promise.reject(new Error("down")));
    const doc = docOf(probe("n1"));
    const screenOf = await render(view(doc, hostOf(resolveApi)));
    await act(async () => {});
    expect(screen.getByText("rows 0")).toBeTruthy();
    await screenOf.rerender(view(doc, hostOf(resolveApi)));
    await act(async () => {});
    expect(resolveApi).toHaveBeenCalledTimes(1);
  });

  it("is read by the canvas too, with no sample", async () => {
    const answer = deferred();
    const host = hostOf(() => answer.promise);
    await render(
      wrap(
        <BuilderHostProvider host={host}>
          <RectsProvider value={createRects()}>
            <RenderTree doc={docOf(probe("n1"))} />
          </RectsProvider>
        </BuilderHostProvider>,
      ),
    );
    expect(screen.queryByText(/rows|no data/)).toBeNull();
    await act(async () => answer.resolve({ months: [1, 2] }));
    expect(screen.getByText("rows 2")).toBeTruthy();
  });

  it("keeps the canvas's sample when the host cannot read", async () => {
    await render(
      wrap(
        <RectsProvider value={createRects()}>
          <RenderTree doc={docOf(probe("n1"))} />
        </RectsProvider>,
      ),
    );
    expect(screen.getByText("rows 7")).toBeTruthy();
  });
});
