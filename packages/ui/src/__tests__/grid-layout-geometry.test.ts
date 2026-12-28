import {
  clampGridItem,
  fitRowHeight,
  gridLayoutHeight,
  gridReadingOrder,
  itemPlacement,
  settleGridItems,
  settleGridPixels,
  stretchGridFills,
  type GridLayoutItem,
} from "../components/internal/gridLayout";

const item = (id: string, x: number, y: number, w: number, h: number) => ({
  id,
  x,
  y,
  w,
  h,
});

describe("itemPlacement", () => {
  it("places an item from its cells, without a width", () => {
    expect(itemPlacement(item("a", 3, 2, 6, 3), 12, 48, 16)).toEqual({
      left: "25%",
      marginLeft: 4,
      right: "25%",
      marginRight: 4,
      top: 128,
      height: 176,
    });
  });

  it("spans the whole width", () => {
    expect(itemPlacement(item("a", 0, 0, 12, 1), 12, 48, 16)).toMatchObject({
      left: "0%",
      marginLeft: 0,
      right: "0%",
      marginRight: 0,
      height: 48,
    });
  });
});

describe("clampGridItem", () => {
  it("clamps an item into the grid", () => {
    expect(clampGridItem(item("a", 10, -1, 6, 0), 12)).toEqual(
      item("a", 6, 0, 6, 1),
    );
    expect(clampGridItem(item("a", -2, 1.4, 0, 2.6), 12)).toEqual(
      item("a", 0, 1, 1, 3),
    );
    expect(clampGridItem(item("a", 0, 0, 20, 1), 12)).toEqual(
      item("a", 0, 0, 12, 1),
    );
  });
});

describe("gridLayoutHeight", () => {
  it("is the bottom of the lowest item", () => {
    expect(gridLayoutHeight([], 48, 16)).toBe(0);
    expect(
      gridLayoutHeight([item("a", 0, 0, 1, 1), item("b", 0, 2, 1, 3)], 48, 16),
    ).toBe(304);
  });
});

describe("gridReadingOrder", () => {
  it("reads rows top to bottom, then left to right", () => {
    const order = gridReadingOrder([
      item("b", 6, 0, 1, 1),
      item("c", 0, 2, 1, 1),
      item("a", 0, 0, 1, 1),
    ]);
    expect(order.map((i) => i.id)).toEqual(["a", "b", "c"]);
  });
});

describe("settleGridItems", () => {
  const A = { ...item("a", 0, 0, 12, 2), auto: true };
  const B = item("b", 0, 2, 12, 3);
  const at = (layout: ReturnType<typeof settleGridItems>, id: string) =>
    layout.find((i) => i.id === id);

  it("pushes what is below down by the rows an auto item grew", () => {
    const out = settleGridItems([A, B], { a: 4 });
    expect(at(out, "a")?.h).toBe(4);
    expect(at(out, "b")?.y).toBe(4);
  });

  it("lets it back up, to its saved row and no further", () => {
    expect(at(settleGridItems([A, B], { a: 1 }), "b")?.y).toBe(2);
    expect(at(settleGridItems([A, B], {}), "b")?.y).toBe(2);
  });

  it("does not move items side by side", () => {
    const left = { ...item("l", 0, 0, 6, 2), auto: true };
    const right = item("r", 6, 0, 6, 2);
    expect(at(settleGridItems([left, right], { l: 5 }), "r")?.y).toBe(0);
  });
});

describe("settleGridPixels", () => {
  const A = { ...item("a", 0, 0, 12, 1), auto: true };
  const B = item("b", 0, 1, 12, 2);
  const top = (out: ReturnType<typeof settleGridPixels>, id: string) =>
    out.find((i) => i.id === id);

  it("moves what is under an auto item by the dp it grew, not by a row", () => {
    const out = settleGridPixels([A, B], { a: 70 }, 48, 16);
    expect(top(out, "a")).toEqual({ id: "a", top: 0, height: 70 });
    expect(top(out, "b")).toEqual({ id: "b", top: 86, height: 112 });
  });

  it("gives the space back when the content is shorter than the saved rows", () => {
    expect(top(settleGridPixels([A, B], { a: 30 }, 48, 16), "b")?.top).toBe(46);
  });

  it("closes the hole under a hidden item", () => {
    const out = settleGridPixels([A, B], { a: 0 }, 48, 16);
    expect(top(out, "a")?.height).toBe(0);
    expect(top(out, "b")?.top).toBe(0);
  });

  it("does not move items in other columns", () => {
    const left = { ...item("l", 0, 0, 6, 1), auto: true };
    const out = settleGridPixels(
      [left, item("c", 6, 1, 6, 1), item("d", 0, 1, 6, 1)],
      { l: 70 },
      48,
      16,
    );
    expect(top(out, "c")?.top).toBe(64);
    expect(top(out, "d")?.top).toBe(86);
  });
});

describe("fitRowHeight", () => {
  it("divides the height among the rows, rounded down", () => {
    expect(fitRowHeight(900, 15, 40, 12)).toBe(48);
  });

  it("never goes under the given row height", () => {
    expect(fitRowHeight(500, 15, 40, 12)).toBe(40);
    expect(fitRowHeight(0, 15, 40, 12)).toBe(40);
  });
});

describe("stretchGridFills", () => {
  const stretch = (items: GridLayoutItem[]) =>
    stretchGridFills(items, settleGridPixels(items, {}, 48, 16), 800, 16).map(
      ({ id, top, height }) => [id, top + height],
    );

  it("takes two fills in columns that do not touch to the bottom", () => {
    expect(
      stretch([
        { ...item("a", 0, 2, 7, 1), fill: true },
        { ...item("b", 7, 0, 3, 1), fill: true },
      ]),
    ).toEqual([
      ["a", 800],
      ["b", 800],
    ]);
  });

  it("leaves only the lower of two fills that share a column", () => {
    expect(
      stretch([
        { ...item("a", 0, 0, 6, 1), fill: true },
        { ...item("b", 3, 2, 6, 1), fill: true },
      ]),
    ).toEqual([
      ["a", 48],
      ["b", 800],
    ]);
  });

  it("keeps a fill at its rows when the grid is taller than the room", () => {
    expect(
      stretchGridFills(
        [{ ...item("a", 0, 0, 6, 2), fill: true }],
        [{ id: "a", top: 0, height: 112 }],
        50,
        16,
      ),
    ).toEqual([{ id: "a", top: 0, height: 112 }]);
  });
});
