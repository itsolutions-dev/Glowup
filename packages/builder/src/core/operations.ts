// Every edit the layout editor makes, as a function from a document to a new
// one (spec §11.3–11.7). A refused edit returns the same document, so the
// caller can tell. Each structural edit ends with `normalizeFields`, so form
// bindings follow the fields wherever they go.

import {
  findNode,
  newId,
  slotNodes,
  slotOf,
  updateNode,
  type Binding,
  type GridPlacement,
  type LayoutDocument,
  type LayoutNode,
  type NodeId,
  type Slot,
} from "./document";
import {
  extent,
  firstFreeCell,
  isLastDown,
  pushDown,
  rowsFor,
  type Placed,
} from "./engine";
import { normalizeFields } from "./forms";
import { arrangementOf, isSpacing, slotGrid } from "./layout";
import { acceptsChild, entryFor } from "./registry";

/** A grid slot takes a cell; a flow container takes an index. */
export type Destination =
  | { slot: Slot; cell: { x: number; y: number } }
  | { slot: Slot; index: number };

/** The slot's grid columns, or null for a flow container (or a slot that does not exist). */
export const slotColumns = (doc: LayoutDocument, slot: Slot): number | null => {
  if (slot.kind === "page") return doc.grid.columns;
  const parent = findNode(doc, slot.parent);
  if (!parent) return null;
  if (slot.kind === "tab") return parent.tabs?.[slot.tab]?.columns ?? null;
  return arrangementOf(parent) === "grid" ? (parent.columns ?? null) : null;
};

const slotExists = (doc: LayoutDocument, slot: Slot) => {
  if (slot.kind === "page") return true;
  const parent = findNode(doc, slot.parent);
  if (!parent) return false;
  return slot.kind === "tab"
    ? !!parent.tabs?.[slot.tab]
    : // A flow container saved without children holds none yet.
      Array.isArray(parent.children) || entryFor(parent.type)?.kind === "flow";
};

const setSlotNodes = (
  doc: LayoutDocument,
  slot: Slot,
  nodes: LayoutNode[],
): LayoutDocument => {
  if (slot.kind === "page") return { ...doc, items: nodes };
  if (slot.kind === "children") {
    return updateNode(doc, slot.parent, (node) => ({
      ...node,
      children: nodes,
    }));
  }
  return updateNode(doc, slot.parent, (node) => ({
    ...node,
    tabs: node.tabs?.map((panel, i) =>
      i === slot.tab ? { ...panel, children: nodes } : panel,
    ),
  }));
};

const subtree = (node: LayoutNode): LayoutNode[] => [
  node,
  ...(node.children ?? []).flatMap(subtree),
  ...(node.tabs ?? []).flatMap((panel) => panel.children.flatMap(subtree)),
];

const idsOf = (node: LayoutNode) => new Set(subtree(node).map((n) => n.id));

const layoutsOf = (nodes: LayoutNode[]): GridPlacement[] =>
  nodes.flatMap((n) => (n.layout ? [n.layout] : []));

/** One string per slot, to compare two. */
export const slotKey = (slot: Slot) =>
  slot.kind === "page"
    ? "page"
    : `${slot.kind}:${slot.parent}:${slot.kind === "tab" ? slot.tab : ""}`;

/** Inside a Form: the slot's parent is a Form or sits in one. */
const insideForm = (doc: LayoutDocument, slot: Slot): boolean => {
  let current: Slot | null = slot;
  while (current && current.kind !== "page") {
    const parent = findNode(doc, current.parent);
    if (entryFor(parent?.type ?? "")?.form) return true;
    current = slotOf(doc, current.parent);
  }
  return false;
};

/** How wide a container's own grids reach: it cannot be narrower. */
const contentColumns = (node: LayoutNode): number =>
  Math.max(
    extent(layoutsOf(node.children ?? [])).columns,
    ...(node.tabs ?? []).map(
      (panel) => extent(layoutsOf(panel.children)).columns,
    ),
    0,
  );

/**
 * Whether a node of `type` may go in `slot`, with its subtree when it is
 * `moving`: a node of the document (by id), or one the app prepared (a saved
 * widget). The slot exists and accepts it, it is not inside the moving node,
 * no Form lands inside a Form, and a container's content fits the slot's
 * columns.
 */
