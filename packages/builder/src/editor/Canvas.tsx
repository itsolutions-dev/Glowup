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
import { ScrollView, StyleSheet, View } from "react-native";
import {
  Chip,
  DragDropProvider,
  fitRowHeight,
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
import {
  growToFit,
  placeNode,
  setLayoutFlag,
  slotColumns,
  slotKey,
} from "../core/operations";
import { arrangementOf, slotGrid } from "../core/layout";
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
  type MeasuredHeights,
} from "./settled";
import type { Editor } from "./useEditor";

const GROWS = new Set(["grid", "flow", "tabs"]);

/** The canvas's padding around the page: above (the selection's label), below, aside. */
const PAD = { top: 48, bottom: 24, side: 24 };

/** The page area the app draws the document in, in dp: what `LayoutView` fills. */
export interface PageSize {
  width?: number;
  height: number;
}

/** How the page stands on the canvas, for a drop, a resize and a growth. */
interface PageMetrics {
  /** The height the grid fills, the page's padding left out; undefined when unknown. */
  height?: number;
  /** A page row as drawn (`fitRows` divides the height). */
  rowHeight: number;
}

const metricsOf = (
  doc: LayoutDocument,
  pageHeight: number | undefined,
): PageMetrics => {
  const { rowHeight, gap, fitRows, padding = 0 } = doc.grid;
  const height =
    pageHeight === undefined
      ? undefined
      : Math.max(0, pageHeight - 2 * padding);
  return {
    height,
    rowHeight:
      fitRows && height !== undefined
        ? fitRowHeight(height, fitRows, rowHeight, gap)
        : rowHeight,
  };
};

/**
 * A resize committed or drawn: on the page, a node pulled down to the last row
 * the page shows fills it (`fill`), and one pulled up from there no longer
 * does; in a container, pulling a fill's height takes the fill away.
 */
const resized = (
  doc: LayoutDocument,
  id: NodeId,
  placement: GridPlacement,
  page: PageMetrics,
): LayoutDocument => {
  const next = placeNode(doc, id, placement);
  const slot = slotOf(doc, id);
  const node = findNode(doc, id);
  if (!slot || !node?.layout || node.layout.auto) return next;
  const { gap, fitRows } = doc.grid;
  if (slot.kind === "page" && page.height !== undefined) {
    // The last row of the page: `fitRows` divides it into exactly so many.
    const rows =
      fitRows ?? Math.floor((page.height + gap) / (page.rowHeight + gap));
    const pulled =
      placement.y + placement.h !== node.layout.y + node.layout.h ||
      placement.h !== node.layout.h;
    return pulled
      ? setLayoutFlag(next, id, "fill", placement.y + placement.h >= rows)
      : next;
  }
  return node.layout.fill && placement.h !== node.layout.h
    ? setLayoutFlag(next, id, "fill", false)
    : next;
};

/** The height of `rows` rows with the gaps between them. */
const rowsHeight = (doc: LayoutDocument, rows: number) =>
  rows * doc.grid.rowHeight + (rows - 1) * doc.grid.gap;

/**
 * Where the dragged node would land, as one object per landing place: the
 * caller re-renders once per cell crossed, not once per pixel (§18).
 */
