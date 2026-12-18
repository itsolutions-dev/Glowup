// The geometry behind drag and drop, kept free of React and of the platform so
// it can be tested on its own. Every rect and point is in window coordinates.

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Point {
  x: number;
  y: number;
}

/**
 * How a drop zone lays its items out: down a column, along a row, or along
 * rows that wrap onto the next one.
 */
export type DropOrientation = "vertical" | "horizontal" | "wrap";

/** Thickness of the insertion line, in dp. */
export const INDICATOR = 2;

/** How near a scroll area's top or bottom edge, in dp, the pointer starts it scrolling. */
export const AUTO_SCROLL_EDGE = 48;
/** The fastest auto-scroll, in dp per 16 ms tick. */
export const AUTO_SCROLL_MAX = 16;

/**
 * How far a scroll area scrolls in one tick while the pointer is at `point`:
 * negative near or above its top edge, positive near or below its bottom
 * edge, faster the nearer the edge; 0 elsewhere and beside the area.
 */
export const autoScrollStep = (point: Point, rect: Rect): number => {
  if (point.x < rect.x || point.x >= rect.x + rect.width) return 0;
  const speed = (distance: number) =>
    Math.round(
      AUTO_SCROLL_MAX *
        (1 -
          Math.min(Math.max(distance, 0), AUTO_SCROLL_EDGE) / AUTO_SCROLL_EDGE),
    );
  const top = point.y - rect.y;
  const bottom = rect.y + rect.height - point.y;
  if (top < AUTO_SCROLL_EDGE) return -speed(top);
  if (bottom < AUTO_SCROLL_EDGE) return speed(bottom);
  return 0;
};

export const contains = (rect: Rect, point: Point) =>
  point.x >= rect.x &&
  point.x < rect.x + rect.width &&
  point.y >= rect.y &&
  point.y < rect.y + rect.height;

/**
 * The zone under the point: the most deeply nested one, so a container inside
 * another wins over it, and the smaller one when two are as deep.
 */
export const zoneAt = <Z extends { rect: Rect; depth: number }>(
  zones: Z[],
  point: Point,
): Z | null => {
  let best: Z | null = null;
  for (const zone of zones) {
    if (!contains(zone.rect, point)) continue;
    if (
      !best ||
      zone.depth > best.depth ||
      (zone.depth === best.depth &&
        zone.rect.width * zone.rect.height < best.rect.width * best.rect.height)
    ) {
      best = zone;
    }
  }
  return best;
};

/**
 * The items in reading order, as the rows they wrap onto: top to bottom, and
 * left to right inside a row. An item whose top is above the bottom of the row
 * so far is in that row, so items of different heights share one.
 */
const wrapRows = (items: Rect[]): Rect[][] => {
  const rows: Rect[][] = [];
  let bottom = -Infinity;
  for (const item of [...items].sort((a, b) => a.y - b.y || a.x - b.x)) {
    if (rows.length && item.y < bottom) {
      rows[rows.length - 1].push(item);
      bottom = Math.max(bottom, item.y + item.height);
    } else {
      rows.push([item]);
      bottom = item.y + item.height;
    }
  }
  return rows.map((row) => row.sort((a, b) => a.x - b.x));
};

/** How far the point is above or below the row, 0 within it. */
const rowDistance = (row: Rect[], y: number) => {
  const top = Math.min(...row.map((r) => r.y));
  const bottom = Math.max(...row.map((r) => r.y + r.height));
  return Math.max(top - y, y - bottom, 0);
};

/**
 * Where a drop at the point lands among the items: the number of items whose
 * middle the point has passed along the axis. In a zone that wraps, the row
 * the point's `y` is nearest to (the earlier one when it is as near to two),
 * then the items before that row plus those in it whose middle `x` the point
 * has passed. `own` is the dragged item's rect when it belongs to the zone
 * and is not among `items`: a zone that wraps lays its rows out with it, so
 * the row it was alone on is still there, and counts it for nothing.
 */
export const insertionIndex = (
  items: Rect[],
  point: Point,
  orientation: DropOrientation,
  own?: Rect,
) => {
  if (orientation === "wrap") {
    const rows = wrapRows(own ? [...items, own] : items);
    const taken = (row: Rect[]) => row.filter((r) => r !== own);
    let chosen = 0;
    rows.forEach((row, i) => {
      if (rowDistance(row, point.y) < rowDistance(rows[chosen], point.y)) {
        chosen = i;
      }
    });
    const before = rows
      .slice(0, chosen)
      .reduce((n, row) => n + taken(row).length, 0);
    return (
      before +
      taken(rows[chosen] ?? []).filter((r) => point.x > r.x + r.width / 2)
        .length
    );
  }
  return items.filter((r) =>
    orientation === "vertical"
      ? point.y > r.y + r.height / 2
      : point.x > r.x + r.width / 2,
  ).length;
};

/**
 * The insertion line for `index`, relative to the zone: in the middle of the
 * gap between the item before it and the item at it, on the outer edge at
 * either end, as long as the item beside it. Null in an empty zone. In a zone
 * that wraps the line is vertical, and where `index` is a row break it stands
 * at the start of the item at it, on the next row. `own` is as for
 * `insertionIndex`: when it is alone on its row, that row is kept, and the
 * line at its own place stands at the start of it.
 */
export const indicatorAt = (
  zone: Rect,
  items: Rect[],
  index: number,
  orientation: DropOrientation,
  own?: Rect,
): Rect | null => {
  const vertical = orientation === "vertical";
  const start = (r: Rect) => (vertical ? r.y : r.x);
  const end = (r: Rect) => (vertical ? r.y + r.height : r.x + r.width);
  const keep =
    orientation === "wrap" &&
    own &&
    wrapRows([...items, own]).find((row) => row.includes(own))?.length === 1;
  const sorted =
    orientation === "wrap"
      ? wrapRows(keep && own ? [...items, own] : items).flat()
      : [...items].sort((a, b) => start(a) - start(b));
  // The kept item holds its own slot, so every index past it is one on.
  const slot = keep && own && index > sorted.indexOf(own) ? index + 1 : index;
  const before = sorted[slot - 1];
  const after = sorted[slot];
  const beside = after ?? before;
  if (!beside) return null;
  // Across a row break the gap between the two is not where the line goes.
  const sameRow =
    orientation !== "wrap" ||
    (before &&
      after &&
      before.y < after.y + after.height &&
      after.y < before.y + before.height);
  const at =
    before && after && sameRow
      ? (end(before) + start(after)) / 2
      : after
        ? start(after)
        : end(before);
  const line = at - INDICATOR / 2;
  return vertical
    ? {
        x: beside.x - zone.x,
        y: line - zone.y,
        width: beside.width,
        height: INDICATOR,
      }
    : {
        x: line - zone.x,
        y: beside.y - zone.y,
        width: INDICATOR,
        height: beside.height,
      };
};
