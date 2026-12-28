import { PivotEngine } from "../index";
import { buildGridModel } from "./model";

const META = {
  site: { type: "string", caption: "Site" },
  cat: { type: "string", caption: "Category" },
  flag: { type: "string", caption: "Flag" },
  n: { type: "number", caption: "Count" },
  v: { type: "number", caption: "Value" },
};
const ROWS = [
  { site: "A", cat: "x", flag: "t", n: 5, v: 1 },
  { site: "A", cat: "y", flag: "f", n: 7, v: 2 },
  { site: "B", cat: "x", flag: "t", n: 11, v: 3 },
];
const N_SUM = { uniqueName: "n", aggregation: "sum" };
const V_SUM = { uniqueName: "v", aggregation: "sum" };

const engineFor = (slice: object, format?: object, data: object[] = ROWS) => {
  const engine = new PivotEngine();
  engine.setLocale("en-US");
  engine.setData([META, ...data]);
  engine.setSlice({
    filters: [],
    expands: { expandAll: true },
    ...slice,
  } as never);
  if (format) engine.setFormat(format);
  return engine;
};

const modelOf = (engine: PivotEngine, locale = engine.getLocale()) =>
  buildGridModel({
    matrix: engine.processMatrix(),
    slice: engine.getSlice(),
    format: engine.getFormat(),
    metadata: engine.getMetadata(),
    locale,
  });

const NESTED = {
  rows: [{ uniqueName: "site" }, { uniqueName: "cat" }],
  columns: [{ uniqueName: "flag" }],
  measures: [N_SUM],
};

