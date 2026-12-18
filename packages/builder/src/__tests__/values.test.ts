import { registerComponent, unregisterComponent } from "../core/registry";
import { resolveProps } from "../core/values";
import type { BuilderHost } from "../BuilderHost";
import type { LayoutNode } from "../core/document";
import { colorOf, type Theme } from "@its/glowup-ui";

const lightTheme = {
  colors: {
    onSurface: "#111111",
    success: "#00aa00",
    successContainer: "#ccffcc",
    onSuccessContainer: "#003300",
    error: "#cc0000",
    warning: "#cc8800",
  },
} as unknown as Theme;

const host = (over: Partial<BuilderHost> = {}): BuilderHost => ({
  resolveBinding: () => undefined,
  actionAvailable: () => true,
  runAction: () => {},
  ...over,
});

const node = (over: Partial<LayoutNode>): LayoutNode => ({
  id: "n1",
  type: "Input",
  props: {},
  ...over,
});

describe("resolveProps", () => {
  it("replaces a binding with the value the host resolves", () => {
    const bind = { kind: "record", path: "name" };
    const resolveBinding = jest.fn(() => "Rossi");
    const out = resolveProps(
      node({ props: { value: { $bind: bind } } }),
      host({ resolveBinding }),
      lightTheme,
    );
    expect(out.props.value).toBe("Rossi");
    expect(out.hidden).toBe(false);
    expect(resolveBinding).toHaveBeenCalledWith(bind);
  });

  it("leaves out a prop whose binding is absent", () => {
    const out = resolveProps(
      node({ props: { value: { $bind: { kind: "record", path: "x" } } } }),
      host(),
      lightTheme,
    );
    expect("value" in out.props).toBe(false);
    expect(out.hidden).toBe(false);
  });

  it("hides a text bound to an absent value, and shows a present one", () => {
    const text = node({
      type: "Typography",
      text: { $bind: { kind: "record", path: "x" } },
    });
    expect(resolveProps(text, host(), lightTheme).hidden).toBe(true);
    const out = resolveProps(
      text,
      host({ resolveBinding: () => "Ciao" }),
      lightTheme,
    );
    expect(out.text).toBe("Ciao");
    expect(out.hidden).toBe(false);
  });

  it("hides a node whose action is not available", () => {
    const out = resolveProps(
      node({ props: { onPress: { $action: { use: "entity.edit" } } } }),
      host({ actionAvailable: () => false }),
      lightTheme,
    );
    expect(out.hidden).toBe(true);
  });

  it("turns an available action into a function that runs it", () => {
    const runAction = jest.fn();
    const out = resolveProps(
      node({ props: { onPress: { $action: { use: "entity.edit" } } } }),
      host({ runAction }),
      lightTheme,
    );
    expect(out.hidden).toBe(false);
    (out.props.onPress as () => void)();
    expect(runAction).toHaveBeenCalledWith({ use: "entity.edit" });
  });

  it("resolves a colour reference in the theme", () => {
    const out = resolveProps(
      node({ props: { color: { role: "success" } } }),
      host(),
      lightTheme,
    );
    expect(out.props.color).toBe(colorOf(lightTheme, { role: "success" }));
  });

  it("passes plain values through", () => {
    const out = resolveProps(
      node({ props: { label: "Ok", size: 3, extra: { a: 1 } } }),
      host(),
      lightTheme,
    );
    expect(out.props).toEqual({ label: "Ok", size: 3, extra: { a: 1 } });
  });

  it("hides the node when a matching rule says so", () => {
    const when = { op: "eq" };
    const resolveBinding = jest.fn((b: Record<string, unknown>) =>
      b.kind === "predicate" ? true : undefined,
    );
    const out = resolveProps(
      node({ rules: [{ when, hidden: true }] }),
      host({ resolveBinding }),
      lightTheme,
    );
    expect(out.hidden).toBe(true);
    expect(resolveBinding).toHaveBeenCalledWith({ kind: "predicate", when });
  });

  it("applies the last matching rule's colour and skips a rule that does not match", () => {
    const out = resolveProps(
      node({
        rules: [
          { when: { n: 1 }, color: { role: "error" } },
          { when: { n: 2 }, color: { role: "success" } },
          { when: { n: 3 }, color: { role: "warning" } },
        ],
      }),
      host({
        resolveBinding: (b) => {
          const n = (b.when as { n: number }).n;
          return n === 3 ? false : n === 2 ? true : n === 1 ? "yes" : undefined;
        },
      }),
      lightTheme,
    );
    expect(out.props.color).toBe(colorOf(lightTheme, { role: "success" }));
    expect(out.hidden).toBe(false);
  });
});

