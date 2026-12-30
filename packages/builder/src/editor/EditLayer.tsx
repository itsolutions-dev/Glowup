// The canvas's edit layer (spec §11.1): one transparent box per node over the
// render tree, nested like the document. The boxes do the editing — each is a
// Draggable, the page and every grid container a Droppable that places by
// position — and the selected one carries the chrome of §11.2. Every grid
// shows its empty cells; a node that floats over its grid has no box here (the
// canvas lists it in a strip of its own).

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  Draggable,
  Droppable,
  GridCells,
  GridResizeHandles,
  IconButton,
  Typography,
  useDragState,
  useTheme,
  type DragItem,
  type GridHandle,
  type MaterialCommunityIconsGlyphs,
  type Theme,
} from "@its/glowup-ui";

import {
  boxPlacement,
  cellPitch,
  resizePlacement,
  shownTab,
  type NewDragData,
  type NodeDragData,
} from "../core/canvasMath";
import type {
  GridPlacement,
  LayoutDocument,
  LayoutNode,
  NodeId,
  Slot,
} from "../core/document";
import { slotOf } from "../core/document";
import { extent } from "../core/engine";
import { arrangementOf, slotGrid } from "../core/layout";
import {
  canPlace,
  duplicateNode,
  removeNode,
  slotColumns,
  slotKey,
} from "../core/operations";
import { entryFor } from "../core/registry";
import { useRect, useRects } from "../render/rects";
import { NodePreview } from "../render/RenderTree";
import { useLabels, type EditorLabels } from "./labels";
import {
  drawnCells,
  settledBoxes,
  settledPageRows,
  settledPlacements,
  type FloatSizes,
  type MeasuredHeights,
} from "./settled";
import type { Editor } from "./useEditor";

/** An action the app offers on the selected node («Salva nella libreria», «Stacca»). */
export interface SelectionAction {
  label: string;
  /** A glyph name of the library's icon font. */
  icon: string;
  onPress(): void;
}

/** Where a dragged node will land, drawn on the grid it is over. */
export interface Landing {
  slot: string;
  placement: GridPlacement;
  /** That grid's items, the node included, as the draft places them. */
  taken: GridPlacement[];
  /** How many rows the page shows while dragging. */
  pageRows: number;
  /** A move, not a resize: the selection chrome waits for the drop. */
  moving: boolean;
}

/** A resize in progress (`done` false) or let go (`done` true). */
export type ResizeHandler = (
  id: NodeId,
  placement: GridPlacement,
  done: boolean,
) => void;

interface Layer {
  doc: LayoutDocument;
  editor: Editor;
  pageWidth: number;
  /** The height the page's grid fills, in dp; undefined when not known. */
  pageHeight?: number;
  /** A page row as drawn. */
  pageRowHeight: number;
  /** The height each auto node's content measured: boxes and cells settle with them. */
  heights: MeasuredHeights;
  /** The size each floating node is drawn at: no cell is painted under it. */
  floats: FloatSizes;
  /** A phone's arrangement: boxes where the render tree measured them, no drag, no handles, no cells. */
  stacked: boolean;
  onResize: ResizeHandler;
  onResizeCancel: () => void;
  selectionActions?: (node: LayoutNode) => SelectionAction[];
  labels: EditorLabels;
  styles: ReturnType<typeof makeStyles>;
}

const LayerContext = createContext<Layer | null>(null);
/**
 * Apart from the rest: it changes once per cell crossed, and only the cells
 * and the selected box's chrome read it, so the other boxes stay put (§18).
 */
const LandingContext = createContext<Landing | null>(null);
const useLayer = () => useContext(LayerContext) as Layer;

const PAGE: Slot = { kind: "page" };
const FILL = {
  position: "absolute",
  top: 0,
  right: 0,
  bottom: 0,
  left: 0,
} as const;
/** The handles of a node as tall as its content, or as the room left: width only. */
const WIDTH_ONLY: GridHandle[] = ["e", "w"];

/**
 * A zone takes what its slot can hold (the manifest's `accepts`, no Form in
 * a Form, no content wider than the slot): a node of the document or a node
 * the app prepared with its subtree, a new component by its type.
 */
const accepting = (doc: LayoutDocument, slot: Slot) => (item: DragItem) => {
  const data = item.data as NodeDragData | NewDragData;
  return canPlace(
    doc,
    data.type,
    slot,
    data.kind === "node" ? item.id : data.node,
  );
};

/** The nodes a grid places in its cells: not those floating over it. */
const inCells = (nodes: LayoutNode[]) =>
  nodes.filter((node) => node.layout && !node.float);

