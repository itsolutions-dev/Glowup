// The geometry behind GridLayout, kept free of React and of the platform so it
// can be tested on its own. Cells are in columns (x, w) and rows (y, h);
// everything placed is in dp, or in percent of the grid's width.

/** Where one child sits on the grid: `x` and `w` in columns, `y` and `h` in rows. */
export interface GridLayoutItem {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  /** As tall as its content, measured; `h` is what it shows before the measure. */
  auto?: boolean;
  /**
   * The last one down in its columns: it reaches the bottom of the grid, and
   * is bounded like a `bounded` item. Items in columns that do not touch may
   * each be one.
   */
  fill?: boolean;
  /**
   * Exactly its rows tall, clipped, and never scrolled by the grid: the child
   * is given the height and scrolls on its own (a list, a table).
   */
  bounded?: boolean;
}

/**
 * The item as the grid can hold it: whole cells, at least one wide and one
 * tall, no wider than the columns, and inside them.
 */
export const clampGridItem = (
  item: GridLayoutItem,
  columns: number,
): GridLayoutItem => {
  const cols = Math.max(1, Math.round(columns));
  const w = Math.min(Math.max(1, Math.round(item.w)), cols);
  return {
    ...item,
    x: Math.min(Math.max(0, Math.round(item.x)), cols - w),
    y: Math.max(0, Math.round(item.y)),
    w,
    h: Math.max(1, Math.round(item.h)),
  };
};

export const rowsTop = (y: number, rowHeight: number, gap: number) =>
  y * (rowHeight + gap);
export const rowsHeight = (h: number, rowHeight: number, gap: number) =>
  h * rowHeight + (h - 1) * gap;

/** The bottom of the lowest item, in dp; 0 for an empty grid. */
export const gridLayoutHeight = (
  layout: GridLayoutItem[],
  rowHeight: number,
  gap: number,
): number =>
  layout.reduce((bottom, item) => {
    const y = Math.max(0, Math.round(item.y));
    const h = Math.max(1, Math.round(item.h));
    return Math.max(
      bottom,
      rowsTop(y, rowHeight, gap) + rowsHeight(h, rowHeight, gap),
    );
  }, 0);

/** How many rows an item `height` dp tall takes: `r` rows are `r × rowHeight + (r − 1) × gap`. */
export const gridRowsFor = (
  height: number,
  rowHeight: number,
  gap: number,
): number => Math.max(1, Math.ceil((height + gap) / (rowHeight + gap) - 1e-6));

/**
 * The layout with its `auto` items grown to the rows their content measured
 * (`h = max(h, measured)`) and what they now cover pushed down: in reading
 * order, an item that overlaps one above it goes just below that one, along the
 * chain. It starts from each item's saved `y`, so an item that shrinks lets
 * the ones it pushed back up, to their saved rows and no further. Same order
 * out as in.
 */
export const settleGridItems = (
  layout: GridLayoutItem[],
  measuredRows: Record<string, number>,
): GridLayoutItem[] => {
  const grown = layout.map((item) =>
    item.auto && measuredRows[item.id] > item.h
      ? { ...item, h: measuredRows[item.id] }
      : item,
  );
  const placed: GridLayoutItem[] = [];
  const settled = new Map<string, GridLayoutItem>();
  for (const item of gridReadingOrder(grown)) {
    let next = item;
    for (;;) {
      const above = placed.find((other) => gridItemsOverlap(other, next));
      if (!above) break;
      next = { ...next, y: above.y + above.h };
    }
    placed.push(next);
    settled.set(item.id, next);
  }
  return grown.map((item) => settled.get(item.id) as GridLayoutItem);
};

/** Where an item stands once its neighbours are measured: `top` and `height` in dp. */
export interface SettledGridItem {
  id: string;
  top: number;
  height: number;
}

