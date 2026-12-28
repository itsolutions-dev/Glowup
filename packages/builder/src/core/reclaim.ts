// What a hidden node gives back to its neighbours. A node a view does not draw
// (nothing to show, an action not available) leaves its cells empty; the
// nodes of a fixed grid take them, as the node's `yieldTo` says.
// Pure: the items are never mutated.

import type { GridLayoutItem } from "@its/glowup-ui";

import type { YieldTo } from "./document";

/** A grid item with what a hidden one does with its cells. */
export type ReclaimItem = GridLayoutItem & { yieldTo?: YieldTo };

/** Reading order: down the page, then across it. */
const byPlacement = (one: ReclaimItem, other: ReclaimItem) =>
  one.y - other.y || one.x - other.x;

/** Whether any of these items stands in the row, anywhere across the columns `x` to `x + w`. */
const occupied = (items: ReclaimItem[], x: number, w: number, row: number) =>
  items.some(
    (item) =>
      row >= item.y &&
      row < item.y + item.h &&
      x < item.x + item.w &&
      item.x < x + w,
  );

/**
 * The shown items (`items` less the `hidden` ones), in their own order, with
 * the cells the hidden ones held handed on.
 *
 * Down: an item grows into the rows a hidden one left free beneath it, and a
 * column whose foot is free grows into that too. Worked out in reading order
 * against what has already grown, so two items cannot claim the same rows,
 * and only into rows some item of `items` declares: a row nothing was ever
 * placed in is room the author left. An `auto` item is as tall as its content
 * and does not grow.
 *
 * Down is the default (`yieldTo` `"above"` or left out). A hidden item that
 * yields `"left"` gives its cells to the other side instead: every shown item
 * whose right edge is the hidden item's `x` and whose rows lie within the
 * hidden item's rows is made as much wider as it, and nobody grows down into
 * its rows. If no item qualifies, nothing widens.
 *
 * With nothing hidden, `items` itself.
 */
export const reclaimHidden = (
  items: ReclaimItem[],
  hidden: ReadonlySet<string>,
): ReclaimItem[] => {
  if (!items.some((item) => hidden.has(item.id))) return items;
  const shown = items.filter((item) => !hidden.has(item.id));
  const rows = Math.max(1, ...items.map((item) => item.y + item.h));
  // The rows a hidden item that yields left held go to nobody below.
  const declared = items.filter(
    (item) => !(hidden.has(item.id) && item.yieldTo === "left"),
  );

  const grown = new Map<string, ReclaimItem>();
  const before: ReclaimItem[] = [];
  for (const item of [...shown].sort(byPlacement)) {
    let h = item.h;
    while (
      !item.auto &&
      item.y + h < rows &&
      occupied(declared, item.x, item.w, item.y + h) &&
      !occupied(before, item.x, item.w, item.y + h) &&
      !occupied(shown, item.x, item.w, item.y + h)
    ) {
      h += 1;
    }
    const next = h === item.h ? item : { ...item, h };
    grown.set(item.id, next);
    before.push(next);
  }

  const heldBy = (id: string) => grown.get(id) as ReclaimItem;
  const leftHidden = items
    .filter((item) => hidden.has(item.id) && item.yieldTo === "left")
    .sort((a, b) => a.x - b.x);
  for (const gone of leftHidden) {
    for (const item of shown) {
      const now = heldBy(item.id);
      if (
        now.x + now.w === gone.x &&
        item.y >= gone.y &&
        item.y + item.h <= gone.y + gone.h
      ) {
        grown.set(item.id, { ...now, w: now.w + gone.w });
      }
    }
  }

  return shown.map((item) => heldBy(item.id));
};