/** Hovering a tab while dragging shows its panel after this long (§11.5). */
const HOVER_TO_SWITCH = 500;

/**
 * The cells of a zone: always, and while a node is about to land on it, with
 * its landing place and its grid as the draft arranges it.
 */
const ZoneCells = ({
  slot,
  nodes,
  columns,
  width,
  height,
}: {
  slot: Slot;
  nodes: LayoutNode[];
  columns: number;
  /** The zone's width, in dp. */
  width: number;
  /** A container's grid: the height it is drawn in. */
  height?: number;
}) => {
  const {
    doc,
    stacked,
    heights: measured,
    floats,
    pageHeight,
    pageRowHeight,
  } = useLayer();
  const { theme } = useTheme();
  const landing = useContext(LandingContext);
  if (stacked) return null;
  const grid = slotGrid(doc, slot, pageRowHeight) ?? doc.grid;
  const { rowHeight, gap } = grid;
  const available = slot.kind === "page" ? pageHeight : height;
  const here = landing && landing.slot === slotKey(slot) ? landing : null;
  // As the render tree draws them: no cell over an auto node's content, a
  // fill drawn to the bottom, or a floating node.
  const taken = here
    ? here.taken
    : drawnCells({
        nodes,
        columns,
        grid,
        heights: measured,
        floats,
        margin: theme.spacing.m,
        width,
        height: available,
      }).taken;
  const reach = extent(here ? [...taken, here.placement] : taken).rows;
  const rows =
    slot.kind === "page"
      ? (here?.pageRows ??
        settledPageRows(nodes, measured, grid, false, pageHeight))
      : Math.max(reach, Math.floor(((height ?? 0) + gap) / (rowHeight + gap)));
  return (
    <GridCells
      columns={columns}
      rows={rows}
      gap={gap}
      rowHeight={rowHeight}
      taken={taken}
      landing={here?.placement ?? null}
    />
  );
};

/** The app's actions on the selection, then duplicate and delete. */
export const NodeActions = ({
  node,
  doc,
  editor,
  selectionActions,
  labels,
}: {
  node: LayoutNode;
  doc: LayoutDocument;
  editor: Editor;
  selectionActions?: (node: LayoutNode) => SelectionAction[];
  labels: EditorLabels;
}) => (
  <>
    {(selectionActions?.(node) ?? []).map((action) => (
      <IconButton
        key={action.label}
        // A glyph name: the app's actions stay free of library types.
        icon={action.icon as MaterialCommunityIconsGlyphs}
        size="small"
        accessibilityLabel={action.label}
        onClick={action.onPress}
      />
    ))}
    <IconButton
      icon="content-copy"
      size="small"
      accessibilityLabel={labels.duplicate}
      onClick={() => {
        const copy = duplicateNode(doc, node.id);
        editor.apply(copy.doc);
        if (copy.id) editor.select(copy.id);
      }}
    />
    <IconButton
      icon="delete-outline"
      size="small"
      accessibilityLabel={labels.delete}
      onClick={() => editor.apply(removeNode(doc, node.id))}
    />
  </>
);

const Chrome = ({
  node,
  drawn,
}: {
  node: LayoutNode;
  /** The cells it is drawn on: a fill is resized from where it reaches. */
  drawn?: GridPlacement;
}) => {
  const layer = useLayer();
  const {
    doc,
    styles,
    pageWidth,
    pageRowHeight,
    stacked,
    onResize,
    onResizeCancel,
  } = layer;
  const rects = useRects();
  const { layout } = node;
  const slot = slotOf(doc, node.id);
  const columns = slot ? slotColumns(doc, slot) : null;
  // A cell of the grid the node sits on: the page's, or its container's inner grid.
  const width =
    slot?.kind === "page"
      ? pageWidth
      : slot
        ? (rects.get(`inner:${slot.parent}`)?.width ?? 0)
        : 0;
  const widthOnly = !!layout?.auto;
  const grid = slot ? slotGrid(doc, slot, pageRowHeight) : null;
  // A fill reaches further than its own rows: pulled from where it is drawn.
  const start =
    layout?.fill && drawn ? { ...layout, h: drawn.h } : (layout ?? null);
  return (
    <>
      {start && columns && grid && !stacked ? (
        <GridResizeHandles
          handles={widthOnly ? WIDTH_ONLY : undefined}
          onResize={(handle, dx, dy, done) =>
            onResize(
              node.id,
              resizePlacement(
                // Only a height pull starts from where a fill reaches.
                /[ns]/.test(handle) ? start : layout!,
                handle,
                dx,
                widthOnly ? 0 : dy,
                cellPitch(width, columns, grid),
              ),
              done,
            )
          }
          onCancel={onResizeCancel}
        />
      ) : null}
      <View pointerEvents="none" style={styles.selected} />
      <Typography variant="labelSmall" style={styles.label}>
        {layer.labels.components[node.type] ?? node.type}
      </Typography>
      <View style={styles.actions}>
        <NodeActions
          node={node}
          doc={doc}
          editor={layer.editor}
          selectionActions={layer.selectionActions}
          labels={layer.labels}
        />
      </View>
    </>
  );
};

