// Opening a layout's JSON (spec §14): refused when it is not a layout this
// editor can read, otherwise repaired into a sound document, with a note for
// everything dropped or moved. Never mutates what it parsed.

import { checkDocument } from "./check";
import { componentProps } from "./docgen";
import type {
  GridPlacement,
  GridSettings,
  LayoutDocument,
  LayoutNode,
  NodeRule,
  TabPanel,
  YieldTo,
} from "./document";
import { YIELD_TO } from "./document";
import { firstFreeCell, isFitRows, isLastDown, overlaps } from "./engine";
import { normalizeFields } from "./forms";
import { isSpacing } from "./layout";
import { acceptsChild, entryFor } from "./registry";
import { isActionRef, isBinding, isColorRef } from "./values";

export type ImportResult =
  | { ok: true; doc: LayoutDocument; notes: string[] }
  | { ok: false; error: string };

type Raw = Record<string, unknown>;

const isObject = (value: unknown): value is Raw =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const list = (value: unknown): unknown[] => (Array.isArray(value) ? value : []);
const whole = (value: unknown, fallback: number) =>
  Number.isInteger(value) ? (value as number) : fallback;
/** What kind of JSON value: a prop must keep the kind of its starting value. */
const kindOf = (value: unknown) =>
  Array.isArray(value) ? "array" : value === null ? "null" : typeof value;
/** Ids are `n` and a counter (§7): they become keys and constant names in the export. */
const ID = /^n\d+$/;
/** A binding, an action or a theme colour: a prop takes one whatever kind its literal is. */
const isMarked = (value: unknown) =>
  isBinding(value) || isActionRef(value) || isColorRef(value);
const CORNERS = ["bottomRight", "bottomLeft", "topRight", "topLeft"] as const;
type Corner = (typeof CORNERS)[number];

/** A rule rebuilt, or null when it has no condition; a colour that is no theme role is dropped. */
const ruleOf = (raw: unknown): NodeRule | null => {
  if (!isObject(raw) || !isObject(raw.when)) return null;
  return {
    when: raw.when,
    ...(isColorRef(raw.color) ? { color: raw.color } : {}),
    ...(typeof raw.hidden === "boolean" ? { hidden: raw.hidden } : {}),
  };
};

export type MigrateResult =
  { document: LayoutDocument; dropped: string[] } | { error: string };

/**
 * A parsed layout of any version this editor reads, repaired into a version 2
 * document. Version 1's nodes are version 2's without its additions (bound
 * texts, rules, `float`, `auto` and `fill` cells, bound props, actions and
 * colour references), which a version 2 document keeps.
 */
export const migrateDocument = (raw: unknown): MigrateResult => {
  const result = readLayout(raw);
  return result.ok
    ? { document: result.doc, dropped: result.notes }
    : { error: result.error };
};

export const parseLayout = (text: string): ImportResult => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (error) {
    return {
      ok: false,
      error: `Not JSON: ${error instanceof Error ? error.message : error}`,
    };
  }
  return readLayout(parsed);
};