export const canPlace = (
  doc: LayoutDocument,
  type: string,
  slot: Slot,
  moving?: NodeId | LayoutNode,
): boolean => {
  if (!entryFor(type) || !slotExists(doc, slot)) return false;
  // What floats needs a grid to float over: a flow container keeps an order.
  if (entryFor(type)!.floating && slotColumns(doc, slot) === null) return false;
  if (slot.kind !== "page") {
    const parent = findNode(doc, slot.parent);
    if (!parent || !acceptsChild(parent.type, type)) return false;
  }
  const prepared = typeof moving === "object" ? moving : null;
  const own = typeof moving === "string" ? findNode(doc, moving) : null;
  // A prepared node is from outside the document: its ids are its own.
  if (own && slot.kind !== "page") {
    if (subtree(own).some((n) => n.id === slot.parent)) return false;
  }
  const brought = own ?? prepared;
  const nodes = brought ? subtree(brought) : [];
  const bringsForm = brought
    ? nodes.some((n) => entryFor(n.type)?.form)
    : !!entryFor(type)!.form;
  if (bringsForm && insideForm(doc, slot)) return false;
  const columns = slotColumns(doc, slot);
  if (brought && columns !== null && contentColumns(brought) > columns) {
    return false;
  }
  return true;
};

/** A container's own grids follow its width. */
const withWidth = (node: LayoutNode, layout: GridPlacement): LayoutNode => {
  const kind = arrangementOf(node);
  return {
    ...node,
    layout,
    ...(kind === "grid" ? { columns: layout.w } : {}),
    ...(node.tabs
      ? { tabs: node.tabs.map((panel) => ({ ...panel, columns: layout.w })) }
      : {}),
  };
};

/**
 * The `auto` and `fill` a node keeps on a grid: both, as it had them. A
 * move, a resize, a copy and a prepared node follow it; `placeIn` then keeps
 * a fill only on the last one down in its columns (`fillsAtBottom`), so
 * several fills share a grid while their columns do not overlap.
 */
const flagsOn = (
  node: LayoutNode,
): Pick<GridPlacement, "auto" | "fill" | "yieldTo"> => ({
  ...(node.layout?.auto ? { auto: true } : {}),
  ...(node.layout?.fill ? { fill: true } : {}),
  ...(node.layout?.yieldTo ? { yieldTo: node.layout.yieldTo } : {}),
});

/** A grid's placed nodes as items, its floating ones left out. */
const gridItems = (nodes: LayoutNode[]): Placed[] =>
  nodes.flatMap((n) =>
    n.layout && !n.float ? [{ id: n.id, ...n.layout }] : [],
  );

/**
 * A grid's nodes with `fill` kept only where nothing sits under it (spec §4,
 * `isLastDown`): a node placed under a fill takes the fill away, since the
 * fill would be drawn over it. Every structural edit places through
 * `placeIn`, so this is the one rule for all of them.
 */
const fillsAtBottom = (nodes: LayoutNode[]): LayoutNode[] => {
  const items = gridItems(nodes);
  return nodes.map((n) => {
    if (!n.layout?.fill || n.float || isLastDown(items, n.id)) return n;
    const { fill: _fill, ...layout } = n.layout;
    return { ...n, layout };
  });
};

/**
 * The slot's nodes with `node` on the cells of `layout` (where it was in the
 * list, or at the end when new), keeping its own `auto` and `fill`
 * (`flagsOn`), the rest pushed down below it, and a fill kept only on the
 * last one down (`fillsAtBottom`).
 */
const placeIn = (
  nodes: LayoutNode[],
  node: LayoutNode,
  layout: GridPlacement,
): LayoutNode[] => {
  const { auto: _auto, fill: _fill, yieldTo: _yieldTo, ...cells } = layout;
  const placed = withWidth(node, { ...cells, ...flagsOn(node) });
  const list = nodes.some((n) => n.id === node.id)
    ? nodes.map((n) => (n.id === node.id ? placed : n))
    : [...nodes, placed];
  const moved = pushDown(
    list.map((n) => ({ id: n.id, ...(n.layout as GridPlacement) })),
    node.id,
  );
  return fillsAtBottom(
    list.map((n, i) =>
      n.layout && moved[i].y !== n.layout.y
        ? { ...n, layout: { ...n.layout, y: moved[i].y } }
        : n,
    ),
  );
};