/** The chrome, but not during a move (the box stays where it was); during a resize it stays (its handle is the one being pulled). */
const ChromeUnlessMoving = (props: {
  node: LayoutNode;
  drawn?: GridPlacement;
}) => (useContext(LandingContext)?.moving ? null : <Chrome {...props} />);

/** A grid container's (or the shown tab panel's) own grid, where the render tree measured it. */
const InnerZone = ({
  node,
  slot,
  nodes,
  columns,
  zoneId = node.id,
  hidden = false,
}: {
  node: LayoutNode;
  slot: Slot;
  nodes: LayoutNode[];
  columns: number;
  zoneId?: string;
  /** A TabbedPanel's panel not shown: mounted, but neither drawn nor a target. */
  hidden?: boolean;
}) => {
  const { doc } = useLayer();
  const rect = useRect(`inner:${node.id}`);
  if (!rect) return null;
  return (
    <View
      style={{
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
        display: hidden ? "none" : "flex",
      }}
    >
      <Droppable
        id={zoneId}
        testID={`zone-${zoneId}`}
        disabled={hidden}
        data={{ kind: "grid", slot }}
        indicator={false}
        accept={accepting(doc, slot)}
        style={StyleSheet.absoluteFill}
      >
        <ZoneCells
          slot={slot}
          nodes={nodes}
          columns={columns}
          width={rect.width}
          height={rect.height}
        />
        <Boxes
          slot={slot}
          nodes={nodes}
          columns={columns}
          height={rect.height}
        />
      </Droppable>
    </View>
  );
};

/**
 * A TabbedPanel's tabs, over the bar the render tree measured: a tap shows
 * that panel; each tab is also a zone that drops on its panel.
 */
const TabTargets = ({ node }: { node: LayoutNode }) => {
  const { doc, editor, styles, labels } = useLayer();
  const rect = useRect(`bar:${node.id}`);
  if (!rect) return null;
  return (
    <View
      style={[
        styles.bar,
        { left: rect.x, top: rect.y, width: rect.width, height: rect.height },
      ]}
    >
      {(node.tabs ?? []).map((tab, i) => (
        <TabTarget
          key={i}
          parent={node.id}
          tab={i}
          label={labels.tab(tab.label)}
          doc={doc}
          showTab={editor.showTab}
          select={editor.select}
          style={styles.tab}
        />
      ))}
    </View>
  );
};

const TabTarget = ({
  parent,
  tab,
  label,
  doc,
  showTab,
  select,
  style,
}: {
  parent: NodeId;
  tab: number;
  label: string;
  doc: LayoutDocument;
  showTab: Editor["showTab"];
  select: Editor["select"];
  style: React.ComponentProps<typeof View>["style"];
}) => {
  const id = `tab:${parent}:${tab}`;
  const slot: Slot = { kind: "tab", parent, tab };
  // Under a dragged item for half a second: its panel is shown. Leaving the
  // tab, or the drag ending or cancelled, clears the timer first.
  const hovered = useDragState((state) => state.over?.id === id);
  useEffect(() => {
    if (!hovered) return;
    const timer = setTimeout(() => showTab(parent, tab), HOVER_TO_SWITCH);
    return () => clearTimeout(timer);
  }, [hovered, parent, showTab, tab]);
  return (
    <Droppable
      id={id}
      testID={`tab-${parent}-${tab}`}
      data={{ kind: "tab", slot }}
      indicator={false}
      accept={accepting(doc, slot)}
      style={style}
    >
      <View
        accessibilityLabel={label}
        style={StyleSheet.absoluteFill}
        onStartShouldSetResponder={() => true}
        onResponderRelease={() => {
          // A tap on a tab is a tap on its TabbedPanel (§11.2): selected, so
          // nothing stays selected in the panel it hides.
          select(parent);
          showTab(parent, tab);
        }}
      />
    </Droppable>
  );
};

