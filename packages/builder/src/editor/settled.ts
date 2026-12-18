// Where the canvas draws a grid's nodes, as the library's GridLayout draws
// them in the render tree: each `auto` node grown to the rows its content
// measured and what it covers pushed down, each `fill` node down to the
// grid's bottom, each floating node at its corner over the cells. The edit
// layer's boxes, cells and landing follow these; none of it is written to
// the document.

import { settleGridItems } from "@its/glowup-ui";

import { cellPitch } from "../core/canvasMath";
import type {
  GridPlacement,
  GridSettings,
  LayoutNode,
  NodeId,
} from "../core/document";
import { extent } from "../core/engine";

/** The rows each `auto` node's content measured on the canvas, by id. */
export type MeasuredRows = Record<NodeId, number>;

/** The size each floating node is drawn at on the canvas, by id. */
export type FloatSizes = Record<NodeId, { width: number; height: number }>;

/** How many whole rows `height` dp holds. */
export const rowsIn = (height: number, grid: GridSettings): number =>
  Math.max(0, Math.floor((height + grid.gap) / (grid.rowHeight + grid.gap)));

/**
 * The placed nodes' cells as drawn, by id; floating nodes have none. A fill
 * reaches the grid's bottom: its lowest item, or `bottom` rows when the grid
 * is drawn taller (a tab panel as tall as its tallest).
 */
export const settledPlacements = (
  nodes: LayoutNode[],
  rows: MeasuredRows,
  bottom = 0,
): Map<NodeId, GridPlacement> => {
  const items = nodes.flatMap((node) =>
    node.layout && !node.float ? [{ id: node.id, ...node.layout }] : [],
  );
  const settled = settleGridItems(items, rows);
  const reach = Math.max(bottom, extent(settled).rows);
  return new Map(
    settled.map(({ id, ...placement }) => [
      id,
      placement.fill
        ? { ...placement, h: Math.max(placement.h, reach - placement.y) }
        : placement,
    ]),
  );
};

/** How many rows the page shows: its settled content, four more while dragging, four at least. */
export const settledPageRows = (
  items: LayoutNode[],
  rows: MeasuredRows,
  dragging: boolean,
): number =>
  Math.max(
    4,
    extent([...settledPlacements(items, rows).values()]).rows +
      (dragging ? 4 : 0),
  );

/** A grid as the edit layer meets it. */
export interface DrawnGrid {
  nodes: LayoutNode[];
  columns: number;
  grid: GridSettings;
  rows: MeasuredRows;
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
  rows,
  floats,
  margin,
  width,
  height,
}: DrawnGrid): {
  placements: Map<NodeId, GridPlacement>;
  taken: GridPlacement[];
} => {
  const placements = settledPlacements(
    nodes,
    rows,
    height === undefined ? 0 : rowsIn(height, grid),
  );
  const placed = [...placements.values()];
  // GridLayout's height: its lowest item, or with a fill the room it is in.
  const reach = extent(placed).rows;
  const bottom =
    reach > 0 ? reach * grid.rowHeight + (reach - 1) * grid.gap : 0;
  const tall = placed.some((one) => one.fill)
    ? Math.max(bottom, height ?? 0)
    : bottom;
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