/** A layout for `size` at `cell`, on whole cells, cut to the columns. */
const fit = (
  cell: { x: number; y: number },
  size: { w: number; h: number },
  columns: number,
): GridPlacement => {
  const w = Math.min(size.w, columns);
  return {
    x: Math.min(Math.max(0, Math.round(cell.x)), columns - w),
    y: Math.max(0, Math.round(cell.y)),
    w,
    h: size.h,
  };
};

/** A new node of `type`, with its manifest defaults and the document's next id; no slot yet. */
export const createNode = (doc: LayoutDocument, type: string): LayoutNode => {
  const entry = entryFor(type)!;
  const node: LayoutNode = {
    id: newId(doc),
    type,
    props: structuredClone(entry.defaultProps),
  };
  if (entry.defaultText !== undefined) node.text = entry.defaultText;
  if (entry.floating) node.float = { corner: "bottomRight" };
  if (entry.spacing?.gap !== undefined) node.gap = entry.spacing.gap;
  if (entry.spacing?.padding !== undefined) {
    node.padding = entry.spacing.padding;
  }
  if (entry.kind === "grid" || entry.startsAsGrid) {
    node.columns = entry.defaultSize.w;
    node.children = [];
  }
  if (entry.kind === "flow") node.children = [];
  if (entry.kind === "tabs") {
    node.tabs = ["Tab 1", "Tab 2"].map((label) => ({
      label,
      columns: entry.defaultSize.w,
      children: [],
    }));
  }
  return node;
};

/** Puts `node` (without a slot yet) at `dest` in `doc`; a grid sent an index uses its first free cell. */
const put = (
  doc: LayoutDocument,
  node: LayoutNode,
  dest: Destination,
  size: { w: number; h: number },
): LayoutDocument => {
  const nodes = slotNodes(doc, dest.slot);
  const columns = slotColumns(doc, dest.slot);
  if (columns !== null) {
    const cell =
      "cell" in dest
        ? dest.cell
        : firstFreeCell(layoutsOf(nodes), size, columns);
    return setSlotNodes(
      doc,
      dest.slot,
      placeIn(nodes, node, fit(cell, size, columns)),
    );
  }
  const { layout: _dropped, ...flowNode } = node;
  const index = "index" in dest ? dest.index : nodes.length;
  const next = [...nodes];
  next.splice(Math.max(0, Math.min(index, nodes.length)), 0, flowNode);
  return setSlotNodes(doc, dest.slot, next);
};

export const insertNode = (
  doc: LayoutDocument,
  type: string,
  dest: Destination,
): { doc: LayoutDocument; id: NodeId } => {
  if (!canPlace(doc, type, dest.slot)) return { doc, id: "" };
  const node = createNode(doc, type);
  const out = put(doc, node, dest, entryFor(type)!.defaultSize);
  return { doc: normalizeFields(out, new Set([node.id])), id: node.id };
};

const without = (doc: LayoutDocument, id: NodeId): LayoutDocument => {
  const slot = slotOf(doc, id);
  if (!slot) return doc;
  return setSlotNodes(
    doc,
    slot,
    slotNodes(doc, slot).filter((n) => n.id !== id),
  );
};

export const moveNode = (
  doc: LayoutDocument,
  id: NodeId,
  dest: Destination,
): LayoutDocument => {
  const node = findNode(doc, id);
  if (!node || !canPlace(doc, node.type, dest.slot, id)) return doc;
  const from = slotOf(doc, id) as Slot;
  if (slotKey(from) === slotKey(dest.slot)) {
    if (node.layout && "cell" in dest) {
      const { w, h } = node.layout;
      return placeNode(doc, id, { ...dest.cell, w, h });
    }
    // By index to where it already is: on that grid, or at its own place in that flow.
    if (
      "index" in dest &&
      (slotColumns(doc, from) !== null ||
        slotNodes(doc, from).findIndex((n) => n.id === id) === dest.index)
    ) {
      return doc;
    }
  }
  // Out of a flow, a container comes back no narrower than its children reach.
  const { w, h } = entryFor(node.type)!.defaultSize;
  const size = node.layout ?? { w: Math.max(w, contentColumns(node)), h };
  return normalizeFields(put(without(doc, id), node, dest, size), idsOf(node));
};

export const removeNode = (doc: LayoutDocument, id: NodeId): LayoutDocument =>
  findNode(doc, id) ? normalizeFields(without(doc, id)) : doc;