describe("buildGridModel", () => {
  test("rows nest, with the grand total first", () => {
    const model = modelOf(engineFor(NESTED));
    // One measure, not on the columns: the grand-total row is "Grand Total" ("Totale complessivo") all the same.
    expect(model.rows.map((r) => r.label)).toEqual([
      "Grand Total",
      "A",
      "x",
      "y",
      "B",
      "x",
    ]);
    expect(model.rows.map((r) => r.depth)).toEqual([-1, 0, 1, 1, 0, 1]);
    expect(model.rows.map((r) => r.indent)).toEqual([0, 0, 16, 16, 0, 16]);
    expect(model.rows.map((r) => r.isGrandTotal)).toEqual([
      true,
      false,
      false,
      false,
      false,
      false,
    ]);
    expect(model.columns.map((c) => c.label)).toEqual(["Total", "f", "t"]);
  });

  test("cells carry the formatted text of their intersection", () => {
    const model = modelOf(engineFor(NESTED));
    expect(model.rows[1].cells.map((c) => c.text)).toEqual(["12", "7", "5"]);
    expect(model.rows[0].cells.map((c) => c.text)).toEqual(["23", "7", "16"]);
  });

  test("only a node with children can toggle, and the nodeKey is the toggle key", () => {
    const model = modelOf(engineFor(NESTED));
    expect(model.rows.map((r) => r.canToggle)).toEqual([
      false,
      true,
      false,
      false,
      true,
      false,
    ]);
    expect(model.rows[1].nodeKey).toBe("__root__|site:A");
  });

  test("measures on columns put the measure in every column caption", () => {
    const model = modelOf(
      engineFor({
        rows: [{ uniqueName: "site" }],
        columns: [{ uniqueName: "flag" }, { uniqueName: "Measures" }],
        measures: [N_SUM, V_SUM],
      }),
    );
    expect(model.columns.map((c) => c.label)).toEqual([
      "Sum Total of Count",
      "Sum Total of Value",
      "f — Sum Total of Count",
      "f — Sum Total of Value",
      "t — Sum Total of Count",
      "t — Sum Total of Value",
    ]);
    // Measures on the columns: the grand-total row is "Grand Total" ("Totale complessivo").
    expect(model.rows[0].label).toBe("Grand Total");
  });

  test('one measure placed on the rows: the grand-total row is "Grand Total"', () => {
    const model = modelOf(
      engineFor({
        rows: [{ uniqueName: "site" }, { uniqueName: "Measures" }],
        columns: [{ uniqueName: "flag" }],
        measures: [N_SUM],
      }),
    );
    const total = model.rows.find((r) => r.isGrandTotal)!;
    expect(total.label).toBe("Grand Total");
  });

  test("measures on rows repeat a node per measure but only the first owns the arrow", () => {
    const model = modelOf(
      engineFor({
        rows: [{ uniqueName: "site" }, { uniqueName: "Measures" }],
        columns: [{ uniqueName: "flag" }],
        measures: [N_SUM, V_SUM],
      }),
    );
    const a = model.rows.filter((r) => r.nodeKey === "__root__|site:A");
    expect(a).toHaveLength(2);
    expect(new Set(a.map((r) => r.key)).size).toBe(2);
    const keys = model.rows.map((r) => r.key);
    expect(new Set(keys).size).toBe(keys.length);
    expect(a.map((r) => r.canToggle)).toEqual([false, false]);
  });

  test("a collapsed column group can be expanded", () => {
    const model = modelOf(
      engineFor({
        rows: [{ uniqueName: "site" }],
        columns: [{ uniqueName: "flag" }, { uniqueName: "cat" }],
        measures: [N_SUM],
        expands: {
          expandAll: false,
          expandedMembers: ["__root__", "__root__|flag:t"],
        },
      }),
    );
    const f = model.columns.find((c) => c.nodeKey === "__root__|flag:f");
    const t = model.columns.find((c) => c.nodeKey === "__root__|flag:t");
    expect(f).toMatchObject({ canToggle: true, isExpanded: false });
    expect(t).toMatchObject({ canToggle: true, isExpanded: true });
  });

  test("a hidden measure leaves no column", () => {
    const model = modelOf(
      engineFor({
        rows: [{ uniqueName: "site" }],
        columns: [{ uniqueName: "Measures" }],
        measures: [N_SUM, { ...V_SUM, hidden: true }],
      }),
    );
    expect(model.columns.length).toBeGreaterThan(0);
    expect(model.columns.some((c) => c.label.includes("Value"))).toBe(false);
  });

  test("totals after: header clone, children, subtotal, grand total last", () => {
    const model = modelOf(
      engineFor(
        {
          rows: [{ uniqueName: "site" }, { uniqueName: "cat" }],
          columns: [{ uniqueName: "Measures" }],
          measures: [N_SUM, V_SUM],
        },
        { layout: { totalsRowsPosition: "after" } },
      ),
    );
    const last = model.rows[model.rows.length - 1];
    expect(last.isGrandTotal).toBe(true);
    const subtotal = model.rows.find((r) => r.label === "A Total");
    expect(subtotal).toMatchObject({ isSubtotal: true, canToggle: false });
    const header = model.rows[0];
    expect(header.label).toBe("A");
    expect(header.cells.every((c) => c.text === "")).toBe(true);
  });

  test("the numbers follow the locale it is given", () => {
    const engine = engineFor(NESTED, {
      valuesByMeasure: { "n:sum": { numberOfDecimals: 1 } },
    });
    expect(modelOf(engine, "it-IT").rows[2].cells[2].text).toBe("5,0");
    expect(modelOf(engine, "en-US").rows[2].cells[2].text).toBe("5.0");
  });

  test("a ratio measure is a percentage unless the format says otherwise", () => {
    const model = modelOf(
      engineFor({
        rows: [{ uniqueName: "site" }],
        columns: [{ uniqueName: "flag" }],
        measures: [{ uniqueName: "n", aggregation: "ratioTotal" }],
      }),
    );
    expect(model.rows[0].cells[0].text).toContain("%");
    // The export writes it with a percent format, so Excel shows what the grid shows.
    expect(model.rows[0].cells[0].percent).toBe(true);
  });

  test("a missing cell and a null value are empty text", () => {
    const engine = engineFor(NESTED);
    const matrix = engine.processMatrix();
    matrix.cells.clear();
    const model = buildGridModel({
      matrix,
      slice: engine.getSlice(),
      format: engine.getFormat(),
      locale: "en-US",
    });
    const texts = model.rows.flatMap((r) => r.cells.map((c) => c.text));
    expect(texts.length).toBeGreaterThan(0);
    expect(texts.every((t) => t === "")).toBe(true);
    expect(model.rows[0].cells[0].value).toBeNull();
  });

  test("a cell with a formula error keeps the message and shows no number", () => {
    const engine = engineFor(NESTED);
    const matrix = engine.processMatrix();
    matrix.cells.set("__root__|site:A::__root__|flag:t", {
      value: null,
      formattedValue: "",
      rowKey: "__root__|site:A",
      colKey: "__root__|flag:t",
      measureKey: "n:sum",
      error: "boom",
    });
    const model = buildGridModel({
      matrix,
      slice: engine.getSlice(),
      format: engine.getFormat(),
      locale: "en-US",
    });
    const row = model.rows.find((r) => r.nodeKey === "__root__|site:A");
    expect(row!.cells[2]).toMatchObject({ error: "boom", text: "" });
  });

  test("no rows at all is an empty model, not an error", () => {
    const engine = engineFor(NESTED, undefined, []);
    expect(() => modelOf(engine)).not.toThrow();
    expect(modelOf(engine).rows.length).toBeLessThanOrEqual(1);
  });

  test("empty means no data rows, not just a lone total row", () => {
    const noData = modelOf(engineFor(NESTED, undefined, []));
    expect(noData.empty).toBe(true);
    // A report with no row dimension is one grand-total row, and it has data.
    const flat = modelOf(
      engineFor({
        rows: [],
        columns: [{ uniqueName: "flag" }],
        measures: [N_SUM],
      }),
    );
    expect(flat.rows).toHaveLength(1);
    expect(flat.rows[0].cells.map((c) => c.text)).toEqual(["23", "7", "16"]);
    expect(flat.empty).toBe(false);
    expect(modelOf(engineFor(NESTED)).empty).toBe(false);
  });
});