describe("resolveProps, when the host fails", () => {
  it("counts a throwing host as absent values and unavailable actions", () => {
    const throws = () => {
      throw new Error("host");
    };
    const out = resolveProps(
      node({
        props: {
          value: { $bind: { kind: "record", path: "x" } },
          onPress: { $action: { use: "entity.edit" } },
        },
        rules: [{ when: { n: 1 }, hidden: false, color: { role: "error" } }],
      }),
      host({ resolveBinding: throws, actionAvailable: throws }),
      lightTheme,
    );
    expect(out).toEqual({ props: {}, hidden: true });
  });

  it("counts a bound value of a shape its prop does not take as absent", () => {
    const bind = (path: string) => ({ $bind: { kind: "record", path } });
    const values: Record<string, unknown> = {
      object: { id: 1, name: "X" },
      list: [{ label: "A", value: "a" }],
      text: "Rossi",
      number: 128,
    };
    const answers = host({
      resolveBinding: (b) => values[b.path as string] ?? null,
    });
    const props = (type: string, given: Record<string, unknown>) =>
      resolveProps(node({ type, props: given }), answers, lightTheme).props;
    // A text takes a string or a number, never an object or a list.
    expect(props("Chip", { label: bind("object") })).toEqual({});
    expect(props("Stat", { value: bind("list") })).toEqual({});
    expect(props("Stat", { value: bind("number") })).toEqual({ value: 128 });
    // A list prop takes a list, never a text, an object or null.
    expect(props("ChipGroup", { options: bind("text") })).toEqual({});
    expect(props("DataGrid", { columns: bind("none") })).toEqual({});
    expect(props("ChipGroup", { options: bind("list") })).toEqual({
      options: values.list,
    });
    // A bound text that is no string or number hides its node.
    const title = node({ type: "Typography", text: bind("object") });
    expect(resolveProps(title, answers, lightTheme).hidden).toBe(true);
  });

  it("counts a text bound to null as absent", () => {
    const out = resolveProps(
      node({
        type: "Typography",
        text: { $bind: { kind: "record", path: "x" } },
      }),
      host({ resolveBinding: () => null }),
      lightTheme,
    );
    expect(out.hidden).toBe(true);
  });
});

describe("a colour reference, by what its prop takes", () => {
  const colorProp = (type: string) => ({
    name: "color",
    label: "Color",
    control: "color" as const,
    group: "look" as const,
    type,
  });
  beforeAll(() => {
    for (const [type, prop] of [
      ["RoleTaker", "ColorRole"],
      ["ValueTaker", "ThemeColor"],
    ]) {
      registerComponent({
        type,
        kind: "leaf",
        defaultProps: {},
        defaultSize: { w: 2, h: 1 },
        minSize: { w: 1, h: 1 },
        palette: { group: "Test", icon: "square" },
        props: [colorProp(prop)],
      });
    }
  });
  afterAll(() => {
    unregisterComponent("RoleTaker");
    unregisterComponent("ValueTaker");
  });

  it("gives a role-typed prop the role's name, and a colour-value prop the colour", () => {
    const ref = { role: "success", variant: "container" as const };
    const role = resolveProps(
      node({ type: "RoleTaker", props: { color: ref } }),
      host(),
      lightTheme,
    );
    expect(role.props.color).toBe("success");
    const value = resolveProps(
      node({ type: "ValueTaker", props: { color: ref } }),
      host(),
      lightTheme,
    );
    expect(value.props.color).toBe("#ccffcc");
  });

  it("does the same for a rule's colour", () => {
    const rules = [{ when: { n: 1 }, color: { role: "error" } }];
    const resolveBinding = () => true;
    expect(
      resolveProps(
        node({ type: "RoleTaker", rules }),
        host({ resolveBinding }),
        lightTheme,
      ).props.color,
    ).toBe("error");
    expect(
      resolveProps(
        node({ type: "ValueTaker", rules }),
        host({ resolveBinding }),
        lightTheme,
      ).props.color,
    ).toBe("#cc0000");
  });
});
