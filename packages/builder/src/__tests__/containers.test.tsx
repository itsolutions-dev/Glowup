// Containers: free placement on their grid, the spacing they take, the header
// that holds components, and the editor's words for them all.

import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@its/glowup-ui";

import { emptyHost } from "../BuilderHost";
import { checkDocument } from "../core/check";
import {
  emptyDocument,
  findNode,
  type LayoutDocument,
  type LayoutNode,
} from "../core/document";
import { migrateDocument } from "../core/importJson";
import { arrangementOf } from "../core/layout";
import {
  insertNode,
  moveNode,
  placeNode,
  setArrangement,
  setProps,
  setSpacing,
  slotColumns,
} from "../core/operations";
import "../glowup/manifest";
import { Canvas } from "../editor/Canvas";
import {
  ENGLISH_LABELS,
  EditorLabelsContext,
  mergeLabels,
} from "../editor/labels";
import { Palette } from "../editor/Palette";
import { PropertiesPanel } from "../editor/PropertiesPanel";
import { useEditor, type Editor } from "../editor/useEditor";
import { LayoutView } from "../render/LayoutView";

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

const PAGE = { kind: "page" } as const;
const inside = (parent: string) => ({ kind: "children", parent }) as const;

/** A page with one container of `type`, `n1`. */
const withOne = (type: string): LayoutDocument =>
  insertNode(emptyDocument("t"), type, { slot: PAGE, cell: { x: 0, y: 0 } })
    .doc;

const node = (doc: LayoutDocument, id: string) =>
  findNode(doc, id) as LayoutNode;

describe("a grid container", () => {
  it("places, moves and resizes an icon button anywhere in a Paper", () => {
    const added = insertNode(withOne("Paper"), "IconButton", {
      slot: inside("n1"),
      cell: { x: 2, y: 2 },
    });
    expect(node(added.doc, added.id).layout).toEqual({
      x: 2,
      y: 2,
      w: 1,
      h: 1,
    });
    const moved = moveNode(added.doc, added.id, {
      slot: inside("n1"),
      cell: { x: 0, y: 3 },
    });
    expect(node(moved, added.id).layout).toMatchObject({ x: 0, y: 3 });
    const sized = placeNode(moved, added.id, { x: 0, y: 3, w: 4, h: 2 });
    expect(node(sized, added.id).layout).toMatchObject({ w: 4, h: 2 });
    expect(checkDocument(sized)).toEqual([]);
  });
});

describe("a new container", () => {
  it.each([
    "Stack",
    "VStack",
    "HStack",
    "Toolbar",
    "CardActions",
    "ListSection",
    "FormControl",
    "PageHeader",
  ])("%s starts as a grid", (type) => {
    const doc = withOne(type);
    expect(arrangementOf(node(doc, "n1"))).toBe("grid");
    expect(node(doc, "n1").columns).toBe(node(doc, "n1").layout!.w);
    expect(checkDocument(doc)).toEqual([]);
  });
});

describe("a flow container's arrangement", () => {
  const stack = () => {
    // A new row is a grid: put back in a row, as a saved one is.
    let doc = setArrangement(withOne("HStack"), "n1", "flow");
    for (const type of ["Button", "IconButton"]) {
      doc = insertNode(doc, type, { slot: inside("n1"), index: 9 }).doc;
    }
    return doc;
  };

  it("goes to a grid with its children in cells, in order, and back", () => {
    const grid = setArrangement(stack(), "n1", "grid");
    expect(arrangementOf(node(grid, "n1"))).toBe("grid");
    expect(slotColumns(grid, inside("n1"))).toBe(6);
    expect(node(grid, "n1").children!.map((one) => one.layout)).toEqual([
      { x: 0, y: 0, w: 3, h: 1, auto: true },
      { x: 3, y: 0, w: 1, h: 1, auto: true },
    ]);
    expect(checkDocument(grid)).toEqual([]);
    const flow = setArrangement(grid, "n1", "flow");
    expect(flow).toEqual(stack());
  });

  it("is kept by the importer, and a flow one stays flow", () => {
    for (const doc of [stack(), setArrangement(stack(), "n1", "grid")]) {
      const read = migrateDocument(structuredClone(doc));
      expect(read).toEqual({ document: doc, dropped: [] });
    }
  });

  it("is chosen in the inspector", async () => {
    let editor!: Editor;
    const Harness = () => {
      const current = useEditor(stack());
      useEffect(() => {
        editor = current;
      });
      return (
        <EditorLabelsContext.Provider value={ENGLISH_LABELS}>
          <PropertiesPanel editor={current} />
        </EditorLabelsContext.Provider>
      );
    };
    await render(wrap(<Harness />));
    await act(async () => editor.select("n1"));
    await fireEvent.press(screen.getByText("Appearance"));
    expect(screen.getByText("Arrangement")).toBeTruthy();
    expect(screen.getByText("Inner padding")).toBeTruthy();
  });
});