/** The node's subtree with every id new, counting up from the document's next id. */
const renumber = (doc: LayoutDocument, node: LayoutNode): LayoutNode => {
  let next = Number(newId(doc).slice(1));
  const copy = (n: LayoutNode): LayoutNode => ({
    ...n,
    id: `n${next++}`,
    ...(n.children ? { children: n.children.map(copy) } : {}),
    ...(n.tabs
      ? {
          tabs: n.tabs.map((panel) => ({
            ...panel,
            children: panel.children.map(copy),
          })),
        }
      : {}),
  });
  return copy(node);
};

export const duplicateNode = (
  doc: LayoutDocument,
  id: NodeId,
): { doc: LayoutDocument; id: NodeId } => {
  const node = findNode(doc, id);
  const slot = slotOf(doc, id);
  if (!node || !slot) return { doc, id: "" };
  const copy = renumber(doc, node);
  const nodes = slotNodes(doc, slot);
  let out: LayoutDocument;
  if (node.layout) {
    // The first free cell from the row under the original: nothing is pushed.
    const { y, h } = node.layout;
    const columns = slotColumns(doc, slot) as number;
    const cell = firstFreeCell(layoutsOf(nodes), node.layout, columns, y + h);
    out = setSlotNodes(
      doc,
      slot,
      placeIn(nodes, copy, { ...node.layout, ...cell }),
    );
  } else {
    const index = nodes.findIndex((n) => n.id === id) + 1;
    out = put(doc, copy, { slot, index }, entryFor(node.type)!.defaultSize);
  }
  return { doc: normalizeFields(out, idsOf(copy)), id: copy.id };
};

/**
 * Puts a copy of `node`, every id new, at `dest`: a node the app prepared (a
 * saved widget, or a Library node standing for one), checked with its subtree
 * as a moved node is. Its own layout gives its size, no narrower than its
 * content reaches, and its `auto` and `fill` as a moved node keeps them;
 * the id is "" when refused.
 */
export const insertTree = (
  doc: LayoutDocument,
  node: LayoutNode,
  dest: Destination,
): { doc: LayoutDocument; id: NodeId } => {
  const entry = entryFor(node.type);
  if (!entry || !canPlace(doc, node.type, dest.slot, node)) {
    return { doc, id: "" };
  }
  const copy = renumber(doc, node);
  const base = copy.layout ?? entry.defaultSize;
  const size = { w: Math.max(base.w, contentColumns(node)), h: base.h };
  const out = put(doc, copy, dest, size);
  return { doc: normalizeFields(out, idsOf(copy)), id: copy.id };
};

/**
 * Replaces a Library node with `content` (the saved widget it stood for), on
 * the node's own cells, every id new. Refused, the same document, when `id` is
 * not a Library node.
 */
export const detachLibraryNode = (
  doc: LayoutDocument,
  id: NodeId,
  content: LayoutNode,
): LayoutDocument => {
  const node = findNode(doc, id);
  if (node?.type !== "Library") return doc;
  const { layout: _own, ...rest } = renumber(doc, content);
  const detached: LayoutNode = node.layout
    ? { ...rest, layout: node.layout }
    : rest;
  return normalizeFields(
    updateNode(doc, id, () => detached),
    idsOf(detached),
  );
};

/** Merges props; a key set to undefined is removed. A field follows a new label. */
export const setProps = (
  doc: LayoutDocument,
  id: NodeId,
  props: Record<string, unknown>,
): LayoutDocument => {
  const out = updateNode(doc, id, (node) => {
    const merged: Record<string, unknown> = { ...node.props, ...props };
    for (const [key, value] of Object.entries(props)) {
      if (value === undefined) delete merged[key];
    }
    return JSON.stringify(merged) === JSON.stringify(node.props)
      ? node
      : { ...node, props: merged };
  });
  return out === doc ? doc : normalizeFields(out);
};

/** The layout's name, trimmed; refused when empty or unchanged. */
export const setName = (doc: LayoutDocument, name: string): LayoutDocument => {
  const trimmed = name.trim();
  return trimmed === "" || trimmed === doc.name
    ? doc
    : { ...doc, name: trimmed };
};

/** A text component's label, typed in or bound; refused on any other kind. */
export const setText = (
  doc: LayoutDocument,
  id: NodeId,
  text: string | Binding,
): LayoutDocument =>
  updateNode(doc, id, (node) =>
    entryFor(node.type)?.kind !== "text" ||
    JSON.stringify(node.text) === JSON.stringify(text)
      ? node
      : { ...node, text },
  );

