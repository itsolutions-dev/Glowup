import {
  autoScrollStep,
  indicatorAt,
  insertionIndex,
  zoneAt,
} from "../components/internal/dragDrop";

describe("autoScrollStep", () => {
  const rect = { x: 0, y: 100, width: 300, height: 400 }; // edges at 100 and 500
  it.each([
    [{ x: 10, y: 300 }, 0], // middle
    [{ x: 10, y: 100 }, -16], // on the top edge
    [{ x: 10, y: 124 }, -8], // half way into the top band
    [{ x: 10, y: 40 }, -16], // above the area
    [{ x: 10, y: 476 }, 8], // half way into the bottom band
    [{ x: 10, y: 560 }, 16], // below the area
    [{ x: 400, y: 490 }, 0], // beside the area
  ])("at %o scrolls %d", (point, step) => {
    expect(autoScrollStep(point, rect)).toBe(step);
  });
});

// Three 40-high rows stacked with an 8 gap: 0..40, 48..88, 96..136.
const ROWS = [0, 48, 96].map((y) => ({ x: 10, y, width: 200, height: 40 }));

describe("zoneAt", () => {
  const outer = {
    id: "outer",
    depth: 0,
    rect: { x: 0, y: 0, width: 400, height: 400 },
  };
  const inner = {
    id: "inner",
    depth: 1,
    rect: { x: 100, y: 100, width: 100, height: 100 },
  };

  it("picks the deepest zone under the point", () => {
    expect(zoneAt([outer, inner], { x: 150, y: 150 })?.id).toBe("inner");
    expect(zoneAt([inner, outer], { x: 150, y: 150 })?.id).toBe("inner");
  });

  it("falls back to the outer zone around the inner one", () => {
    expect(zoneAt([outer, inner], { x: 50, y: 50 })?.id).toBe("outer");
  });

  it("is null outside every zone, right and bottom edges excluded", () => {
    expect(zoneAt([outer, inner], { x: 400, y: 10 })).toBeNull();
    expect(zoneAt([], { x: 0, y: 0 })).toBeNull();
  });
});

describe("insertionIndex", () => {
  it("counts the items whose middle the point has passed", () => {
    expect(insertionIndex(ROWS, { x: 0, y: 5 }, "vertical")).toBe(0);
    expect(insertionIndex(ROWS, { x: 0, y: 30 }, "vertical")).toBe(1);
    expect(insertionIndex(ROWS, { x: 0, y: 70 }, "vertical")).toBe(2);
    expect(insertionIndex(ROWS, { x: 0, y: 500 }, "vertical")).toBe(3);
  });

  it("reads the x axis for a row", () => {
    const cells = [0, 50].map((x) => ({ x, y: 0, width: 40, height: 40 }));
    expect(insertionIndex(cells, { x: 25, y: 0 }, "horizontal")).toBe(1);
    expect(insertionIndex(cells, { x: 75, y: 0 }, "horizontal")).toBe(2);
  });

  it("does not depend on the order the items were registered in", () => {
    const shuffled = [ROWS[2], ROWS[0], ROWS[1]];
    expect(insertionIndex(shuffled, { x: 0, y: 70 }, "vertical")).toBe(2);
  });
});

describe("indicatorAt", () => {
  const zone = { x: 0, y: 0, width: 220, height: 136 };

  it("sits in the middle of the gap between two items", () => {
    expect(indicatorAt(zone, ROWS, 1, "vertical")).toEqual({
      x: 10,
      y: 43,
      width: 200,
      height: 2,
    });
  });

  it("sits on the outer edge before the first and after the last", () => {
    expect(indicatorAt(zone, ROWS, 0, "vertical")?.y).toBe(-1);
    expect(indicatorAt(zone, ROWS, 3, "vertical")?.y).toBe(135);
  });

  it("is relative to the zone", () => {
    const moved = { ...zone, x: 100, y: 100 };
    const rows = ROWS.map((r) => ({ ...r, x: r.x + 100, y: r.y + 100 }));
    expect(indicatorAt(moved, rows, 1, "vertical")).toEqual(
      indicatorAt(zone, ROWS, 1, "vertical"),
    );
  });

  it("is a vertical line in a row", () => {
    const cells = [0, 50].map((x) => ({ x, y: 0, width: 40, height: 40 }));
    expect(indicatorAt(zone, cells, 1, "horizontal")).toEqual({
      x: 44,
      y: 0,
      width: 2,
      height: 40,
    });
  });

  it("draws nothing in an empty zone", () => {
    expect(indicatorAt(zone, [], 0, "vertical")).toBeNull();
  });
});

