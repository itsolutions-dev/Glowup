// How a container arranges its children and how it is spaced, for the editor,
// the view, the operations and the checker alike. Pure.

import type {
  GridSettings,
  LayoutDocument,
  LayoutNode,
  Slot,
} from "./document";
import { findNode } from "./document";
import { entryFor, type NodeKind } from "./registry";

/** The gaps and paddings a container or the page takes, in dp: the theme's spacing scale. */
export const SPACING_SCALE: readonly number[] = [0, 4, 8, 16, 24, 32];

export const isSpacing = (value: unknown): value is number =>
  SPACING_SCALE.includes(value as number);

/**
 * How a node arranges what it holds: its manifest kind, but a flow container
 * that has `columns` places its children in the cells of a grid.
 */
export const arrangementOf = (
  node: Pick<LayoutNode, "type" | "columns">,
): NodeKind | undefined => {
  const kind = entryFor(node.type)?.kind;
  return kind === "flow" && node.columns !== undefined ? "grid" : kind;
};

/**
 * A container's row: the page's, unless the page's rows divide its height
 * (`fitRows`), where `rowHeight` is only a least and the containers take 48.
 */
export const innerRowHeight = (grid: GridSettings): number =>
  grid.fitRows ? 48 : grid.rowHeight;

/** The grid inside a container (or one of its panels). */
export const innerGridOf = (
  grid: GridSettings,
  node: LayoutNode,
  columns = node.columns ?? 1,
): GridSettings => ({
  columns,
  rowHeight: innerRowHeight(grid),
  gap: node.gap ?? grid.gap,
});

/**
 * The grid of a slot, `null` for a flow container. `pageRowHeight` is the
 * page's row as drawn, when `fitRows` divides a height into rows.
 */
export const slotGrid = (
  doc: LayoutDocument,
  slot: Slot,
  pageRowHeight?: number,
): GridSettings | null => {
  if (slot.kind === "page") {
    return pageRowHeight === undefined
      ? doc.grid
      : { ...doc.grid, rowHeight: pageRowHeight };
  }
  const parent = findNode(doc, slot.parent);
  if (!parent) return null;
  if (slot.kind === "tab") {
    const columns = parent.tabs?.[slot.tab]?.columns;
    return columns === undefined
      ? null
      : innerGridOf(doc.grid, parent, columns);
  }
  return arrangementOf(parent) === "grid" && parent.columns !== undefined
    ? innerGridOf(doc.grid, parent)
    : null;
};