/**
 * Moves or resizes a node within its own grid: whole cells, inside the
 * columns, no smaller than the manifest's `minSize`, a container no narrower
 * than its children reach. A placement that keeps the right (or bottom) edge
 * is a resize from the left (or top): that edge stays put. What it now covers
 * is pushed down. Refuses numbers that are not finite.
 */
export const placeNode = (
  doc: LayoutDocument,
  id: NodeId,
  placement: GridPlacement,
): LayoutDocument => {
  const node = findNode(doc, id);
  const slot = slotOf(doc, id);
  const columns = slot ? slotColumns(doc, slot) : null;
  const entry = entryFor(node?.type ?? "");
  const old = node?.layout;
  if (!old || !slot || columns === null || !entry) return doc;
  const values = [placement.x, placement.y, placement.w, placement.h];
  if (!values.every(Number.isFinite)) return doc;
  let [x, y, w, h] = values.map(Math.round);
  const minW = Math.max(entry.minSize.w, contentColumns(node));
  const right = old.x + old.w;
  if (x + w === right) {
    w = Math.max(right - Math.max(0, x), minW);
    x = right - w;
  } else if (x === old.x) {
    // A handle on the right past the last column: the left edge stays put.
    w = Math.min(w, columns - x);
  }
  const bottom = old.y + old.h;
  if (y + h === bottom) {
    h = Math.max(bottom - Math.max(0, y), entry.minSize.h);
    y = bottom - h;
  }
  const layout = fit(
    { x, y },
    {
      w: Math.min(Math.max(w, minW), columns),
      h: Math.max(h, entry.minSize.h),
    },
    columns,
  );
  if (
    layout.x === old.x &&
    layout.y === old.y &&
    layout.w === old.w &&
    layout.h === old.h
  ) {
    return doc;
  }
  return setSlotNodes(doc, slot, placeIn(slotNodes(doc, slot), node, layout));
};

/**
 * Grows a node on a grid to hold `contentHeight` dp; never shrinks it. An
 * `auto` or `fill` node is refused: its height is drawn, never written.
 */
export const growToFit = (
  doc: LayoutDocument,
  id: NodeId,
  contentHeight: number,
  /** The page's row as drawn, when `fitRows` divides its height. */
  pageRowHeight?: number,
): LayoutDocument => {
  const node = findNode(doc, id);
  const slot = slotOf(doc, id);
  if (!node?.layout || !slot || !Number.isFinite(contentHeight)) return doc;
  if (node.layout.auto || node.layout.fill) return doc;
  const grid = slotGrid(doc, slot, pageRowHeight);
  if (!grid) return doc;
  const rows = rowsFor(contentHeight, grid.rowHeight, grid.gap);
  if (rows <= node.layout.h) return doc;
  return setSlotNodes(
    doc,
    slot,
    placeIn(slotNodes(doc, slot), node, { ...node.layout, h: rows }),
  );
};

const withTabs = (
  doc: LayoutDocument,
  id: NodeId,
  change: (
    tabs: NonNullable<LayoutNode["tabs"]>,
    node: LayoutNode,
  ) => NonNullable<LayoutNode["tabs"]> | null,
): LayoutDocument => {
  const node = findNode(doc, id);
  if (!node?.tabs) return doc;
  const tabs = change(node.tabs, node);
  if (!tabs) return doc;
  return normalizeFields(updateNode(doc, id, (n) => ({ ...n, tabs })));
};

export const addTab = (
  doc: LayoutDocument,
  id: NodeId,
  label: string,
): LayoutDocument =>
  withTabs(doc, id, (tabs, node) => [
    ...tabs,
    {
      label,
      columns: node.layout?.w ?? tabs[0]?.columns ?? doc.grid.columns,
      children: [],
    },
  ]);

export const renameTab = (
  doc: LayoutDocument,
  id: NodeId,
  tab: number,
  label: string,
): LayoutDocument =>
  withTabs(doc, id, (tabs) =>
    tabs[tab] && tabs[tab].label !== label
      ? tabs.map((panel, i) => (i === tab ? { ...panel, label } : panel))
      : null,
  );

/** Removes a tab and what it holds; a TabbedPanel always keeps one tab. */
export const removeTab = (
  doc: LayoutDocument,
  id: NodeId,
  tab: number,
): LayoutDocument =>
  withTabs(doc, id, (tabs) =>
    tabs.length > 1 && tabs[tab] ? tabs.filter((_, i) => i !== tab) : null,
  );

