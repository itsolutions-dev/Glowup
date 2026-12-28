import v1Fixture from "./__fixtures__/detail-v1.json";
import { migrateDocument, parseLayout } from "../core/importJson";
import type { LayoutDocument, LayoutNode } from "../core/document";

const ids = (items: LayoutNode[]): string[] =>
  items.flatMap((node) => [
    node.id,
    ...ids(node.children ?? []),
    ...ids((node.tabs ?? []).flatMap((tab) => tab.children)),
  ]);

describe("migrateDocument", () => {
  it("brings a version 1 document to version 2, keeping its nodes", () => {
    expect(v1Fixture.version).toBe(1);
    const result = migrateDocument(v1Fixture);
    if ("error" in result) throw new Error(result.error);
    expect(result.document).toMatchObject({
      format: "glowup-layout",
      version: 2,
    });
    expect(result.dropped).toEqual([]);
    expect(ids(result.document.items)).toEqual(
      ids(v1Fixture.items as LayoutNode[]),
    );
  });

  it("refuses what is not a layout", () => {
    expect(migrateDocument({})).toEqual({ error: "Not a Glowup layout" });
  });
});

/** A list page using every addition of version 2. */
const listPage: LayoutDocument = {
  format: "glowup-layout",
  version: 2,
  name: "Lead",
  grid: { columns: 12, rowHeight: 48, gap: 16 },
  items: [
    {
      id: "n1",
      type: "Paper",
      props: {},
      columns: 12,
      layout: { x: 0, y: 0, w: 12, h: 1, auto: true },
      children: [
        {
          id: "n2",
          type: "Typography",
          props: { variant: "titleLarge", color: { role: "primary" } },
          text: { $bind: { kind: "context", path: "title" } },
          layout: { x: 0, y: 0, w: 8, h: 1 },
        },
        {
          id: "n3",
          type: "Stat",
          props: { label: "Totale", value: { $bind: { kind: "count" } } },
          layout: { x: 8, y: 0, w: 4, h: 1 },
        },
      ],
    },
    {
      id: "n4",
      type: "Chip",
      props: {
        label: { $bind: { kind: "record", path: "stato" } },
        color: { role: "success", variant: "container" },
      },
      rules: [
        { when: { path: "stato", eq: "chiuso" }, color: { role: "error" } },
        { when: { path: "archiviato", eq: true }, hidden: true },
      ],
      layout: { x: 0, y: 1, w: 2, h: 1 },
    },
    {
      id: "n5",
      type: "ChipGroup",
      props: { options: { $bind: { kind: "record", path: "tag" } } },
      layout: { x: 2, y: 1, w: 4, h: 1 },
    },
    {
      id: "n6",
      type: "Library",
      props: { ref: "kpi" },
      layout: { x: 6, y: 1, w: 4, h: 1 },
    },
    {
      id: "n7",
      type: "Button",
      props: {
        variant: "filled",
        onClick: { $action: { use: "entity.new", params: { entity: "lead" } } },
      },
      text: "Nuovo",
      layout: { x: 10, y: 1, w: 2, h: 1 },
      float: { corner: "bottomRight" },
    },
    {
      id: "n8",
      type: "Chart",
      props: { type: "bar", data: { $bind: { kind: "aggregate" } } },
      layout: { x: 0, y: 2, w: 6, h: 5 },
    },
    {
      id: "n9",
      type: "DataGrid",
      props: {
        columns: { $bind: { kind: "columns" } },
        data: { $bind: { kind: "list" } },
      },
      layout: { x: 0, y: 7, w: 12, h: 6, fill: true },
    },
  ],
};

describe("parseLayout, version 2", () => {
  it("keeps bound texts and props, actions, colours, rules, auto, fill and float", () => {
    const result = parseLayout(JSON.stringify(listPage));
    if (!result.ok) throw new Error(result.error);
    expect(result.notes).toEqual([]);
    expect(result.doc).toEqual(listPage);
  });
});

describe("parseLayout, fitRows and fills", () => {
  const withGrid = (grid: Record<string, unknown>): string =>
    JSON.stringify({ ...listPage, grid: { ...listPage.grid, ...grid } });

  it("keeps a grid's fitRows, and drops one that is not a whole number 1 to 48", () => {
    const kept = parseLayout(withGrid({ fitRows: 15 }));
    if (!kept.ok) throw new Error(kept.error);
    expect(kept.doc.grid.fitRows).toBe(15);
    expect(kept.notes).toEqual([]);
    for (const fitRows of [0, 49, 2.5, "15"]) {
      const dropped = parseLayout(withGrid({ fitRows }));
      if (!dropped.ok) throw new Error(dropped.error);
      expect(dropped.doc.grid).not.toHaveProperty("fitRows");
      expect(dropped.notes).toEqual([
        "Removed the grid's fitRows: not a whole number 1 to 48",
      ]);
    }
  });

  it("keeps a node's yieldTo, and drops one that is not above or left", () => {
    const item = (yieldTo: string) => ({
      id: "n1",
      type: "DataGrid",
      props: {},
      layout: { x: 0, y: 0, w: 6, h: 4, yieldTo },
    });
    const kept = parseLayout(
      JSON.stringify({ ...listPage, items: [item("left")] }),
    );
    if (!kept.ok) throw new Error(kept.error);
    expect(kept.doc.items[0].layout?.yieldTo).toBe("left");
    const dropped = parseLayout(
      JSON.stringify({ ...listPage, items: [item("right")] }),
    );
    if (!dropped.ok) throw new Error(dropped.error);
    expect(dropped.doc.items[0].layout).not.toHaveProperty("yieldTo");
  });

  it("keeps several fills whose columns are apart, and drops the one with a node under it", () => {
    const text = JSON.stringify({
      ...listPage,
      items: [
        {
          id: "n1",
          type: "DataGrid",
          props: {},
          layout: { x: 0, y: 0, w: 6, h: 4, fill: true },
        },
        {
          id: "n2",
          type: "DataGrid",
          props: {},
          layout: { x: 6, y: 0, w: 6, h: 4, fill: true },
        },
        {
          id: "n3",
          type: "DataGrid",
          props: {},
          layout: { x: 6, y: 4, w: 6, h: 2 },
        },
      ],
    });
    const result = parseLayout(text);
    if (!result.ok) throw new Error(result.error);
    expect(result.doc.items.map((node) => !!node.layout?.fill)).toEqual([
      true,
      false,
      false,
    ]);
    expect(result.notes).toEqual(["Removed n2's fill: a node sits under it"]);
  });
});