/** A flow container's child (any node, stacked), where the render tree measured it. */
const FlowBox = ({ node }: { node: LayoutNode }) => {
  const rect = useRect(`child:${node.id}`);
  if (!rect) return null;
  return (
    <Box
      node={node}
      style={{
        position: "absolute",
        left: rect.x,
        top: rect.y,
        width: rect.width,
        height: rect.height,
      }}
    />
  );
};

/** Boxes where the render tree measured each node; none for a floating one. */
const MeasuredBoxes = ({ nodes }: { nodes: LayoutNode[] }) => (
  <>
    {nodes.map((child) =>
      child.float ? null : <FlowBox key={child.id} node={child} />,
    )}
  </>
);

const Inside = ({ node }: { node: LayoutNode }) => {
  const { doc, editor, stacked } = useLayer();
  const entry = entryFor(node.type);
  const kind = arrangementOf(node);
  // Stacked, every container's children sit where they were drawn; its tabs
  // still switch panels.
  if (stacked) {
    if (kind === "tabs" && node.tabs?.length) {
      return (
        <>
          <TabTargets node={node} />
          <MeasuredBoxes
            nodes={node.tabs[shownTab(node, editor.tabs)].children}
          />
        </>
      );
    }
    return kind === "grid" || kind === "flow" ? (
      <MeasuredBoxes nodes={node.children ?? []} />
    ) : null;
  }
  if (kind === "grid") {
    return (
      <InnerZone
        node={node}
        slot={{ kind: "children", parent: node.id }}
        nodes={node.children ?? []}
        columns={node.columns ?? 1}
      />
    );
  }
  if (kind === "tabs" && node.tabs?.length) {
    const shown = shownTab(node, editor.tabs);
    // Every panel stays mounted, the hidden ones out of sight and out of the
    // targets: a node dragged out of one panel keeps its box (unmounted, it
    // would cancel the drag) while hovering a tab shows another.
    return (
      <>
        <TabTargets node={node} />
        {node.tabs.map((panel, i) => (
          <InnerZone
            key={i}
            node={node}
            zoneId={`${node.id}:${i}`}
            hidden={i !== shown}
            slot={{ kind: "tab", parent: node.id, tab: i }}
            nodes={panel.children}
            columns={panel.columns}
          />
        ))}
      </>
    );
  }
  if (kind === "flow") {
    // Its children's boxes inside it: the drag system counts them for the
    // insertion index and draws its line between them.
    const slot: Slot = { kind: "children", parent: node.id };
    return (
      <Droppable
        id={node.id}
        testID={`zone-${node.id}`}
        data={{ kind: "flow", slot }}
        orientation={entry?.direction === "row" ? "horizontal" : "vertical"}
        accept={accepting(doc, slot)}
        style={StyleSheet.absoluteFill}
      >
        {(node.children ?? []).map((child) => (
          <FlowBox key={child.id} node={child} />
        ))}
      </Droppable>
    );
  }
  return null;
};

const Box = ({
  node,
  style,
  drawn,
}: {
  node: LayoutNode;
  drawn?: GridPlacement;
  style: React.ComponentProps<typeof View>["style"];
}) => {
  const { doc, editor, styles, stacked, labels } = useLayer();
  const [hovered, setHovered] = useState(false);
  const selected = editor.selected === node.id;
  // Web only: React Native has no hover, and these props are ignored there.
  const hover = {
    onPointerEnter: () => setHovered(true),
    onPointerLeave: () => setHovered(false),
  } as object;
  const placeholders = useMemo(
    () => ({
      empty: labels.emptyContainer,
      library: labels.libraryWidget,
      names: labels.components,
    }),
    [labels],
  );
  return (
    <View
      testID={"place-" + node.id}
      style={[style, selected && styles.raised]}
      {...hover}
    >
      <Draggable
        id={node.id}
        testID={`box-${node.id}`}
        disabled={stacked}
        data={{ kind: "node", type: node.type } satisfies NodeDragData}
        preview={
          <NodePreview
            node={node}
            grid={doc.grid}
            placeholders={placeholders}
          />
        }
        accessibilityLabel={`${node.type} ${node.id}`}
        style={StyleSheet.absoluteFill}
      >
        {/* The tap is this view's, not the Draggable's onPress: a Draggable
            with onPress is a <button> on the web, and boxes nest. The
            Draggable still takes the touch over once it rests or moves, as it
            does from a Card; the innermost box's view wins a tap. */}
        <View
          testID={`tap-${node.id}`}
          style={StyleSheet.absoluteFill}
          onStartShouldSetResponder={() => true}
          onResponderRelease={() => editor.select(node.id)}
        >
          <Inside node={node} />
        </View>
      </Draggable>
      {hovered && !selected ? (
        <View pointerEvents="none" style={styles.hovered} />
      ) : null}
      {selected ? <ChromeUnlessMoving node={node} drawn={drawn} /> : null}
    </View>
  );
};