export const moveTab = (
  doc: LayoutDocument,
  id: NodeId,
  from: number,
  to: number,
): LayoutDocument =>
  withTabs(doc, id, (tabs) => {
    if (from === to || !tabs[from] || to < 0 || to >= tabs.length) return null;
    const next = [...tabs];
    const [panel] = next.splice(from, 1);
    next.splice(to, 0, panel);
    return next;
  });

/**
 * Turns a node on a grid's `fill` (down to the grid's bottom) or `auto` (as
 * tall as its content) on or off. A fill is refused while something sits
 * under the node in its columns.
 */
export const setLayoutFlag = (
  doc: LayoutDocument,
  id: NodeId,
  flag: "fill" | "auto",
  on: boolean,
): LayoutDocument => {
  const node = findNode(doc, id);
  const slot = slotOf(doc, id);
  if (!node?.layout || !slot || node.float || !!node.layout[flag] === on) {
    return doc;
  }
  if (
    on &&
    flag === "fill" &&
    !isLastDown(gridItems(slotNodes(doc, slot)), id)
  ) {
    return doc;
  }
  return updateNode(doc, id, (one) => {
    const { [flag]: _old, ...layout } = one.layout!;
    return { ...one, layout: on ? { ...layout, [flag]: true } : layout };
  });
};

/**
 * The `gap` or `padding` of a container, or of the page (`id` null), in dp on
 * the spacing scale; `undefined` goes back to the default (the page keeps a
 * gap of its own, so there it is refused).
 */
export const setSpacing = (
  doc: LayoutDocument,
  id: NodeId | null,
  key: "gap" | "padding",
  value: number | undefined,
): LayoutDocument => {
  if (value !== undefined && !isSpacing(value)) return doc;
  if (id === null) {
    if (doc.grid[key] === value || (key === "gap" && value === undefined)) {
      return doc;
    }
    const { [key]: _old, ...grid } = doc.grid;
    return {
      ...doc,
      grid: {
        ...grid,
        ...(value === undefined ? {} : { [key]: value }),
      } as LayoutDocument["grid"],
    };
  }
  return updateNode(doc, id, (node) => {
    if (node[key] === value) return node;
    const { [key]: _old, ...rest } = node;
    return value === undefined ? rest : { ...rest, [key]: value };
  });
};

/**
 * How a flow container arranges its children: `"grid"` gives each the cells it
 * had in reading order (a column one under the other, a row side by side,
 * wrapping), as tall as their content; `"flow"` takes the cells away and keeps
 * that order. Refused for any other node, and for `"flow"` while something
 * floats over the grid.
 */
export const setArrangement = (
  doc: LayoutDocument,
  id: NodeId,
  arrangement: "grid" | "flow",
): LayoutDocument => {
  const node = findNode(doc, id);
  const slot = slotOf(doc, id);
  const entry = entryFor(node?.type ?? "");
  if (!node || !slot || entry?.kind !== "flow") return doc;
  if (arrangementOf(node) === arrangement) return doc;
  const children = node.children ?? [];
  if (arrangement === "flow") {
    if (children.some((child) => child.float)) return doc;
    const ordered = [...children]
      .sort(
        (a, b) =>
          (a.layout?.y ?? 0) - (b.layout?.y ?? 0) ||
          (a.layout?.x ?? 0) - (b.layout?.x ?? 0),
      )
      .map(({ layout: _dropped, ...child }) => child);
    const { columns: _columns, ...rest } = node;
    return normalizeFields(
      updateNode(doc, id, () => ({ ...rest, children: ordered })),
    );
  }
  // As wide as its cells; in a flow itself, as wide as the page.
  const columns = node.layout?.w ?? doc.grid.columns;
  const across = entry.direction === "row";
  let x = 0;
  let y = 0;
  const placed = children.map((child) => {
    const { defaultSize } = entryFor(child.type)!;
    const w = across
      ? Math.min(Math.max(defaultSize.w, contentColumns(child)), columns)
      : columns;
    if (x + w > columns) {
      x = 0;
      y += 1;
    }
    const layout = { x, y, w, h: 1, auto: true };
    if (across) x += w;
    else y += 1;
    return withWidth(child, layout);
  });
  return normalizeFields(
    updateNode(doc, id, (one) => ({ ...one, columns, children: placed })),
  );
};