const useDropPlan = (
  doc: LayoutDocument,
  pageRowHeight: number,
): DropPlan | null => {
  const last = useRef<{ key: string | null; plan: DropPlan | null }>({
    key: null,
    plan: null,
  });
  return useDragState((state) => {
    const plan = state.active
      ? dropTarget(doc, state.active, state.over, pageRowHeight)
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
          label={labels.components[node.type] ?? node.type}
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
  pageHeight,
  pageWidth: given,
  overflows,
  selectionActions,
}: {
  editor: Editor;
  drawnRef: Drawn;
  width?: number;
  /** The page area's height, in dp; undefined when not known. */
  pageHeight?: number;
  /** The page area's width, when the app gives it. */
  pageWidth?: number;
  /** The page is wider than the canvas: it scrolls sideways. */
  overflows: boolean;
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
  const page = useMemo(() => metricsOf(doc, pageHeight), [doc, pageHeight]);
  const plan = useDropPlan(doc, page.rowHeight);
  const placeholders = useMemo(
    () => ({
      empty: labels.emptyContainer,
      library: labels.libraryWidget,
      names: labels.components,
    }),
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
          : resized(doc, id, placement, page),
      );
    },
    [apply, doc, drawnRef, page],
  );
  const onResizeCancel = useCallback(() => setResizing(null), []);
  const [pageWidth, setPageWidth] = useState(0);
  // The height each auto node's content takes as drawn: the edit layer's
  // boxes, cells and landing settle with them, as the render tree does.
  const [heights, setHeights] = useState<MeasuredHeights>({});
  const onAutoHeight = useCallback(
    (id: NodeId, height: number) =>
      setHeights((now) =>
        now[id] === height ? now : { ...now, [id]: height },
      ),
    [],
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
        doc: resized(doc, resizing.id, resizing.placement, page),
        id: resizing.id,
      };
    }
    return null;
  }, [doc, plan, resizing, page]);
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
    const grid = slotGrid(draft, slot, page.rowHeight);
    if (!grid) return null;
    const drawn = drawnCells({
      nodes: slotNodes(draft, slot),
      columns,
      grid,
      heights,
      floats,
      margin: theme.spacing.m,
      width: inner ? inner.width : pageWidth,
      height: inner ? inner.height : page.height,
    });
    const placement = drawn.placements.get(id);
    if (!placement) return null;
    return {
      slot: slotKey(slot),
      placement,
      // The node itself too: no cell is drawn over it, its landing rect is.
      taken: drawn.taken,
      pageRows: settledPageRows(
        draft.items,
        heights,
        { ...draft.grid, rowHeight: page.rowHeight },
        true,
        page.height,
      ),
      moving: plan !== null,
    };
  }, [
    doc,
    draft,
    placed,
    plan,
    heights,
    floats,
    rects,
    theme,
    pageWidth,
    page,
  ]);

  // A container grows to hold its content (§11.3.5), folded into the edit
  // that made it grow: only one the present edit changed (operations rebuild
  // what they touch, and keep the rest), so opening, measuring again or
  // undoing writes nothing. Leaves never grow: their content scrolls in them.
  // An `auto` or `fill` container's height is drawn, never written
  // (`growToFit`). A draft's measurements are not the document's: they wait
  // for the drop.
  // Only the first measure of a node object counts, and a grown one counts as
  // measured: a later measure of the same node (content loading, the window
  // resized, a preview switched) is no edit and writes nothing.
  const measuredNodes = useRef(new WeakSet<LayoutNode>());
  const onContentHeight = useCallback(
    (id: NodeId, height: number, drawn: LayoutNode) => {
      if (measuredNodes.current.has(drawn)) return;
      measuredNodes.current.add(drawn);
      amend((current, edited) => {
        const node = findNode(current, id);
        if (
          !edited ||
          !node ||
          node === findNode(edited, id) ||
          !GROWS.has(arrangementOf(node) ?? "")
        ) {
          return current;
        }
        const next = growToFit(current, id, height, page.rowHeight);
        const grown = next === current ? null : findNode(next, id);
        if (grown) measuredNodes.current.add(grown);
        return next;
      });
    },
    [amend, page.rowHeight],
  );

  const shown = draft ?? doc;
  const padding = shown.grid.padding ?? 0;
  const rows = settledPageRows(
    shown.items,
    heights,
    { ...shown.grid, rowHeight: page.rowHeight },
    draft !== null,
  );
  const contentHeight =
    rowsHeight(
      { ...shown, grid: { ...shown.grid, rowHeight: page.rowHeight } },
      rows,
    ) +
    2 * padding;
  const frameWidth = width ?? given;
  const frame = (
    <View
      testID="canvas-frame"
      style={[
        themed.frame,
        frameWidth !== undefined && {
          width: frameWidth,
          // A device's width shrinks with the canvas; the page area's does not.
          ...(width !== undefined ? { maxWidth: "100%" as const } : {}),
          alignSelf: "center",
        },
      ]}
    >
      {/* Outside the page's width, so the page is exactly the device's. */}
      <View pointerEvents="none" style={themed.outline} />
      <View
        testID="canvas-page"
        style={{ minHeight: Math.max(contentHeight, pageHeight ?? 0) }}
      >
        <ViewportProvider width={width}>
          <RenderTree
            doc={shown}
            dimmed={plan && placed ? placed.id : null}
            tabs={editor.tabs}
            stacked={stacked}
            placeholders={placeholders}
            pageHeight={pageHeight}
            onContentHeight={draft || stacked ? undefined : onContentHeight}
            onAutoHeight={stacked ? undefined : onAutoHeight}
            onFloatSize={stacked ? undefined : onFloatSize}
          />
        </ViewportProvider>
        {/* Where the screen ends, when the page is taller and scrolls. */}
        {pageHeight !== undefined && contentHeight > pageHeight ? (
          <View
            testID="canvas-page-end"
            pointerEvents="none"
            style={[themed.pageEnd, { top: pageHeight }]}
          />
        ) : null}
        <View
          testID="edit-layer"
          style={[
            StyleSheet.absoluteFill,
            padding > 0 && {
              top: padding,
              right: padding,
              bottom: padding,
              left: padding,
            },
          ]}
          onLayout={(event) => setPageWidth(event.nativeEvent.layout.width)}
        >
          <EditLayer
            doc={doc}
            editor={editor}
            landing={landing}
            pageWidth={pageWidth}
            pageHeight={page.height}
            pageRowHeight={page.rowHeight}
            heights={heights}
            floats={floats}
            stacked={stacked}
            onResize={onResize}
            onResizeCancel={onResizeCancel}
            selectionActions={selectionActions}
          />
        </View>
      </View>
    </View>
  );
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
      {overflows ? (
        // Room above for the top row's chrome, which this scroller would clip.
        <ScrollView
          horizontal
          testID="canvas-sideways"
          style={styles.sideways}
          contentContainerStyle={styles.sidewaysContent}
        >
          {frame}
        </ScrollView>
      ) : (
        frame
      )}
    </ScrollArea>
  );
};

