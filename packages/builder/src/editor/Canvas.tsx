// The canvas: the render tree with the edit layer over it, in a scroll view
// that scrolls by itself while something is dragged near its edges (§17).
//
// While a node is dragged, the render tree draws a draft — the document with
// the node at its landing cells and what it lands on pushed down — and the
// edit layer draws that grid's cells. The edit layer's boxes and zones stay on
// the committed document: zones that moved with the draft would pull the
// target out from under the pointer and back, and the dragged box would be
// unmounted when the draft moved it to another grid.

import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
} from "react";
import { StyleSheet, View } from "react-native";
import {
  Chip,
  DragDropProvider,
  gridRowsFor,
  ScrollArea,
  Typography,
  useDragScroll,
  useDragState,
  useTheme,
  ViewportProvider,
  type DragEndEvent,
  type Theme,
} from "@its/glowup-ui";

import {
  applyPlan,
  type DropPlan,
  dropTarget,
  targetKey,
} from "../core/canvasMath";
import {
  findNode,
  type GridPlacement,
  type LayoutDocument,
  type LayoutNode,
  type NodeId,
  slotNodes,
  slotOf,
  walk,
} from "../core/document";
import { growToFit, placeNode, slotColumns, slotKey } from "../core/operations";
import { entryFor } from "../core/registry";
import { createRects, RectsProvider, useRects } from "../render/rects";
import { RenderTree } from "../render/RenderTree";
import {
  EditLayer,
  type Landing,
  type ResizeHandler,
  type SelectionAction,
} from "./EditLayer";
import { useLabels } from "./labels";
import {
  drawnCells,
  settledPageRows,
  type FloatSizes,
  type MeasuredRows,
} from "./settled";
import type { Editor } from "./useEditor";

const GROWS = new Set(["grid", "flow", "tabs"]);

/** The height of `rows` rows with the gaps between them. */
const rowsHeight = (doc: LayoutDocument, rows: number) =>
  rows * doc.grid.rowHeight + (rows - 1) * doc.grid.gap;

/**
 * Where the dragged node would land, as one object per landing place: the
 * caller re-renders once per cell crossed, not once per pixel (§18).
 */
const useDropPlan = (doc: LayoutDocument): DropPlan | null => {
  const last = useRef<{ key: string | null; plan: DropPlan | null }>({
    key: null,
    plan: null,
  });
  return useDragState((state) => {
    const plan = state.active
      ? dropTarget(doc, state.active, state.over)
      : null;
    const key = targetKey(plan);
    if (key !== last.current.key) last.current = { key, plan };
    return last.current.plan;
  });
};

/** The draft on screen, by the gesture that made it: what a drop or a let-go commits. */
type Drawn = MutableRefObject<{
  key: string;
  doc: LayoutDocument;
  id: NodeId;
} | null>;

const resizeKey = (id: NodeId, p: GridPlacement) =>
  "resize:" + id + ":" + [p.x, p.y, p.w, p.h].join(",");

/**
 * The nodes that float over a grid, which have no box on it: a strip at the
 * canvas's edge selects them.
 */
const FloatingStrip = ({ editor }: { editor: Editor }) => {
  const labels = useLabels();
  const floating = useMemo(
    () => walk(editor.doc).filter((node) => node.float),
    [editor.doc],
  );
  if (floating.length === 0) return null;
  return (
    <View testID="canvas-floating" style={styles.strip}>
      <Typography variant="labelMedium" color="onSurfaceVariant">
        {labels.floating}
      </Typography>
      {floating.map((node) => (
        <Chip
          key={node.id}
          testID={`floating-${node.id}`}
          label={node.type}
          icon="layers-outline"
          variant="outlined"
          size="small"
          selected={editor.selected === node.id}
          onClick={() => editor.select(node.id)}
        />
      ))}
    </View>
  );
};