/**
 * Memoised by its nodes: a drag that only moves the landing re-renders the
 * edit layer, and without this every box would follow it, once per cell (§18).
 */
const Boxes = React.memo(function Boxes({
  nodes,
  columns,
  height,
  slot,
}: {
  nodes: LayoutNode[];
  columns: number;
  slot: Slot;
  /** The height the grid is drawn in, which a fill reaches. */
  height?: number;
}) {
  const { doc, heights, pageRowHeight } = useLayer();
  const grid = slotGrid(doc, slot, pageRowHeight) ?? doc.grid;
  // Where the render tree draws each node: an auto one at its content's
  // height, a fill down to the grid's bottom (never written to the document).
  const placements = settledPlacements(nodes, heights, grid, height ?? 0);
  const boxes = settledBoxes(nodes, heights, grid, height ?? 0);
  return (
    <>
      {inCells(nodes).map((node) => (
        <Box
          key={node.id}
          node={node}
          drawn={placements.get(node.id)}
          style={{
            ...boxPlacement(
              placements.get(node.id) ?? (node.layout as GridPlacement),
              columns,
              grid.rowHeight,
              grid.gap,
            ),
            ...boxes.get(node.id),
          }}
        />
      ))}
    </>
  );
});

export const EditLayer = ({
  doc,
  editor,
  landing = null,
  pageWidth,
  pageHeight,
  pageRowHeight,
  heights,
  floats,
  stacked = false,
  onResize,
  onResizeCancel,
  selectionActions,
}: {
  doc: LayoutDocument;
  editor: Editor;
  landing?: Landing | null;
  /** The page grid's width, for a resize's cell size. */
  pageWidth: number;
  /** The height the page's grid fills, in dp; undefined when not known. */
  pageHeight?: number;
  /** A page row as drawn; left out, the document's. */
  pageRowHeight?: number;
  /** The height each auto node's content measured on the canvas. */
  heights: MeasuredHeights;
  /** The size each floating node is drawn at on the canvas. */
  floats: FloatSizes;
  /** A phone's arrangement (§17). */
  stacked?: boolean;
  onResize: ResizeHandler;
  onResizeCancel: () => void;
  selectionActions?: (node: LayoutNode) => SelectionAction[];
}) => {
  const { theme } = useTheme();
  const labels = useLabels();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const layer = useMemo(
    () => ({
      doc,
      editor,
      styles,
      pageWidth,
      pageHeight,
      pageRowHeight: pageRowHeight ?? doc.grid.rowHeight,
      heights,
      floats,
      stacked,
      onResize,
      onResizeCancel,
      selectionActions,
      labels,
    }),
    [
      doc,
      editor,
      styles,
      pageWidth,
      pageHeight,
      pageRowHeight,
      heights,
      floats,
      stacked,
      onResize,
      onResizeCancel,
      selectionActions,
      labels,
    ],
  );
  return (
    <LandingContext.Provider value={landing}>
      <LayerContext.Provider value={layer}>
        <Droppable
          id="page"
          testID="zone-page"
          data={{ kind: "grid", slot: PAGE }}
          indicator={false}
          accept={accepting(doc, PAGE)}
          style={StyleSheet.absoluteFill}
        >
          <Pressable
            testID="canvas-background"
            accessibilityLabel={labels.clearSelection}
            style={StyleSheet.absoluteFill}
            onPress={() => editor.select(null)}
          />
          <ZoneCells
            slot={PAGE}
            nodes={doc.items}
            columns={doc.grid.columns}
            width={pageWidth}
          />
          {stacked ? (
            <MeasuredBoxes nodes={doc.items} />
          ) : (
            <Boxes
              slot={PAGE}
              nodes={doc.items}
              columns={doc.grid.columns}
              height={pageHeight}
            />
          )}
        </Droppable>
      </LayerContext.Provider>
    </LandingContext.Provider>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    raised: { zIndex: 1 },
    bar: { position: "absolute", flexDirection: "row" },
    tab: { flex: 1 },
    selected: {
      ...FILL,
      borderWidth: 2,
      borderColor: theme.colors.primary,
      borderRadius: theme.shape.small,
    },
    hovered: {
      ...FILL,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      borderRadius: theme.shape.small,
    },
    label: {
      position: "absolute",
      top: -20,
      left: 0,
      color: theme.colors.primary,
    },
    actions: {
      position: "absolute",
      top: -40,
      right: 0,
      flexDirection: "row",
    },
  });
