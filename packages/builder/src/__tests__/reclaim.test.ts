import type { GridLayoutItem } from "@its/glowup-ui";

import { reclaimHidden, type ReclaimItem } from "../core/reclaim";

// The three detail presets of the CRM (SHORTCHANNEL_DETAIL, LEADS_DETAIL,
// LONGCHANNEL_DETAIL) as plain regions, and for every combination of their
// optional regions hidden the cells the CRM's `drawnRegions`
// (src/Components/engine/detail/compileDetail.js) gives the ones left. The
// expected cells were worked out once from that function and are written here
// as they came out.

type Cells = Record<string, [number, number, number, number]>;

const freeze = (items: ReclaimItem[]): ReclaimItem[] =>
  Object.freeze(
    items.map((item) => Object.freeze({ ...item })),
  ) as ReclaimItem[];

const cellsOf = (items: GridLayoutItem[]): Cells =>
  Object.fromEntries(items.map(({ id, x, y, w, h }) => [id, [x, y, w, h]]));

const SHORTCHANNEL_REGIONS: GridLayoutItem[] = [
  { id: "identity", x: 0, y: 0, w: 4, h: 8 },
  { id: "call", x: 4, y: 0, w: 4, h: 13 },
  { id: "history", x: 8, y: 0, w: 4, h: 13 },
  { id: "data", x: 0, y: 8, w: 4, h: 5 },
  { id: "activityProgress", x: 0, y: 13, w: 11, h: 2 },
];

/** The regions hidden, and the cells of each one left. */
const SHORTCHANNEL_CASES: [string[], Cells][] = [
  [
    [],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 13],
      history: [8, 0, 4, 13],
      data: [0, 8, 4, 5],
      activityProgress: [0, 13, 11, 2],
    },
  ],
  [
    ["activityProgress"],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 15],
      history: [8, 0, 4, 15],
      data: [0, 8, 4, 7],
    },
  ],
  [
    ["data"],
    {
      identity: [0, 0, 4, 13],
      call: [4, 0, 4, 13],
      history: [8, 0, 4, 13],
      activityProgress: [0, 13, 11, 2],
    },
  ],
  [
    ["activityProgress", "data"],
    { identity: [0, 0, 4, 15], call: [4, 0, 4, 15], history: [8, 0, 4, 15] },
  ],
  [
    ["history"],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 13],
      data: [0, 8, 4, 5],
      activityProgress: [0, 13, 11, 2],
    },
  ],
  [
    ["activityProgress", "history"],
    { identity: [0, 0, 4, 8], call: [4, 0, 4, 15], data: [0, 8, 4, 7] },
  ],
  [
    ["data", "history"],
    {
      identity: [0, 0, 4, 13],
      call: [4, 0, 4, 13],
      activityProgress: [0, 13, 11, 2],
    },
  ],
  [
    ["activityProgress", "data", "history"],
    { identity: [0, 0, 4, 15], call: [4, 0, 4, 15] },
  ],
];

const LEADS_REGIONS: GridLayoutItem[] = [
  { id: "identity", x: 0, y: 0, w: 4, h: 8 },
  { id: "call", x: 4, y: 0, w: 4, h: 13 },
  { id: "history", x: 8, y: 0, w: 4, h: 13 },
  { id: "data", x: 0, y: 8, w: 4, h: 5 },
  { id: "activityProgress", x: 3, y: 13, w: 8, h: 2 },
  { id: "convertLead", x: 0, y: 13, w: 3, h: 2 },
];