const CanvasBody = ({
  editor,
  drawnRef,
  width,
  stacked,
  selectionActions,
}: {
  editor: Editor;
  drawnRef: Drawn;
  width?: number;
  stacked: boolean;
  selectionActions?: (node: LayoutNode) => SelectionAction[];
}) => {
  const scroll = useDragScroll();
  const { theme } = useTheme();
  const labels = useLabels();
  const themed = useMemo(() => makeStyles(theme), [theme]);
  // The page at a device's width (§17): its components see that width. At a
  // phone's the grids stack, as a phone will draw them, and nothing aims at a
  // cell: no drag, no handles, no growing to the stacked heights.
  const { doc, amend } = editor;
  const plan = useDropPlan(doc);
  const placeholders = useMemo(
    () => ({ empty: labels.emptyContainer, library: labels.libraryWidget }),
    [labels],
  );

  // A resize in progress: drawn like a move, committed when let go (§11.4).
  const [resizing, setResizing] = useState<{
    id: NodeId;
    placement: GridPlacement;
  } | null>(null);
  const { apply } = editor;
  const onResize = useCallback<ResizeHandler>(
    (id, placement, done) => {
      if (!done) {
        // Once per cell: a move inside the same cell keeps the same draft.
        return setResizing((prev) =>
          prev &&
          resizeKey(prev.id, prev.placement) === resizeKey(id, placement)
            ? prev
            : { id, placement },
        );
      }
      setResizing(null);
      const key = resizeKey(id, placement);
      apply(
        drawnRef.current?.key === key
          ? drawnRef.current.doc
          : placeNode(doc, id, placement),
      );
    },
    [apply, doc, drawnRef],
  );
  const onResizeCancel = useCallback(() => setResizing(null), []);
  const [pageWidth, setPageWidth] = useState(0);
  // The rows each auto node's content takes as drawn: the edit layer's
  // boxes, cells and landing settle with them, as the render tree does.
  const [rows, setRows] = useState<MeasuredRows>({});
  const { rowHeight, gap } = doc.grid;
  const onAutoHeight = useCallback(
    (id: NodeId, height: number) => {
      const measured = gridRowsFor(height, rowHeight, gap);
      setRows((now) =>
        now[id] === measured ? now : { ...now, [id]: measured },
      );
    },
    [rowHeight, gap],
  );
  // The size each floating node is drawn at: no cell is painted under it.
  const [floats, setFloats] = useState<FloatSizes>({});
  const onFloatSize = useCallback(
    (id: NodeId, width: number, height: number) =>
      setFloats((now) =>
        now[id]?.width === width && now[id]?.height === height
          ? now
          : { ...now, [id]: { width, height } },
      ),
    [],
  );
  const rects = useRects();

  // The draft, and the node it places.
  const placed = useMemo(() => {
    if (plan) return applyPlan(doc, plan);
    if (resizing) {
      return {
        doc: placeNode(doc, resizing.id, resizing.placement),
        id: resizing.id,
      };
    }
    return null;
  }, [doc, plan, resizing]);
  const draft = placed?.doc ?? null;
  // Committing the very draft that was drawn keeps its node objects, so the
  // heights the render tree measured on it still count (and a cancelled
  // gesture's do not: the old objects come back).
  useEffect(() => {
    const key = plan
      ? targetKey(plan)
      : resizing
        ? resizeKey(resizing.id, resizing.placement)
        : null;
    drawnRef.current = placed && key ? { key, ...placed } : null;
  }, [placed, drawnRef, plan, resizing]);
  const landing = useMemo((): Landing | null => {
    const id = placed?.id;
    const slot = plan?.dest.slot ?? (id ? slotOf(doc, id) : null);
    const columns = slot && draft ? slotColumns(draft, slot) : null;
    if (!id || !slot || !draft || columns === null) return null;
    // Where the render tree draws the draft: auto nodes settled, a fill to
    // the bottom, floating nodes at their corners.
    const inner =
      slot.kind === "page" ? null : rects.get(`inner:${slot.parent}`);
    const drawn = drawnCells({
      nodes: slotNodes(draft, slot),
      columns,
      grid: draft.grid,
      rows,
      floats,
      margin: theme.spacing.m,
      width: inner ? inner.width : pageWidth,
      height: inner?.height,
    });
    const placement = drawn.placements.get(id);
    if (!placement) return null;
    return {
      slot: slotKey(slot),
      placement,
      // The node itself too: no cell is drawn over it, its landing rect is.
      taken: drawn.taken,
      pageRows: settledPageRows(draft.items, rows, true),
      moving: plan !== null,
    };
  }, [doc, draft, placed, plan, rows, floats, rects, theme, pageWidth]);

  // A container grows to hold its content (§11.3.5), folded into the edit
  // that made it grow: only one the present edit changed (operations rebuild
  // what they touch, and keep the rest), so opening, measuring again or
  // undoing writes nothing. Leaves never grow: their content scrolls in them.
  // An `auto` or `fill` container's height is drawn, never written
  // (`growToFit`). A draft's measurements are not the document's: they wait
  // for the drop.
  const onContentHeight = useCallback(
    (id: NodeId, height: number) => {
      amend((current, edited) => {
        const node = findNode(current, id);
        return edited &&
          node &&
          node !== findNode(edited, id) &&
          GROWS.has(entryFor(node.type)?.kind ?? "")
          ? growToFit(current, id, height)
          : current;
      });
    },
    [amend],
  );

  const shown = draft ?? doc;
  return (
    <ScrollArea
      {...scroll}
      style={[styles.scroller, themed.backdrop]}
      contentContainerStyle={styles.content}
    >
      {stacked ? (
        <Typography
          variant="bodySmall"
          color="onSurfaceVariant"
          style={styles.note}
        >
          {labels.stackedNote}
        </Typography>
      ) : null}
      <FloatingStrip editor={editor} />
      <View
        testID="canvas-frame"
        style={[
          themed.frame,
          width !== undefined && {
            width,
            maxWidth: "100%",
            alignSelf: "center",
          },
        ]}
      >
        {/* Outside the page's width, so the page is exactly the device's. */}
        <View pointerEvents="none" style={themed.outline} />
        <View
          style={{
            minHeight: rowsHeight(
              doc,
              settledPageRows(shown.items, rows, draft !== null),
            ),
          }}
        >
          <ViewportProvider width={width}>
            <RenderTree
              doc={shown}
              dimmed={plan && placed ? placed.id : null}
              tabs={editor.tabs}
              stacked={stacked}
              placeholders={placeholders}
              onContentHeight={draft || stacked ? undefined : onContentHeight}
              onAutoHeight={stacked ? undefined : onAutoHeight}
              onFloatSize={stacked ? undefined : onFloatSize}
            />
          </ViewportProvider>
          <View
            testID="edit-layer"
            style={StyleSheet.absoluteFill}
            onLayout={(event) => setPageWidth(event.nativeEvent.layout.width)}
          >
            <EditLayer
              doc={doc}
              editor={editor}
              landing={landing}
              pageWidth={pageWidth}
              rows={rows}
              floats={floats}
              stacked={stacked}
              onResize={onResize}
              onResizeCancel={onResizeCancel}
              selectionActions={selectionActions}
            />
          </View>
        </View>
      </View>
    </ScrollArea>
  );
};

