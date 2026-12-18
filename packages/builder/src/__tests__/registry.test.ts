import {
  entryFor,
  paletteEntries,
  registerComponent,
  unregisterComponent,
  type ManifestEntry,
} from "../core/registry";

const probe = (type: string, more: Partial<ManifestEntry> = {}) =>
  ({
    type,
    kind: "leaf",
    defaultProps: {},
    defaultSize: { w: 1, h: 1 },
    minSize: { w: 1, h: 1 },
    palette: { group: "Probes", icon: "star" },
    props: [],
    ...more,
  }) as ManifestEntry;

afterEach(() => {
  for (const type of ["Probe", "ListProbe", "FormProbe", "AnyProbe"]) {
    unregisterComponent(type);
  }
});

describe("the component registry", () => {
  it("returns a registered entry, and none once it is unregistered", () => {
    registerComponent(probe("Probe"));
    expect(entryFor("Probe")?.type).toBe("Probe");
    unregisterComponent("Probe");
    expect(entryFor("Probe")).toBeUndefined();
  });

  it("replaces the entry of a type registered twice", () => {
    registerComponent(probe("Probe", { defaultText: "first" }));
    registerComponent(probe("Probe", { defaultText: "second" }));
    expect(entryFor("Probe")?.defaultText).toBe("second");
    expect(paletteEntries().filter((e) => e.type === "Probe")).toHaveLength(1);
  });

  it("does not find what every object inherits", () => {
    expect(entryFor("constructor")).toBeUndefined();
    expect(entryFor("toString")).toBeUndefined();
  });

  it("knows the Glowup components once the package is loaded", () => {
    expect(entryFor("Button")?.kind).toBe("text");
    expect(entryFor("Button")?.props.length).toBeGreaterThan(0);
  });

  it("offers a surface the entries that fit it, and those that fit all", () => {
    registerComponent(probe("ListProbe", { fits: ["list", "page"] }));
    registerComponent(probe("FormProbe", { fits: ["form"] }));
    registerComponent(probe("AnyProbe"));
    const types = paletteEntries("list").map((e) => e.type);
    expect(types).toContain("ListProbe");
    expect(types).toContain("AnyProbe");
    expect(types).toContain("Button");
    expect(types).not.toContain("FormProbe");
    expect(paletteEntries().map((e) => e.type)).toContain("FormProbe");
  });
});