const readLayout = (parsed: unknown): ImportResult => {
  if (!isObject(parsed) || parsed.format !== "glowup-layout") {
    return { ok: false, error: "Not a Glowup layout" };
  }
  if (typeof parsed.version === "number" && parsed.version > 2) {
    return {
      ok: false,
      error: `Made by a newer editor (version ${parsed.version})`,
    };
  }
  if (!isObject(parsed.grid) || !Array.isArray(parsed.items)) {
    return { ok: false, error: "No grid or items" };
  }

  const notes: string[] = [];
  const grid: GridSettings = {
    columns: whole(parsed.grid.columns, 12),
    rowHeight: whole(parsed.grid.rowHeight, 48),
    gap: whole(parsed.grid.gap, 16),
  };
  if (parsed.grid.fitRows !== undefined) {
    if (isFitRows(parsed.grid.fitRows)) grid.fitRows = parsed.grid.fitRows;
    else notes.push("Removed the grid's fitRows: not a whole number 1 to 48");
  }

  if (parsed.grid.padding !== undefined) {
    if (isSpacing(parsed.grid.padding)) grid.padding = parsed.grid.padding;
    else notes.push("Removed the grid's padding: off the spacing scale");
  }

  // Ids: the first of each stays, a repeated one gets the next free number.
  const seen = new Set<string>();
  let next =
    1 +
    Math.max(
      0,
      ...(JSON.stringify(parsed)
        .match(/"id":"n(\d+)"/g)
        ?.map((m) => Number(m.slice(7, -1))) ?? []),
    );

  /** One slot's nodes: `columns` for a grid, null for a flow. */
  const slot = (
    raws: unknown[],
    parent: string | null,
    columns: number | null,
    inForm: boolean,
  ): LayoutNode[] => {
    const nodes: { node: LayoutNode; layout: unknown }[] = [];
    for (const raw of raws) {
      if (!isObject(raw)) continue;
      const type = String(raw.type);
      let id = String(raw.id);
      const entry = entryFor(type);
      if (!entry) {
        notes.push(`Dropped ${id}: unknown type ${JSON.stringify(type)}`);
        continue;
      }
      if (parent && !acceptsChild(parent, type)) {
        notes.push(`Dropped ${id}: a ${parent} does not take a ${type}`);
        continue;
      }
      if (inForm && entry.form) {
        notes.push(`Dropped ${id}: a Form cannot hold another Form`);
        continue;
      }
      if (!ID.test(id)) {
        const renamed = `n${next++}`;
        notes.push(`Renamed ${id} to ${renamed}`);
        id = renamed;
      } else if (seen.has(id)) {
        const renamed = `n${next++}`;
        notes.push(`Renamed a second ${id} to ${renamed}`);
        id = renamed;
      }
      seen.add(id);

      const known = componentProps(type);
      const props: Raw = {};
      for (const [name, value] of Object.entries(
        isObject(raw.props) ? raw.props : {},
      )) {
        if (known && !known.some((p) => p.name === name)) {
          notes.push(`Removed ${JSON.stringify(name)} from ${id}`);
        } else if (
          !isMarked(value) &&
          name in entry.defaultProps &&
          kindOf(entry.defaultProps[name]) !== kindOf(value)
        ) {
          notes.push(
            `Removed ${JSON.stringify(name)} from ${id}: not the kind of value it takes`,
          );
        } else {
          props[name] = value;
        }
      }

      const node: LayoutNode = { id, type, props };
      if (typeof raw.text === "string" || isBinding(raw.text)) {
        node.text = raw.text;
      } else if (raw.text !== undefined) {
        notes.push(`Removed ${id}'s text: not a text or a binding`);
      }
      if (raw.rules !== undefined) {
        const given = list(raw.rules);
        const rules = given.flatMap((one) => ruleOf(one) ?? []);
        // A rule rebuilt keeps a subset of its keys: one fewer is one dropped.
        const intact =
          Array.isArray(raw.rules) &&
          rules.length === given.length &&
          rules.every(
            (rule, i) =>
              Object.keys(rule).length === Object.keys(given[i] as Raw).length,
          );
        if (!intact) {
          notes.push(
            `Repaired ${id}'s rules: each is a condition, with a theme colour or a hidden switch`,
          );
        }
        if (rules.length > 0) node.rules = rules;
      }
      if (raw.float !== undefined) {
        const corner = isObject(raw.float) ? raw.float.corner : undefined;
        if (columns !== null && CORNERS.includes(corner as Corner)) {
          node.float = { corner: corner as Corner };
        } else {
          notes.push(`Removed ${id}'s float: not a corner of a grid`);
        }
      }
      if (entry.floating) {
        if (columns === null) {
          notes.push(`Dropped ${id}: a ${type} floats over a grid`);
          continue;
        }
        if (!node.float) {
          node.float = { corner: "bottomRight" };
          notes.push(`Set ${id} floating: a ${type} has no cell`);
        }
      }
      if (isObject(raw.field)) {
        // Rebuilt, never trusted: a binding with no rules list breaks the export.
        const { name, rules, auto } = raw.field;
        node.field = {
          name: typeof name === "string" ? name : "",
          rules: list(rules).filter(isObject),
          ...(auto === true ? { auto } : {}),
        };
      }
      for (const key of ["gap", "padding"] as const) {
        const value = raw[key];
        if (value === undefined) continue;
        if (isSpacing(value)) node[key] = value;
        else notes.push(`Removed ${id}'s ${key}: off the spacing scale`);
      }
      const form = inForm || entry.form === true;
      // On a grid, a container's columns follow its width (§7), the width as
      // the placement below will cut it to the slot's columns.
      const width =
        columns !== null && isObject(raw.layout)
          ? Math.min(
              Math.max(1, whole(raw.layout.w, entry.defaultSize.w)),
              columns,
            )
          : undefined;
      const follow = (stored: unknown) => {
        const own = width ?? whole(stored, entry.defaultSize.w);
        if (stored !== undefined && stored !== own) {
          notes.push(`Set ${id}'s columns to its width (${own})`);
        }
        return own;
      };
      if (
        entry.kind === "grid" ||
        // A flow container arranged on a grid says so by its columns.
        (entry.kind === "flow" && Number.isInteger(raw.columns))
      ) {
        node.columns = follow(raw.columns);
        node.children = slot(list(raw.children), type, node.columns, form);
      } else if (entry.kind === "flow") {
        node.children = slot(list(raw.children), type, null, form);
      } else if (entry.kind === "tabs") {
        node.tabs = list(raw.tabs)
          .filter(isObject)
          .map((tab) => {
            const tabColumns = follow(tab.columns);
            const { badge } = tab;
            const kept =
              typeof badge === "string" ||
              (typeof badge === "number" && Number.isFinite(badge)) ||
              isBinding(badge);
            if (badge !== undefined && !kept) {
              notes.push(
                `Removed a tab's badge from ${id}: not a text, a number or a binding`,
              );
            }
            return {
              label: String(tab.label ?? ""),
              ...(kept ? { badge: badge as TabPanel["badge"] } : {}),
              columns: tabColumns,
              children: slot(list(tab.children), type, tabColumns, form),
            };
          });
      }
      if (columns === null && raw.layout !== undefined) {
        notes.push(`Removed ${id}'s layout: a ${parent} keeps an order`);
      }
      nodes.push({ node, layout: raw.layout });
    }
    if (columns === null) return nodes.map(({ node }) => node);

    // On a grid, in order: placed, inside the columns, clear of the ones before.
    const placed: GridPlacement[] = [];
    const out = nodes.map(({ node, layout }): LayoutNode => {
      const { defaultSize } = entryFor(node.type)!;
      let cell: GridPlacement;
      if (!isObject(layout)) {
        cell = {
          ...firstFreeCell(placed, defaultSize, columns),
          w: Math.min(defaultSize.w, columns),
          h: defaultSize.h,
        };
        notes.push(`Placed ${node.id} at the first free cell`);
      } else {
        const w = Math.min(
          Math.max(1, whole(layout.w, defaultSize.w)),
          columns,
        );
        const x = Math.min(Math.max(0, whole(layout.x, 0)), columns - w);
        cell = {
          x,
          y: Math.max(0, whole(layout.y, 0)),
          w,
          h: Math.max(1, whole(layout.h, defaultSize.h)),
          ...(layout.auto === true ? { auto: true } : {}),
          ...(layout.fill === true ? { fill: true } : {}),
          ...(YIELD_TO.includes(layout.yieldTo as YieldTo)
            ? { yieldTo: layout.yieldTo as YieldTo }
            : {}),
        };
        if (x !== layout.x || w !== layout.w) {
          notes.push(`Moved ${node.id} inside the ${columns} columns`);
        }
        if (placed.some((other) => overlaps(other, cell))) {
          while (placed.some((other) => overlaps(other, cell))) cell.y += 1;
          notes.push(`Moved ${node.id} down: it overlapped another item`);
        }
      }
      placed.push(cell);
      return { ...node, layout: cell };
    });
    // A fill is the last one down in its columns (spec §4): several in a
    // grid are fine while their columns do not overlap.
    const items = out.flatMap((node) =>
      node.float ? [] : [{ id: node.id, ...node.layout! }],
    );
    return out.map((node) => {
      if (!node.layout?.fill || node.float) return node;
      if (isLastDown(items, node.id)) return node;
      notes.push(`Removed ${node.id}'s fill: a node sits under it`);
      const { fill: _fill, ...layout } = node.layout;
      return { ...node, layout };
    });
  };

  const doc = normalizeFields({
    format: "glowup-layout",
    version: 2,
    name: typeof parsed.name === "string" ? parsed.name : "Imported",
    grid,
    items: slot(parsed.items as unknown[], null, grid.columns, false),
  });
  const problems = checkDocument(doc);
  return problems.length > 0
    ? { ok: false, error: `Cannot open it: ${problems[0]}` }
    : { ok: true, doc, notes };
};