/** The regions hidden, and the cells of each one left. */
const LEADS_CASES: [string[], Cells][] = [
  [
    [],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 13],
      history: [8, 0, 4, 13],
      data: [0, 8, 4, 5],
      convertLead: [0, 13, 3, 2],
      activityProgress: [3, 13, 8, 2],
    },
  ],
  [
    ["activityProgress"],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 15],
      history: [8, 0, 4, 15],
      data: [0, 8, 4, 5],
      convertLead: [0, 13, 3, 2],
    },
  ],
  [
    ["convertLead"],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 13],
      history: [8, 0, 4, 13],
      data: [0, 8, 4, 5],
      activityProgress: [3, 13, 8, 2],
    },
  ],
  [
    ["activityProgress", "convertLead"],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 15],
      history: [8, 0, 4, 15],
      data: [0, 8, 4, 7],
    },
  ],
  [
    ["data"],
    {
      identity: [0, 0, 4, 13],
      call: [4, 0, 4, 13],
      history: [8, 0, 4, 13],
      convertLead: [0, 13, 3, 2],
      activityProgress: [3, 13, 8, 2],
    },
  ],
  [
    ["activityProgress", "data"],
    {
      identity: [0, 0, 4, 13],
      call: [4, 0, 4, 15],
      history: [8, 0, 4, 15],
      convertLead: [0, 13, 3, 2],
    },
  ],
  [
    ["convertLead", "data"],
    {
      identity: [0, 0, 4, 13],
      call: [4, 0, 4, 13],
      history: [8, 0, 4, 13],
      activityProgress: [3, 13, 8, 2],
    },
  ],
  [
    ["activityProgress", "convertLead", "data"],
    { identity: [0, 0, 4, 15], call: [4, 0, 4, 15], history: [8, 0, 4, 15] },
  ],
  [
    ["history"],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 13],
      data: [0, 8, 4, 5],
      convertLead: [0, 13, 3, 2],
      activityProgress: [3, 13, 8, 2],
    },
  ],
  [
    ["activityProgress", "history"],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 15],
      data: [0, 8, 4, 5],
      convertLead: [0, 13, 3, 2],
    },
  ],
  [
    ["convertLead", "history"],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 13],
      data: [0, 8, 4, 5],
      activityProgress: [3, 13, 8, 2],
    },
  ],
  [
    ["activityProgress", "convertLead", "history"],
    { identity: [0, 0, 4, 8], call: [4, 0, 4, 15], data: [0, 8, 4, 7] },
  ],
  [
    ["data", "history"],
    {
      identity: [0, 0, 4, 13],
      call: [4, 0, 4, 13],
      convertLead: [0, 13, 3, 2],
      activityProgress: [3, 13, 8, 2],
    },
  ],
  [
    ["activityProgress", "data", "history"],
    {
      identity: [0, 0, 4, 13],
      call: [4, 0, 4, 15],
      convertLead: [0, 13, 3, 2],
    },
  ],
  [
    ["convertLead", "data", "history"],
    {
      identity: [0, 0, 4, 13],
      call: [4, 0, 4, 13],
      activityProgress: [3, 13, 8, 2],
    },
  ],
  [
    ["activityProgress", "convertLead", "data", "history"],
    { identity: [0, 0, 4, 15], call: [4, 0, 4, 15] },
  ],
];

const LONGCHANNEL_REGIONS: GridLayoutItem[] = [
  { id: "identity", x: 0, y: 0, w: 4, h: 8 },
  { id: "call", x: 4, y: 0, w: 4, h: 13 },
  { id: "history", x: 8, y: 0, w: 4, h: 13 },
  { id: "practice", x: 0, y: 8, w: 4, h: 5 },
  { id: "activityProgress", x: 0, y: 13, w: 11, h: 2 },
];

/** The regions hidden, and the cells of each one left. */
const LONGCHANNEL_CASES: [string[], Cells][] = [
  [
    [],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 13],
      history: [8, 0, 4, 13],
      practice: [0, 8, 4, 5],
      activityProgress: [0, 13, 11, 2],
    },
  ],
  [
    ["activityProgress"],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 15],
      history: [8, 0, 4, 15],
      practice: [0, 8, 4, 7],
    },
  ],
  [
    ["practice"],
    {
      identity: [0, 0, 4, 13],
      call: [4, 0, 4, 13],
      history: [8, 0, 4, 13],
      activityProgress: [0, 13, 11, 2],
    },
  ],
  [
    ["activityProgress", "practice"],
    { identity: [0, 0, 4, 15], call: [4, 0, 4, 15], history: [8, 0, 4, 15] },
  ],
  [
    ["history"],
    {
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 13],
      practice: [0, 8, 4, 5],
      activityProgress: [0, 13, 11, 2],
    },
  ],
  [
    ["activityProgress", "history"],
    { identity: [0, 0, 4, 8], call: [4, 0, 4, 15], practice: [0, 8, 4, 7] },
  ],
  [
    ["practice", "history"],
    {
      identity: [0, 0, 4, 13],
      call: [4, 0, 4, 13],
      activityProgress: [0, 13, 11, 2],
    },
  ],
  [
    ["activityProgress", "practice", "history"],
    { identity: [0, 0, 4, 15], call: [4, 0, 4, 15] },
  ],
];