describe("buildGridModel, as the report look asks", () => {
  const TWO_LEVELS = {
    rows: [{ uniqueName: "site" }],
    columns: [{ uniqueName: "flag" }, { uniqueName: "cat" }],
    measures: [N_SUM],
  };
  const withOptions = (engine: PivotEngine, extra: object) =>
    buildGridModel({
      matrix: engine.processMatrix(),
      slice: engine.getSlice(),
      format: engine.getFormat(),
      metadata: engine.getMetadata(),
      locale: "en-US",
      ...extra,
    });

  test("without bands the model is the one it was: no bands, no corner, no measure on a column", () => {
    const model = modelOf(engineFor(TWO_LEVELS));
    expect(model.bands).toBeUndefined();
    expect(model.corner).toBeUndefined();
    expect(model.columns.every((c) => c.measure === undefined)).toBe(true);
    expect(model.rows[0].isGrandTotal).toBe(true);
  });

  test("bands are one row of cells for each field of the columns, each over the columns it covers", () => {
    const model = withOptions(engineFor(TWO_LEVELS), { bands: true });
    expect(model.corner).toBe("Site");
    expect(model.bands).toHaveLength(2);
    const [outer, inner] = model.bands!;
    expect(outer.map((c) => c.label)).toEqual(["Grand Total", "f", "t"]);
    // the spans add up to the columns, whatever the grouping
    expect(outer.reduce((n, c) => n + c.span, 0)).toBe(model.columns.length);
    expect(inner.reduce((n, c) => n + c.span, 0)).toBe(model.columns.length);
    // the grand total has its caption on the first band and nothing under it
    expect(outer[0].kind).toBe("total");
    expect(inner[0].kind).toBe("blank");
    // a group opens and closes on its own cell
    expect(outer[1]).toMatchObject({ kind: "member", canToggle: true });
  });

  test("a group total says so under its own band, and its columns are marked", () => {
    const model = withOptions(engineFor(TWO_LEVELS), { bands: true });
    const totals = model.bands![1].filter((c) => c.kind === "total");
    expect(totals.length).toBeGreaterThan(0);
    expect(model.columns.some((c) => c.isGroupTotal)).toBe(true);
  });

  test("a column carries its measure when the measures are on the columns", () => {
    const model = withOptions(
      engineFor({
        rows: [{ uniqueName: "site" }],
        columns: [{ uniqueName: "flag" }, { uniqueName: "Measures" }],
        measures: [N_SUM, V_SUM],
      }),
      { bands: true },
    );
    expect(model.bands).toHaveLength(1);
    const measures = model.columns.map((c) => c.measure);
    expect(measures).toEqual(expect.arrayContaining(["n", "v"]));
    expect(model.columns[0].measureCaption).toBeTruthy();
  });

  test("grandTotal bottom puts the grand-total row last, top (the default) leaves it first", () => {
    const top = withOptions(engineFor(NESTED), {});
    expect(top.rows[0].isGrandTotal).toBe(true);
    const bottom = withOptions(engineFor(NESTED), { grandTotal: "bottom" });
    expect(bottom.rows.map((r) => r.label)).toEqual([
      "A",
      "x",
      "y",
      "B",
      "x",
      "Grand Total",
    ]);
  });
});

describe("fieldSort mode source", () => {
  const unsorted = [
    { site: "B", cat: "x", flag: "t", n: 1, v: 1 },
    { site: "A", cat: "x", flag: "t", n: 1, v: 1 },
    { site: "C", cat: "x", flag: "t", n: 1, v: 1 },
  ];
  const labels = (fieldSort?: object) =>
    modelOf(
      engineFor(
        {
          rows: [{ uniqueName: "site", ...(fieldSort ? { fieldSort } : null) }],
          columns: [],
          measures: [N_SUM],
        },
        undefined,
        unsorted,
      ),
    ).rows.map((r) => r.label);

  test("keeps the members in the order the data gives them; the default sorts them", () => {
    expect(labels({ mode: "source" })).toEqual(["Grand Total", "B", "A", "C"]);
    expect(labels()).toEqual(["Grand Total", "A", "B", "C"]);
  });
});
