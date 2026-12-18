import {
  entryFor,
  extent,
  overlaps,
  parseLayout,
  rowsFor,
  type GridPlacement,
  type LayoutDocument,
  type LayoutNode,
} from "@its/glowup-builder";
import { STARTERS } from "../editor/starters";

// What a container draws around its grid, in dp (theme.spacing.m is 16):
// Paper and Card pad it on every side, a Form not at all, and a TabbedPanel
// has a 48 dp bar over a panel padded the same 16.
const PADDING = 16;
const TAB_BAR = 48;
const chrome = (type: string) =>
  type === "Paper" || type === "Card"
    ? 2 * PADDING
    : type === "TabbedPanel"
      ? TAB_BAR + 2 * PADDING
      : 0;

const placed = (nodes: LayoutNode[]): GridPlacement[] =>
  nodes.flatMap((node) => (node.layout && !node.float ? [node.layout] : []));

/** The rows a container needs for its content: what the canvas grew it to on open. */
const neededRows = (node: LayoutNode, doc: LayoutDocument) => {
  const { rowHeight, gap } = doc.grid;
  const inner = Math.max(
    0,
    ...(node.tabs
      ? node.tabs.map((tab) => tab.children)
      : [node.children ?? []]
    )
      .map((children) => extent(placed(children)).rows)
      .map((rows) => (rows > 0 ? rows * rowHeight + (rows - 1) * gap : 0)),
  );
  return rowsFor(inner + chrome(node.type), rowHeight, gap);
};

/** Every node that holds a grid (a flow container's height is its content's, never written). */
const containers = (nodes: LayoutNode[]): LayoutNode[] =>
  nodes.flatMap((node) => [
    ...(node.layout &&
    ["grid", "tabs"].includes(entryFor(node.type)?.kind ?? "")
      ? [node]
      : []),
    ...containers(node.children ?? []),
    ...(node.tabs ?? []).flatMap((tab) => containers(tab.children)),
  ]);

const grids = (doc: LayoutDocument): LayoutNode[][] => {
  const inside = (nodes: LayoutNode[]): LayoutNode[][] => [
    nodes,
    ...nodes.flatMap((node) => [
      ...(entryFor(node.type)?.kind === "flow"
        ? []
        : inside(node.children ?? [])),
      ...(node.tabs ?? []).flatMap((tab) => inside(tab.children)),
    ]),
  ];
  return inside(doc.items);
};

describe("the starters open with every container tall enough for its content", () => {
  it.each(STARTERS.map(({ id, doc }) => [id, doc] as const))(
    "%s",
    (_id, doc) => {
      const held = containers(doc.items);
      expect(held.length).toBeGreaterThan(0);
      for (const node of held) {
        expect([node.id, node.layout!.h]).toEqual([
          node.id,
          expect.any(Number),
        ]);
        expect(node.layout!.h).toBeGreaterThanOrEqual(neededRows(node, doc));
      }
      // Growing a container moves what is below it: nothing overlaps.
      for (const nodes of grids(doc)) {
        const cells = placed(nodes);
        cells.forEach((a, i) =>
          cells.slice(i + 1).forEach((b) => expect(overlaps(a, b)).toBe(false)),
        );
      }
      // The importer takes it as it is.
      const result = parseLayout(JSON.stringify(doc));
      expect(result).toEqual({ ok: true, doc, notes: [] });
    },
  );
});