describe.each([
  ["SHORTCHANNEL_DETAIL", SHORTCHANNEL_REGIONS, SHORTCHANNEL_CASES],
  ["LEADS_DETAIL", LEADS_REGIONS, LEADS_CASES],
  ["LONGCHANNEL_DETAIL", LONGCHANNEL_REGIONS, LONGCHANNEL_CASES],
] as const)("reclaimHidden on %s", (_name, regions, cases) => {
  it.each(cases)("with %j hidden", (hidden, expected) => {
    const items = freeze(regions);
    expect(cellsOf(reclaimHidden(items, new Set(hidden)))).toEqual(expected);
  });
});

describe("reclaimHidden", () => {
  it("gives a left-yielding item's columns to every item beside it within its rows", () => {
    const items = freeze([
      { id: "title", x: 0, y: 0, w: 7, h: 1 },
      { id: "filters", x: 0, y: 1, w: 7, h: 1 },
      { id: "table", x: 0, y: 2, w: 7, h: 6 },
      { id: "stats", x: 7, y: 0, w: 3, h: 8, yieldTo: "left" },
    ]);
    const out = reclaimHidden(items, new Set(["stats"]));
    expect(cellsOf(out)).toEqual({
      title: [0, 0, 10, 1],
      filters: [0, 1, 10, 1],
      table: [0, 2, 10, 6],
    });
    // Shown, nothing moves.
    expect(reclaimHidden(items, new Set())).toBe(items);
  });

  it("widens nobody when the item yields above or says nothing", () => {
    const items = freeze([
      { id: "main", x: 0, y: 0, w: 7, h: 4 },
      { id: "side", x: 7, y: 0, w: 3, h: 4 },
      { id: "same", x: 0, y: 4, w: 7, h: 2 },
      { id: "other", x: 7, y: 4, w: 3, h: 2, yieldTo: "above" },
    ]);
    expect(cellsOf(reclaimHidden(items, new Set(["side"])))).toEqual({
      main: [0, 0, 7, 4],
      same: [0, 4, 7, 2],
      other: [7, 4, 3, 2],
    });
    expect(cellsOf(reclaimHidden(items, new Set(["other"])))).toEqual({
      main: [0, 0, 7, 4],
      side: [7, 0, 3, 6],
      same: [0, 4, 7, 2],
    });
  });

  it("keeps a detail without a foot as it is when a column is hidden", () => {
    const items = freeze([
      { id: "identity", x: 0, y: 0, w: 4, h: 8 },
      { id: "call", x: 4, y: 0, w: 4, h: 13 },
      { id: "history", x: 8, y: 0, w: 4, h: 13 },
      { id: "data", x: 0, y: 8, w: 4, h: 5 },
    ]);
    expect(cellsOf(reclaimHidden(items, new Set(["history"])))).toEqual({
      identity: [0, 0, 4, 8],
      call: [4, 0, 4, 13],
      data: [0, 8, 4, 5],
    });
  });

  it("changes nothing when a left-yielding item has no qualifying neighbour", () => {
    const items = freeze([
      { id: "tall", x: 0, y: 0, w: 6, h: 6 },
      { id: "far", x: 8, y: 0, w: 2, h: 2 },
      { id: "side", x: 6, y: 0, w: 2, h: 2, yieldTo: "left" },
      { id: "foot", x: 6, y: 2, w: 2, h: 2 },
    ]);
    expect(cellsOf(reclaimHidden(items, new Set(["side"])))).toEqual({
      tall: [0, 0, 6, 6],
      far: [8, 0, 2, 2],
      foot: [6, 2, 2, 2],
    });
  });

  it("does not grow an auto item, nor into a row nobody declared", () => {
    const items = freeze([
      { id: "top", x: 0, y: 0, w: 6, h: 2, auto: true },
      { id: "gone", x: 0, y: 2, w: 6, h: 2 },
      { id: "foot", x: 6, y: 0, w: 6, h: 2 },
    ]);
    expect(cellsOf(reclaimHidden(items, new Set(["gone"])))).toEqual({
      top: [0, 0, 6, 2],
      foot: [6, 0, 6, 2],
    });
  });

  it("returns the items themselves when nothing is hidden, and keeps the ones it did not change", () => {
    const items = freeze([
      { id: "a", x: 0, y: 0, w: 6, h: 2 },
      { id: "b", x: 6, y: 0, w: 6, h: 3 },
    ]) as GridLayoutItem[];
    expect(reclaimHidden(items, new Set())).toBe(items);
    expect(reclaimHidden(items, new Set(["zzz"]))).toBe(items);
    const out = reclaimHidden(items, new Set(["b"]));
    expect(out).toHaveLength(1);
    expect(out[0]).toBe(items[0]);
  });
});