describe("wrapping rows", () => {
  // Five 100x40 items in a 250-wide area, two to a row with a 20 gap and a 10
  // gap between rows: 0,1 on y 0..40, 2,3 on 50..90, 4 on 100..140.
  const FLOW = [
    [0, 0],
    [120, 0],
    [0, 50],
    [120, 50],
    [0, 100],
  ].map(([x, y]) => ({ x, y, width: 100, height: 40 }));

  it.each([
    [{ x: 160, y: 60 }, 3], // second row, past the first item's middle only
    [{ x: 10, y: 100 }, 4], // last row, before its only item's middle
    [{ x: 10, y: 10 }, 0],
    [{ x: 240, y: 10 }, 2], // past the end of the first row
    [{ x: 160, y: -30 }, 1], // above the first row
    [{ x: 240, y: 400 }, 5], // below the last row
    [{ x: 10, y: 48 }, 2], // in the gap, nearer the second row
    [{ x: 10, y: 45 }, 0], // in the gap, as near to both: the earlier row
  ])("at %o lands at %d", (point, index) => {
    expect(insertionIndex(FLOW, point, "wrap")).toBe(index);
  });

  it("does not depend on the order the items were registered in", () => {
    const shuffled = [FLOW[4], FLOW[1], FLOW[3], FLOW[0], FLOW[2]];
    expect(insertionIndex(shuffled, { x: 160, y: 60 }, "wrap")).toBe(3);
  });

  it("puts items of different heights on one row", () => {
    const mixed = [
      { x: 0, y: 0, width: 100, height: 60 },
      { x: 120, y: 10, width: 100, height: 40 },
      { x: 0, y: 70, width: 100, height: 40 },
    ];
    expect(insertionIndex(mixed, { x: 10, y: 80 }, "wrap")).toBe(2);
    expect(insertionIndex(mixed, { x: 200, y: 30 }, "wrap")).toBe(2);
  });

  it("draws the line in a gap, at a row break and at the end", () => {
    const zone = { x: 0, y: 0, width: 250, height: 140 };
    expect(indicatorAt(zone, FLOW, 1, "wrap")).toEqual({
      x: 109,
      y: 0,
      width: 2,
      height: 40,
    });
    expect(indicatorAt(zone, FLOW, 2, "wrap")).toEqual({
      x: -1,
      y: 50,
      width: 2,
      height: 40,
    });
    expect(indicatorAt(zone, FLOW, 5, "wrap")).toEqual({
      x: 99,
      y: 100,
      width: 2,
      height: 40,
    });
  });
});

describe("wrapping rows with the dragged item's own place", () => {
  const FLOW = [
    [0, 0],
    [120, 0],
    [0, 50],
    [120, 50],
    [0, 100],
  ].map(([x, y]) => ({ x, y, width: 100, height: 40 }));
  const zone = { x: 0, y: 0, width: 250, height: 140 };
  const without = (i: number) => FLOW.filter((_, n) => n !== i);

  it("keeps the index of an item alone on the last row, dropped in place", () => {
    const rest = without(4);
    for (const point of [
      { x: 10, y: 120 },
      { x: 50, y: 120 },
      { x: 90, y: 105 },
    ]) {
      expect(insertionIndex(rest, point, "wrap", FLOW[4])).toBe(4);
    }
    expect(indicatorAt(zone, rest, 4, "wrap", FLOW[4])).toEqual({
      x: -1,
      y: 100,
      width: 2,
      height: 40,
    });
  });

  it("keeps the index of an item alone on a middle row, dropped in place", () => {
    // Full-width items: 0 on y 0..40, 1 on 50..90, 2 on 100..140.
    const rows = [0, 50, 100].map((y) => ({ x: 0, y, width: 250, height: 40 }));
    const rest = [rows[0], rows[2]];
    for (const x of [10, 125, 240]) {
      expect(insertionIndex(rest, { x, y: 70 }, "wrap", rows[1])).toBe(1);
    }
    expect(indicatorAt(zone, rest, 1, "wrap", rows[1])).toEqual({
      x: -1,
      y: 50,
      width: 2,
      height: 40,
    });
  });

  it("is as it was when the item shares its row, or without it", () => {
    expect(insertionIndex(without(3), { x: 170, y: 70 }, "wrap", FLOW[3])).toBe(
      3,
    );
    expect(insertionIndex(without(4), { x: 50, y: 120 }, "wrap")).toBe(2);
  });
});
