import React from "react";
import { StyleSheet, Text } from "react-native";
import { render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@its/glowup-ui";

import type { BuilderHost } from "../BuilderHost";
import type { LayoutDocument, LayoutNode } from "../core/document";
import {
  registerComponent,
  unregisterComponent,
  type ManifestEntry,
} from "../core/registry";
import { LayoutView } from "../render/LayoutView";

const cell = { x: 0, y: 0, w: 6, h: 2 };

/** A widget: a Paper holding its own text and a Library node for `other`. */
const widget = (name: string, other: string): LayoutNode => ({
  id: `paper-${name}`,
  type: "Paper",
  props: {},
  columns: 6,
  children: [
    {
      id: `text-${name}`,
      type: "Typography",
      props: {},
      text: `Widget ${name}`,
      layout: cell,
    },
    {
      id: `lib-${name}`,
      type: "Library",
      props: { ref: other },
      layout: { ...cell, y: 2 },
    },
  ],
});

const host: BuilderHost = {
  resolveBinding: () => undefined,
  actionAvailable: () => true,
  runAction: () => {},
  resolveLibrary: (ref) => widget(String(ref), ref === "A" ? "B" : "A"),
};

const doc: LayoutDocument = {
  format: "glowup-layout",
  version: 2,
  name: "t",
  grid: { columns: 12, rowHeight: 48, gap: 16 },
  items: [{ id: "root", type: "Library", props: { ref: "A" }, layout: cell }],
};

it("draws a library cycle once, without overflowing", async () => {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 1280, height: 900 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider>
        <LayoutView document={doc} host={host} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  expect(screen.getAllByText("Widget A")).toHaveLength(1);
  expect(screen.getAllByText("Widget B")).toHaveLength(1);
});

afterEach(() => unregisterComponent("Probe"));

const wrap = (node: React.ReactNode) => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { x: 0, y: 0, width: 1280, height: 900 },
      insets: { top: 0, left: 0, right: 0, bottom: 0 },
    }}
  >
    <ThemeProvider>{node}</ThemeProvider>
  </SafeAreaProvider>
);

/** A leaf that shows its `label` prop and has content when `label` is not empty. */
const registerProbe = (more: Partial<ManifestEntry> = {}) =>
  registerComponent({
    type: "Probe",
    kind: "leaf",
    defaultProps: {},
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    palette: { group: "", icon: "star" },
    props: [],
    render: ({ label }: { label?: string }) => <Text>{label}</Text>,
    hasContent: (props) => !!props.label,
    ...more,
  });

const probe = (id: string, label: string, layout: LayoutNode["layout"]) =>
  ({ id, type: "Probe", props: { label }, layout }) as LayoutNode;

const page = (
  items: LayoutNode[],
  grid: Partial<LayoutDocument["grid"]> = {},
): LayoutDocument => ({ ...doc, grid: { ...doc.grid, ...grid }, items });

const styleOf = (testID: string) =>
  StyleSheet.flatten(screen.getByTestId(testID).props.style);

describe("a node with no content", () => {
  it("is not drawn, and a container whose children are all undrawn is not either", async () => {
    registerProbe();
    const document = page([
      probe("a", "Shown", { x: 0, y: 0, w: 6, h: 2 }),
      probe("b", "", { x: 6, y: 0, w: 6, h: 2 }),
      {
        id: "empty",
        type: "Paper",
        props: {},
        columns: 6,
        layout: { x: 0, y: 2, w: 6, h: 2 },
        children: [probe("c", "", { x: 0, y: 0, w: 6, h: 1 })],
      },
      {
        id: "kept",
        type: "Paper",
        props: {},
        columns: 6,
        layout: { x: 6, y: 2, w: 6, h: 2 },
        children: [
          probe("d", "", { x: 0, y: 0, w: 3, h: 1 }),
          probe("e", "Inside", { x: 3, y: 0, w: 3, h: 1 }),
        ],
      },
    ]);
    await render(
      wrap(<LayoutView document={document} host={host} testID="v" />),
    );
    expect(screen.getByText("Shown")).toBeTruthy();
    expect(screen.getByText("Inside")).toBeTruthy();
    expect(screen.queryByTestId("v-b")).toBeNull();
    expect(screen.queryByTestId("v-empty")).toBeNull();
    expect(screen.getByTestId("v-kept")).toBeTruthy();
  });
});

describe("the cells a node leaves", () => {
  const sides = (hidden: boolean) =>
    page([
      probe("main", "Main", { x: 0, y: 0, w: 7, h: 2 }),
      probe("side", hidden ? "" : "Side", {
        x: 7,
        y: 0,
        w: 3,
        h: 2,
        yieldTo: "left",
      }),
    ]);

  it("go to the node beside it that yields left, as wide as both", async () => {
    registerProbe();
    await render(
      wrap(<LayoutView document={sides(false)} host={host} testID="v" />),
    );
    const before = styleOf("v-main");
    await render(
      wrap(<LayoutView document={sides(true)} host={host} testID="w" />),
    );
    const after = styleOf("w-main");
    expect(before.right).not.toBe(after.right);
    // Ten columns of twelve: two are left over on the right.
    expect(after.right).toBe(`${(2 / 12) * 100}%`);
    expect(screen.queryByTestId("w-side")).toBeNull();
  });
});

describe("the grid's fitRows and a bounded node", () => {
  it("divides the height into rows, and clips a bounded node to its rows", async () => {
    registerProbe({ bounded: true });
    const document = page([probe("a", "A", { x: 0, y: 0, w: 12, h: 2 })], {
      fitRows: 4,
    });
    await render(
      wrap(
        <LayoutView
          document={document}
          host={host}
          fillHeight={400}
          testID="v"
        />,
      ),
    );
    // 4 rows and 3 gaps of 16 in 400: a row is 88, two rows with their gap 192.
    expect(styleOf("v-a")).toMatchObject({ height: 192, overflow: "hidden" });
  });
});