describe("spacing", () => {
  it("is on the scale, on a container and on the page", () => {
    const doc = withOne("Paper");
    expect(node(doc, "n1")).toMatchObject({ gap: 8, padding: 8 });
    expect(setSpacing(doc, "n1", "gap", 5)).toBe(doc);
    const spaced = setSpacing(
      setSpacing(doc, "n1", "padding", 24),
      null,
      "padding",
      32,
    );
    expect(node(spaced, "n1").padding).toBe(24);
    expect(spaced.grid.padding).toBe(32);
    expect("gap" in node(setSpacing(doc, "n1", "gap", undefined), "n1")).toBe(
      false,
    );
    expect(checkDocument(spaced)).toEqual([]);
  });

  it("is drawn the same by the view and the canvas", async () => {
    let doc = withOne("Paper");
    doc = insertNode(doc, "IconButton", {
      slot: inside("n1"),
      cell: { x: 0, y: 1 },
    }).doc;
    doc = setSpacing(setSpacing(doc, "n1", "gap", 24), "n1", "padding", 4);
    // A row and the gap above the second row.
    const view = await render(
      wrap(<LayoutView document={doc} host={emptyHost} testID="view" />),
    );
    const tops = () =>
      screen
        .root!.queryAll(
          (one) => StyleSheet.flatten(one.props.style)?.top === 72,
        )
        .map((one) => one.props.testID);
    expect(tops().length).toBeGreaterThan(0);
    const padded = () =>
      screen.root!.queryAll(
        (one) => StyleSheet.flatten(one.props.style)?.paddingTop === 4,
      ).length;
    expect(padded()).toBeGreaterThan(0);
    await view.unmount();
    const Harness = () => <Canvas editor={useEditor(doc)} />;
    await render(wrap(<Harness />));
    expect(tops().length).toBeGreaterThan(0);
    expect(padded()).toBeGreaterThan(0);
  });
});

describe("the page header", () => {
  it("takes components in its actions, on a grid", async () => {
    const header = withOne("PageHeader");
    expect(node(header, "n1")).toMatchObject({ columns: 12, children: [] });
    const { doc, id } = insertNode(header, "Button", {
      slot: inside("n1"),
      cell: { x: 4, y: 0 },
    });
    expect(node(doc, id).layout).toMatchObject({ x: 4, y: 0 });
    expect(checkDocument(doc)).toEqual([]);
    await render(wrap(<LayoutView document={doc} host={emptyHost} />));
    expect(screen.getByText("Button")).toBeTruthy();
    expect(screen.getByText("Title")).toBeTruthy();
  });

  it("saved as a leaf, still opens and takes a drop", () => {
    const old = withOne("PageHeader");
    const { columns: _c, children: _k, gap: _g, ...leaf } = node(old, "n1");
    const doc = { ...old, items: [leaf] };
    expect(checkDocument(doc)).toEqual([]);
    const added = insertNode(doc, "Button", { slot: inside("n1"), index: 0 });
    expect(node(added.doc, "n1").children).toHaveLength(1);
  });
});

describe("a measured height", () => {
  it("grows the edited container on its first measure only", async () => {
    let editor!: Editor;
    const initial = withOne("Paper");
    const Harness = () => {
      const current = useEditor(initial);
      useEffect(() => {
        editor = current;
      });
      return <Canvas editor={current} />;
    };
    await render(wrap(<Harness />));
    await act(async () =>
      editor.apply(setProps(editor.doc, "n1", { elevation: 3 })),
    );
    const measure = (height: number) =>
      fireEvent(screen.getByTestId("frame-n1"), "layout", {
        nativeEvent: { layout: { x: 0, y: 0, width: 0, height } },
      });
    await measure(300);
    const grown = editor.doc;
    expect(node(grown, "n1").layout!.h).toBeGreaterThan(4);
    await measure(900);
    expect(editor.doc).toBe(grown);
  });
});

describe("the editor's words", () => {
  it("name the components and props in Italian, and add the app's", () => {
    const italian = mergeLabels({ components: { SectionTable: "Tabella" } });
    expect(italian.components).toMatchObject({
      Typography: "Testo",
      Button: "Pulsante",
      Card: "Scheda",
      SectionTable: "Tabella",
    });
    expect(italian.props.Variant).toBe("Stile");
    expect(mergeLabels(ENGLISH_LABELS).components).toEqual({});
    expect(mergeLabels(ENGLISH_LABELS).add).toBe("Add");
  });

  it("show in the palette", async () => {
    const Harness = () => (
      <Palette editor={useEditor(emptyDocument("t"))} canDrag={false} />
    );
    await render(wrap(<Harness />));
    expect(screen.getByText("Pulsante")).toBeTruthy();
    expect(screen.getByText("Testo")).toBeTruthy();
    expect(screen.queryByText("Typography")).toBeNull();
  });
});
