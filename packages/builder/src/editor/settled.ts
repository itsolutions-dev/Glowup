// Where the canvas draws a grid's nodes, as the library's GridLayout draws
// them in the render tree (`settleGridPixels`): each `auto` node as tall as
// its content measured and what is under it moved by the dp it grew, each
// `fill` node down to the grid's bottom, each floating node at its corner
// over the cells. The edit layer's boxes, cells and landing follow these;
// none of it is written to the document.

import {
  gridRowsFor,
  settleGridPixels,
  stretchGridFills,
  type GridLayoutItem,
} from "@its/glowup-ui";

import { cellPitch } from "../core/canvasMath";
import type {
  GridPlacement,
  GridSettings,
  LayoutNode,
  NodeId,
} from "../core/document";
import { extent } from "../core/engine";

/** The height, in dp, each `auto` node's content measured on the canvas, by id. */
export type MeasuredHeights = Record<NodeId, number>;

/** The size each floating node is drawn at on the canvas, by id. */
export type FloatSizes = Record<NodeId, { width: number; height: number }>;

/** Where a node is drawn, in dp from the top of its grid. */
export interface SettledBox {
  top: number;
  height: number;
}

/**
 * The placed nodes' boxes as drawn, by id; floating nodes have none. A fill
 * reaches the grid's bottom: its lowest item, or `available` dp when the
 * grid is drawn taller (a tab panel as tall as its tallest).
 */
export const settledBoxes = (
  nodes: LayoutNode[],
  heights: MeasuredHeights,
  grid: GridSettings,
  available = 0,
): Map<NodeId, SettledBox> => {
  const items: GridLayoutItem[] = nodes.flatMap((node) =>
    node.layout && !node.float ? [{ id: node.id, ...node.layout }] : [],
  );
  const settled = stretchGridFills(
    items,
    settleGridPixels(items, heights, grid.rowHeight, grid.gap),
    available,
    grid.gap,
  );
  return new Map(settled.map(({ id, top, height }) => [id, { top, height }]));
};

/**
 * The placed nodes' cells as drawn, by id: the rows their boxes stand on,
 * for the landing and for the cells no free cell may cover.
 */
export const settledPlacements = (
  nodes: LayoutNode[],
  heights: MeasuredHeights,
  grid: GridSettings,
  available = 0,
): Map<NodeId, GridPlacement> => {
  const boxes = settledBoxes(nodes, heights, grid, available);
  const pitch = grid.rowHeight + grid.gap;
  const out = new Map<NodeId, GridPlacement>();
  for (const node of nodes) {
    const box = boxes.get(node.id);
    if (!node.layout || !box) continue;
    const { layout } = node;
    out.set(node.id, {
      ...layout,
      y: Math.max(0, Math.round(box.top / pitch)),
      h:
        layout.auto || layout.fill
          ? Math.max(
              layout.h,
              gridRowsFor(box.height, grid.rowHeight, grid.gap),
            )
          : layout.h,
    });
  }
  return out;
};

/** How many rows the page shows: its settled content, four more while dragging, four at least. */
export const settledPageRows = (
  items: LayoutNode[],
  heights: MeasuredHeights,
  grid: GridSettings,
  dragging: boolean,
  /** The height the page fills, in dp, its padding left out; 0 when unknown. */
  available = 0,
): number =>
  Math.max(
    4,
    Math.floor((available + grid.gap) / (grid.rowHeight + grid.gap)),
    extent([...settledPlacements(items, heights, grid, available).values()])
      .rows + (dragging ? 4 : 0),
  );

/** A grid as the edit layer meets it. */
export interface DrawnGrid {
  nodes: LayoutNode[];
  columns: number;
  grid: GridSettings;
  heights: MeasuredHeights;
  floats: FloatSizes;
  /** How far in from the grid's edges a floating node is drawn, in dp. */
  margin: number;
  /** The grid's width, in dp. */
  width: number;
  /** The height it is drawn in, when measured (a container's grid); the page's follows its items. */
  height?: number;
}

/**
 * What a grid draws: each placed node's cells (`settledPlacements`), and
 * every cell drawn on, the ones under its floating nodes included, which no
 * free cell may cover.
 */
export const drawnCells = ({
  nodes,
  columns,
  grid,
  heights,
  floats,
  margin,
  width,
  height,
}: DrawnGrid): {
  placements: Map<NodeId, GridPlacement>;
  taken: GridPlacement[];
} => {
  const placements = settledPlacements(nodes, heights, grid, height ?? 0);
  const placed = [...placements.values()];
  // GridLayout's height: its lowest item, or with a fill the room it is in.
  const tall = Math.max(
    0,
    ...[...settledBoxes(nodes, heights, grid, height ?? 0).values()].map(
      (box) => box.top + box.height,
    ),
  );
  const pitch = cellPitch(width, columns, grid);
  const floating = nodes.flatMap((node): GridPlacement[] => {
    const size = floats[node.id];
    if (!node.float || !size || pitch.x <= 0) return [];
    const { corner } = node.float;
    const left = corner.endsWith("Left") ? margin : width - margin - size.width;
    const top = corner.startsWith("top") ? margin : tall - margin - size.height;
    const x = Math.min(Math.max(0, Math.floor(left / pitch.x)), columns - 1);
    const right = Math.min(
      Math.max(x + 1, Math.ceil((left + size.width) / pitch.x)),
      columns,
    );
    const y = Math.max(0, Math.floor(top / pitch.y));
    const end = Math.max(y + 1, Math.ceil((top + size.height) / pitch.y));
    return [{ x, y, w: right - x, h: end - y }];
  });
  return { placements, taken: [...placed, ...floating] };
};
