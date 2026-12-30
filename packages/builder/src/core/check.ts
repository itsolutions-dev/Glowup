// What a sound layout document looks like, as a list of what is wrong with
// one. Every editing operation must keep this list empty; the tests run it
// after each, and the JSON import (plan 3) reports it.

import type { LayoutDocument, LayoutNode, NodeId } from "./document";
import { YIELD_TO } from "./document";
import { isFitRows, isLastDown, overlaps } from "./engine";
import { arrangementOf, isSpacing } from "./layout";
import { acceptsChild, entryFor } from "./registry";

const IDENTIFIER = /^[A-Za-z_$][A-Za-z0-9_$]*$/;

interface SlotInfo {
  /** A grid slot's columns; null for a flow container. */
  columns: number | null;
  /** The container's type and id; absent on the page. */
  parent?: { type: string; id: NodeId };
}

/** Every broken invariant as one message; empty when the document is sound. */
export const checkDocument = (doc: LayoutDocument): string[] => {
  const problems: string[] = [];
  const seen = new Set<NodeId>();
  const fieldNames = new Map<NodeId, Set<string>>();

  const visit = (nodes: LayoutNode[], slot: SlotInfo, form: NodeId | null) => {
    if (slot.columns !== null) {
      nodes.forEach((a, i) => {
        for (const b of nodes.slice(i + 1)) {
          if (a.layout && b.layout && overlaps(a.layout, b.layout)) {
            problems.push(`${a.id} and ${b.id} overlap`);
          }
        }
      });
      // A fill is the last one down in its columns (spec §4); several are
      // fine while their columns do not overlap, which isLastDown holds.
      const items = nodes.flatMap((n) =>
        n.layout && !n.float ? [{ id: n.id, ...n.layout }] : [],
      );
      for (const item of items) {
        if (item.fill && !isLastDown(items, item.id)) {
          problems.push(`${item.id}: fills, with a node under it`);
        }
      }
    }

    for (const node of nodes) {
      if (seen.has(node.id)) problems.push(`${node.id}: duplicate id`);
      seen.add(node.id);

      const entry = entryFor(node.type);
      if (!entry) problems.push(`${node.id}: unknown type ${node.type}`);
      if (slot.parent && !acceptsChild(slot.parent.type, node.type)) {
        problems.push(`${slot.parent.id}: does not take ${node.type}`);
      }

      const { layout } = node;
      if (layout?.yieldTo !== undefined && !YIELD_TO.includes(layout.yieldTo)) {
        problems.push(
          `${node.id}: yieldTo ${layout.yieldTo} is not above or left`,
        );
      }
      if (slot.columns !== null) {
        if (!layout) {
          problems.push(`${node.id}: needs a layout on a grid`);
        } else if (
          ![layout.x, layout.y, layout.w, layout.h].every(Number.isInteger)
        ) {
          problems.push(`${node.id}: not on whole cells`);
        } else if (
          layout.x < 0 ||
          layout.y < 0 ||
          layout.w < 1 ||
          layout.h < 1 ||
          layout.x + layout.w > slot.columns
        ) {
          problems.push(`${node.id}: outside the ${slot.columns} columns`);
        }
      } else if (layout) {
        problems.push(`${node.id}: has a layout in a flow container`);
      }

      if (entry?.floating) {
        if (!node.float) {
          problems.push(`${node.id}: a ${node.type} floats, it has no cell`);
        }
        if (slot.columns === null) {
          problems.push(`${node.id}: a ${node.type} floats over a grid`);
        }
      }

      if (node.text !== undefined && entry && entry.kind !== "text") {
        problems.push(`${node.id}: text on a ${entry.kind}`);
      }
      const arrangement = arrangementOf(node);
      for (const key of ["gap", "padding"] as const) {
        if (node[key] !== undefined && !isSpacing(node[key])) {
          problems.push(`${node.id}: ${key} ${node[key]} is off the scale`);
        }
      }
      if (arrangement === "grid" && layout && node.columns !== layout.w) {
        problems.push(`${node.id}: columns ${node.columns}, width ${layout.w}`);
      }
      if (entry?.kind === "tabs") {
        if (!node.tabs?.length) {
          problems.push(`${node.id}: a TabbedPanel needs a tab`);
        }
        for (const panel of node.tabs ?? []) {
          if (layout && panel.columns !== layout.w) {
            problems.push(
              `${node.id}: columns ${panel.columns}, width ${layout.w}`,
            );
          }
        }
      }
      if (entry?.form && form) {
        problems.push(`${node.id}: a Form inside a Form`);
      }

      if (node.field) {
        const { name } = node.field;
        if (!form) {
          problems.push(`${node.id}: field outside a Form`);
        } else {
          if (!IDENTIFIER.test(name)) {
            problems.push(
              `${node.id}: field name ${name} is not an identifier`,
            );
          }
          const names = fieldNames.get(form) ?? new Set<string>();
          if (names.has(name)) {
            problems.push(`${form}: field name ${name} used twice`);
          }
          names.add(name);
          fieldNames.set(form, names);
        }
      }

      const inner = entry?.form ? node.id : form;
      const parent = { type: node.type, id: node.id };
      if (node.children) {
        visit(
          node.children,
          {
            columns: arrangement === "grid" ? (node.columns ?? 0) : null,
            parent,
          },
          inner,
        );
      }
      for (const panel of node.tabs ?? []) {
        visit(panel.children, { columns: panel.columns, parent }, inner);
      }
    }
  };

  if (doc.grid.fitRows !== undefined && !isFitRows(doc.grid.fitRows)) {
    problems.push(
      `grid: fitRows ${doc.grid.fitRows} is not a whole number 1 to 48`,
    );
  }
  if (doc.grid.padding !== undefined && !isSpacing(doc.grid.padding)) {
    problems.push(`grid: padding ${doc.grid.padding} is off the scale`);
  }
  visit(doc.items, { columns: doc.grid.columns }, null);
  return problems;
};