export const Canvas = ({
  editor,
  left,
  width,
  stacked = false,
  pageSize,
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
  /**
   * The page area the app draws the document in: the canvas's page is that
   * wide and tall. Left out, as tall as the canvas.
   */
  pageSize?: PageSize;
  /** The app's actions on the selected node, beside duplicate and delete. */
  selectionActions?: (node: LayoutNode) => SelectionAction[];
  /** Drawn left of the canvas, inside its drag and drop: what it adds from. */
  left?: React.ReactNode;
}) => {
  const rects = useMemo(() => createRects(), []);
  const drawnRef: Drawn = useRef(null);
  // The canvas's own size: the page's height when the app gives none.
  const [view, setView] = useState({ width: 0, height: 0 });
  const measured = view.height - PAD.top - PAD.bottom;
  const pageHeight = stacked
    ? undefined
    : (pageSize?.height ?? (measured > 0 ? measured : undefined));
  const pageWidth =
    stacked || width !== undefined ? undefined : pageSize?.width;
  const overflows =
    pageWidth !== undefined &&
    view.width > 0 &&
    pageWidth > view.width - 2 * PAD.side;
  const pageHeightRef = useRef(pageHeight);
  useEffect(() => {
    pageHeightRef.current = pageHeight;
  }, [pageHeight]);
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    onDragFinish?.();
    const plan = dropTarget(
      editor.doc,
      active,
      over,
      metricsOf(editor.doc, pageHeightRef.current).rowHeight,
    );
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
          <View
            testID="canvas-viewport"
            style={styles.viewport}
            onLayout={(event) => {
              const next = event.nativeEvent.layout;
              setView((now) =>
                now.width === next.width && now.height === next.height
                  ? now
                  : { width: next.width, height: next.height },
              );
            }}
          >
            <CanvasBody
              editor={editor}
              drawnRef={drawnRef}
              width={width}
              stacked={stacked}
              pageHeight={pageHeight}
              pageWidth={pageWidth}
              overflows={overflows}
              selectionActions={selectionActions}
            />
          </View>
        </View>
      </DragDropProvider>
    </RectsProvider>
  );
};

const styles = StyleSheet.create({
  row: { flex: 1, flexDirection: "row" },
  viewport: { flex: 1 },
  scroller: { flexGrow: 1, flexShrink: 1 },
  sideways: { flexGrow: 0, marginTop: -PAD.top },
  sidewaysContent: { flexGrow: 1, paddingTop: PAD.top },
  // Room above the top row for a selected node's label and buttons, which a
  // scroll view would otherwise clip; room below for the last row's handles.
  content: {
    paddingTop: PAD.top,
    paddingBottom: PAD.bottom,
    paddingHorizontal: PAD.side,
  },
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
    pageEnd: {
      position: "absolute",
      left: 0,
      right: 0,
      borderTopWidth: 1,
      borderStyle: "dashed",
      borderColor: theme.colors.outline,
    },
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