/**
 * The items placed in dp, not in whole rows. An `auto` item is as tall as the
 * `heights` entry measured for it, any other as tall as its rows; each moves
 * by how far the items above it in its columns ended up from where their rows
 * put them (`real bottom − saved bottom`, the largest of them), so a content a
 * few dp taller pushes what is under it by those dp, and one shorter gives the
 * space back. A hidden `auto` item (`heights[id] = 0`) takes no height and no
 * gap: what is under it rises into its place. Same order out as in.
 */
export const settleGridPixels = (
  items: GridLayoutItem[],
  heights: Record<string, number>,
  rowHeight: number,
  gap: number,
): SettledGridItem[] => {
  const placed: { item: GridLayoutItem; drift: number }[] = [];
  const settled = new Map<string, SettledGridItem>();
  for (const item of gridReadingOrder(items)) {
    const rows = Math.max(1, item.h);
    let drift = -Infinity;
    for (const above of placed) {
      const clear = above.item.y + Math.max(1, above.item.h) <= item.y;
      const sameColumns =
        above.item.x < item.x + item.w && item.x < above.item.x + above.item.w;
      if (clear && sameColumns) drift = Math.max(drift, above.drift);
    }
    const top =
      rowsTop(item.y, rowHeight, gap) + (drift === -Infinity ? 0 : drift);
    const measured = item.auto ? heights[item.id] : undefined;
    const height = measured ?? rowsHeight(rows, rowHeight, gap);
    const bottom = measured === 0 ? top - gap : top + height;
    placed.push({
      item,
      drift:
        bottom -
        (rowsTop(item.y, rowHeight, gap) + rowsHeight(rows, rowHeight, gap)),
    });
    settled.set(item.id, { id: item.id, top, height });
  }
  return items.map((item) => settled.get(item.id) as SettledGridItem);
};

/** The bottom of the lowest settled item, in dp; a hidden one ends where the gap above it starts. */
export const settledGridHeight = (
  settled: SettledGridItem[],
  gap: number,
): number =>
  settled.reduce(
    (bottom, { top, height }) =>
      Math.max(bottom, height === 0 ? top - gap : top + height),
    0,
  );

/**
 * The ids of the items that fill: marked `fill`, with nothing under them in
 * their columns. Of two `fill` items that share a column only the lower one
 * fills; the other is drawn as any item. Give it clamped items.
 */
export const gridFillIds = (items: GridLayoutItem[]): Set<string> =>
  new Set(
    items
      .filter(
        (item) =>
          item.fill &&
          !items.some(
            (other) =>
              other.id !== item.id &&
              other.y >= item.y + Math.max(1, item.h) &&
              other.x < item.x + item.w &&
              item.x < other.x + other.w,
          ),
      )
      .map((item) => item.id),
  );

/**
 * The settled items with every filling one reaching the bottom of the grid:
 * the lowest bottom there is, or `available` when that is more. It is never
 * shorter than its own rows.
 */
export const stretchGridFills = (
  items: GridLayoutItem[],
  settled: SettledGridItem[],
  available: number,
  gap: number,
): SettledGridItem[] => {
  const fills = gridFillIds(items);
  if (fills.size === 0) return settled;
  const bottom = Math.max(settledGridHeight(settled, gap), available);
  return settled.map((one) =>
    fills.has(one.id)
      ? { ...one, height: Math.max(one.height, bottom - one.top) }
      : one,
  );
};

/**
 * How tall a row stands when `fitRows` of them, with their gaps, divide
 * `available` dp: whole dp, rounded down, and never under `minRowHeight`. With
 * nothing measured yet (`available` 0) it is `minRowHeight`.
 */
export const fitRowHeight = (
  available: number,
  fitRows: number,
  minRowHeight: number,
  gap: number,
): number => {
  const rows = Math.max(1, Math.round(fitRows));
  return Math.max(
    minRowHeight,
    Math.floor((available - gap * (rows - 1)) / rows),
  );
};

/** The items in reading order: rows top to bottom, then left to right. */
export const gridReadingOrder = (layout: GridLayoutItem[]): GridLayoutItem[] =>
  [...layout].sort((a, b) => a.y - b.y || a.x - b.x);