export const Canvas = ({
  editor,
  left,
  width,
  stacked = false,
  selectionActions,
  onDragStart,
  onDragFinish,
}: {
  /** A drag began (a sheet it started in gets out of the way). */
  onDragStart?: () => void;
  /** A drag ended, dropped or cancelled. */
  onDragFinish?: () => void;
  editor: Editor;
  /** The page's width in dp; left out, the whole canvas (§17). */
  width?: number;
  /** A phone's arrangement: the grids stack, nothing is dragged or resized. */
  stacked?: boolean;
  /** The app's actions on the selected node, beside duplicate and delete. */
  selectionActions?: (node: LayoutNode) => SelectionAction[];
  /** Drawn left of the canvas, inside its drag and drop: what it adds from. */
  left?: React.ReactNode;
}) => {
  const rects = useMemo(() => createRects(), []);
  const drawnRef: Drawn = useRef(null);
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    onDragFinish?.();
    const plan = dropTarget(editor.doc, active, over);
    if (!plan) return;
    const drawn = drawnRef.current;
    const placed =
      drawn?.key === targetKey(plan) ? drawn : applyPlan(editor.doc, plan);
    editor.apply(placed.doc);
    if (plan.source.kind === "new" && placed.id) editor.select(placed.id);
    // Dropped on a tab: its panel is shown, with the node in it.
    const { slot } = plan.dest;
    if (slot.kind === "tab") editor.showTab(slot.parent, slot.tab);
  };
  return (
    <RectsProvider value={rects}>
      <DragDropProvider
        onDragStart={onDragStart}
        onDragEnd={onDragEnd}
        onDragCancel={onDragFinish}
      >
        <View style={styles.row}>
          {left}
          <CanvasBody
            editor={editor}
            drawnRef={drawnRef}
            width={width}
            stacked={stacked}
            selectionActions={selectionActions}
          />
        </View>
      </DragDropProvider>
    </RectsProvider>
  );
};

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row" },
  scroller: { flexGrow: 1, flexShrink: 1 },
  // Room above the top row for a selected node's label and buttons, which a
  // scroll view would otherwise clip; room below for the last row's handles.
  content: { paddingTop: 48, paddingBottom: 24, paddingHorizontal: 24 },
  // As far above the page as the content's top padding: the selection's label fits between.
  note: { textAlign: "center", marginBottom: 48 },
  strip: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginBottom: 48,
  },
});

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    backdrop: { backgroundColor: theme.colors.surfaceContainer },
    frame: { backgroundColor: theme.colors.surface },
    outline: {
      position: "absolute",
      top: -1,
      right: -1,
      bottom: -1,
      left: -1,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },
  });
