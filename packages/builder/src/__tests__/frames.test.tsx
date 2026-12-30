import React from "react";
import { Text } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@its/glowup-ui";
import { PivotEngine } from "@its/glowup-pivot";

import type { BuilderHost } from "../BuilderHost";
import { checkDocument } from "../core/check";
import { emptyDocument, type LayoutDocument } from "../core/document";
import { parseLayout } from "../core/importJson";
import { canPlace, insertNode, setArrangement } from "../core/operations";
import { entryFor } from "../core/registry";
import "../glowup/pivot";
import { LayoutView } from "../render/LayoutView";

const cell = { x: 0, y: 0, w: 12, h: 2 };

const draw = (doc: LayoutDocument, host: Partial<BuilderHost> = {}) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 1280, height: 900 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider>
        <LayoutView
          document={doc}
          host={{
            resolveBinding: () => undefined,
            actionAvailable: () => false,
            runAction: () => {},
            ...host,
          }}
        />
      </ThemeProvider>
    </SafeAreaProvider>,
  );

const page = (...items: LayoutDocument["items"]): LayoutDocument => ({
  ...emptyDocument("t"),
  items,
});

describe("FAB and SpeedDial", () => {
  it("float over a grid: placed floating, refused in a flow, held to a float by the check", () => {
    for (const type of ["FAB", "SpeedDial"]) {
      const { doc, id } = insertNode(emptyDocument("t"), type, {
        slot: { kind: "page" },
        index: 0,
      });
      expect(doc.items[0].float).toEqual({ corner: "bottomRight" });
      expect(checkDocument(doc)).toEqual([]);

      const cellOnly = structuredClone(doc);
      delete cellOnly.items[0].float;
      expect(checkDocument(cellOnly)).toEqual([
        `${id}: a ${type} floats, it has no cell`,
      ]);

      const added = insertNode(doc, "HStack", {
        slot: { kind: "page" },
        index: 0,
      });
      expect(
        canPlace(setArrangement(added.doc, added.id, "flow"), type, {
          kind: "children",
          parent: added.id,
        }),
      ).toBe(false);
    }
  });

  it("an imported one without a float is set floating; in a flow it is dropped", () => {
    const text = JSON.stringify({
      ...page(),
      items: [
        { id: "n1", type: "FAB", props: {}, layout: cell },
        {
          id: "n2",
          type: "HStack",
          props: {},
          layout: { x: 0, y: 2, w: 6, h: 1 },
          children: [{ id: "n3", type: "FAB", props: {} }],
        },
      ],
    });
    const result = parseLayout(text);
    if (!result.ok) throw new Error(result.error);
    expect(result.doc.items[0].float).toEqual({ corner: "bottomRight" });
    expect(result.doc.items[1].children).toEqual([]);
    expect(result.notes.join("\n")).toMatch(/Dropped n3/);
  });
});

describe("TabbedPanel", () => {
  const tabs: LayoutDocument = page({
    id: "n1",
    type: "TabbedPanel",
    props: { trailing: { $bind: { key: "total" } } },
    layout: { x: 0, y: 0, w: 12, h: 4 },
    tabs: [
      { label: "Deals", badge: 4, columns: 12, children: [] },
      {
        label: "Sales",
        badge: { $bind: { key: "sales" } },
        columns: 12,
        children: [],
      },
    ],
  });

  it("a tab's badge is written or bound, and trailing is the host's node", async () => {
    await draw(tabs, {
      resolveBinding: (binding) =>
        binding.key === "total" ? <Text>€ 234</Text> : 16,
    });
    expect(screen.getByText("4")).toBeTruthy();
    expect(screen.getByText("16")).toBeTruthy();
    expect(screen.getByText("€ 234")).toBeTruthy();
  });
});

describe("PageHeader", () => {
  const header = page({
    id: "n1",
    type: "PageHeader",
    props: {
      title: "Customers",
      subtitle: "34 of 34",
      variant: "card",
      actions: [
        { label: "Export", action: { use: "export" } },
        { label: "Import", action: { use: "import" } },
      ],
    },
    layout: cell,
  });

  it("draws the actions the host can run, and runs them through it", async () => {
    const runAction = jest.fn();
    await draw(header, {
      actionAvailable: (ref) => ref.use === "export",
      runAction,
    });
    expect(screen.getByText("Customers")).toBeTruthy();
    expect(screen.getByText("34 of 34")).toBeTruthy();
    expect(screen.queryByText("Import")).toBeNull();
    await fireEvent.press(screen.getByText("Export"));
    expect(runAction).toHaveBeenCalledWith({ use: "export" });
  });
});

describe("PageHeader backAction", () => {
  const withBack = page({
    id: "n1",
    type: "PageHeader",
    props: {
      title: "Customers",
      backAction: { $action: { use: "back" } },
    },
    layout: cell,
  });

  it("draws the back arrow when the host can run it, and runs it", async () => {
    const runAction = jest.fn();
    await draw(withBack, { actionAvailable: () => true, runAction });
    await fireEvent.press(screen.getByLabelText("Back"));
    expect(runAction).toHaveBeenCalledWith({ use: "back" });
  });

  it("leaves out only the arrow when it cannot, never the header", async () => {
    await draw(withBack, { actionAvailable: () => false });
    expect(screen.getByText("Customers")).toBeTruthy();
    expect(screen.queryByLabelText("Back")).toBeNull();
  });
});

describe("PivotGrid", () => {
  it("is a leaf with a sample engine, and draws nothing without the host's", async () => {
    const entry = entryFor("PivotGrid");
    expect(entry?.kind).toBe("leaf");
    expect(entry?.mock?.().engine).toBeInstanceOf(PivotEngine);
    const doc = page({
      id: "n1",
      type: "PivotGrid",
      props: { engine: { $bind: { key: "pivot" } } },
      layout: { x: 0, y: 0, w: 12, h: 6 },
    });
    // With the host's engine the grid draws its rows; without, nothing is drawn.
    const engine = entry!.mock!().engine;
    await draw(doc, { resolveBinding: () => engine });
    expect(await screen.findByText("North")).toBeTruthy();
    await screen.unmount();
    await draw(doc);
    expect(screen.queryByText("North")).toBeNull();
  });
});