/**
 * Where an item sits, as styles that need no measured width: its left and
 * right edges in percent of the grid's width plus a dp margin (a column is
 * `(width + gap) / columns` wide with its gap), its top and height in dp. A
 * grid placed this way prerenders at width 0 and reflows by itself.
 */
export const itemPlacement = (
  item: Omit<GridLayoutItem, "id">,
  columns: number,
  rowHeight: number,
  gap: number,
) => {
  const { x, y, w, h } = clampGridItem({ id: "", ...item }, columns);
  const cols = Math.max(1, Math.round(columns));
  const after = cols - x - w;
  return {
    left: `${(x / cols) * 100}%` as `${number}%`,
    marginLeft: (x * gap) / cols,
    right: `${(after / cols) * 100}%` as `${number}%`,
    marginRight: (after * gap) / cols,
    top: rowsTop(y, rowHeight, gap),
    height: rowsHeight(h, rowHeight, gap),
  };
};

// Editing: what a move, a resize or a drop asks of the grid. Moved from the
// playground's layout editor (canvasMath, engine), on GridLayoutItem.

/** A resize handle: an edge, or the corner of two. */
export type GridHandle = "n" | "s" | "e" | "w" | "ne" | "nw" | "se" | "sw";

/** Whether two items share a cell. */
export const gridItemsOverlap = (
  a: Omit<GridLayoutItem, "id">,
  b: Omit<GridLayoutItem, "id">,
): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** A column with its gap, and a row with its gap, in dp, on a grid `width` wide. */
export const gridPitch = (
  width: number,
  columns: number,
  rowHeight: number,
  gap: number,
) => ({ x: (width + gap) / Math.max(1, columns), y: rowHeight + gap });

/**
 * The cell under a dragged preview's top-left corner (a drop's `over.rect`),
 * for an item `size` big: whole cells, inside the columns.
 */
export const gridCellAt = (
  rect: { x: number; y: number },
  pitch: { x: number; y: number },
  columns: number,
  size: { w: number; h: number },
): { x: number; y: number } => ({
  x: Math.min(
    Math.max(0, Math.round(rect.x / pitch.x)),
    Math.max(0, columns - size.w),
  ),
  y: Math.max(0, Math.round(rect.y / pitch.y)),
});

/**
 * The item a handle dragged by `dx`, `dy` asks for, in whole cells, clamped
 * into the grid and to one cell at least; the opposite edge stays put.
 */
export const resizeGridItem = (
  start: GridLayoutItem,
  handle: GridHandle,
  dx: number,
  dy: number,
  pitch: { x: number; y: number },
  columns: number,
): GridLayoutItem => {
  const dc = Math.round(dx / pitch.x);
  const dr = Math.round(dy / pitch.y);
  let { x, y, w, h } = start;
  if (handle.includes("e")) w = Math.min(Math.max(1, w + dc), columns - x);
  if (handle.includes("w")) {
    const left = Math.min(Math.max(0, x + dc), x + w - 1);
    w += x - left;
    x = left;
  }
  if (handle.includes("s")) h = Math.max(1, h + dr);
  if (handle.includes("n")) {
    const top = Math.min(Math.max(0, y + dr), y + h - 1);
    h += y - top;
    y = top;
  }
  return { ...start, x, y, w, h };
};

/** Whether `item` can stand where it is: no other item of `layout` under it. */
export const gridItemFits = (
  layout: GridLayoutItem[],
  item: GridLayoutItem,
): boolean =>
  !layout.some(
    (other) => other.id !== item.id && gridItemsOverlap(other, item),
  );

/**
 * The first row at or below `item.y` where it stands clear of every other
 * item: a drop is placed there rather than over what is already placed.
 */
export const gridFreeRow = (
  layout: GridLayoutItem[],
  item: GridLayoutItem,
): number => {
  let y = item.y;
  while (!gridItemFits(layout, { ...item, y })) y += 1;
  return y;
};
