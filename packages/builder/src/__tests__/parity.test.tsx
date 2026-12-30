// The canvas shows what the page will show: the same rows, the same fills and
// the same spacing for one document, in `LayoutView` and on the canvas.

import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { fitRowHeight, ThemeProvider } from "@its/glowup-ui";

import { emptyHost } from "../BuilderHost";
import {
  findNode,
  type LayoutDocument,
  type LayoutNode,
} from "../core/document";
import "../glowup/manifest";
import { Canvas, type PageSize } from "../editor/Canvas";
import { ENGLISH_LABELS, EditorLabelsContext } from "../editor/labels";
import { useEditor, type Editor } from "../editor/useEditor";
import { LayoutView } from "../render/LayoutView";

const HEIGHT = 600;
const GAP = 16;
const ROWS = 15;

const paper = (
  id: string,
  layout: LayoutNode["layout"],
  more: Partial<LayoutNode> = {},
): LayoutNode => ({
  id,
  type: "Paper",
  props: {},
  layout,
  columns: layout!.w,
  children: [],
  ...more,
});

const doc: LayoutDocument = {
  format: "glowup-layout",
  version: 2,
  name: "parity",
  grid: { columns: 12, rowHeight: 8, gap: GAP, fitRows: ROWS },
  items: [
    paper("n1", { x: 0, y: 0, w: 6, h: 3 }),
    paper("n2", { x: 6, y: 0, w: 6, h: 3, fill: true }),
    paper("n3", { x: 0, y: 3, w: 6, h: 2 }),
  ],
};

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

let editor: Editor;
const Harness = ({
  initial,
  pageSize,
}: {
  initial: LayoutDocument;
  pageSize?: PageSize;
}) => {
  const current = useEditor(initial);
  useEffect(() => {
    editor = current;
  });
  return (
    <EditorLabelsContext.Provider value={ENGLISH_LABELS}>
      <Canvas editor={current} pageSize={pageSize} />
    </EditorLabelsContext.Provider>
  );
};

const style = (testID: string) =>
  StyleSheet.flatten(screen.getByTestId(testID).props.style);

/** An item of a `LayoutView` with `testID="view"`: its top and height. */
const viewBox = (id: string) => {
  const { top, height } = style("view-" + id);
  return { top, height };
};

/** A box of the canvas's edit layer. */
const editBox = (id: string) => {
  const { top, height } = style("place-" + id);
  return { top, height };
};

const drawView = async (shown: LayoutDocument, fillHeight = HEIGHT) => {
  const view = await render(
    wrap(
      <LayoutView
        document={shown}
        host={emptyHost}
        fillHeight={fillHeight}
        testID="view"
      />,
    ),
  );
  const boxes = Object.fromEntries(
    shown.items.map((node) => [node.id, viewBox(node.id)]),
  );
  await view.unmount();
  return boxes;
};

describe("the canvas and the view", () => {
  it("place a fill-and-fitRows page the same", async () => {
    const view = await drawView(doc);
    const row = fitRowHeight(HEIGHT, ROWS, 8, GAP);
    expect(view.n1).toEqual({ top: 0, height: 3 * row + 2 * GAP });
    expect(view.n2).toEqual({ top: 0, height: HEIGHT });

    await render(wrap(<Harness initial={doc} pageSize={{ height: HEIGHT }} />));
    for (const id of ["n1", "n2", "n3"]) {
      expect(editBox(id)).toEqual(view[id]);
    }
    expect(style("canvas-page").minHeight).toBe(HEIGHT);
  });

  it("take the canvas's own height when the app gives no page size", async () => {
    await render(wrap(<Harness initial={doc} />));
    await fireEvent(screen.getByTestId("canvas-viewport"), "layout", {
      nativeEvent: {
        layout: { x: 0, y: 0, width: 900, height: HEIGHT + 72 },
      },
    });
    expect(editBox("n2")).toEqual({ top: 0, height: HEIGHT });
  });

  it("keep the page's padding out of the rows, the same way", async () => {
    const padded = { ...doc, grid: { ...doc.grid, padding: 16 } };
    const view = await drawView(padded);
    expect(view.n2.height).toBe(HEIGHT - 32);
    await render(
      wrap(<Harness initial={padded} pageSize={{ height: HEIGHT }} />),
    );
    expect(editBox("n2")).toEqual(view.n2);
    expect(style("edit-layer")).toMatchObject({ top: 16, left: 16 });
  });

  it("draws the page as wide as the app's, sideways when it does not fit", async () => {
    await render(
      wrap(
        <Harness initial={doc} pageSize={{ width: 1100, height: HEIGHT }} />,
      ),
    );
    expect(style("canvas-frame").width).toBe(1100);
    expect(screen.queryByTestId("canvas-sideways")).toBeNull();
    await fireEvent(screen.getByTestId("canvas-viewport"), "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 800, height: 700 } },
    });
    expect(screen.getByTestId("canvas-sideways")).toBeTruthy();
  });

  it("fills a node resized down to the page's last row", async () => {
    await render(wrap(<Harness initial={doc} pageSize={{ height: HEIGHT }} />));
    await fireEvent(screen.getByTestId("tap-n3"), "responderRelease");
    const pull = async (rows: number) => {
      const row = fitRowHeight(HEIGHT, ROWS, 8, GAP) + GAP;
      const handle = screen.getByLabelText("Resize s");
      const at = (y: number) => ({ nativeEvent: { pageX: 0, pageY: y } });
      await fireEvent(handle, "responderGrant", at(0));
      await fireEvent(handle, "responderMove", at(rows * row));
      await fireEvent(handle, "responderRelease", at(rows * row));
    };
    // n3 stands on rows 3 and 4 of 15: ten more reach the last one.
    await pull(10);
    expect(findNode(editor.doc, "n3")!.layout).toMatchObject({
      h: 12,
      fill: true,
    });
    const view = await drawView(editor.doc);
    expect(view.n3.top + view.n3.height).toBe(HEIGHT);
  });
});
