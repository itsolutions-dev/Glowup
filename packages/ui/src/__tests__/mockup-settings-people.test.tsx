import React, { useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import { render } from "@testing-library/react-native";
import { rgba } from "polished";
import {
  Avatar,
  AvatarGroup,
  DataGrid,
  ListItem,
  Menu,
  StateMatrix,
  StateMatrixLegend,
  ThemeProvider,
  palettes,
  useTheme,
  type Theme,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

type Node = { props: Record<string, any> };
const colours = palettes.baseline.light;

describe("Avatar initials", () => {
  it("draws the text it is given in place of the initials of the name", async () => {
    const view = await draw(<Avatar name="Chiara Fanti" initials="C" />);
    expect(view.getByText("C")).toBeTruthy();
    expect(view.queryByText("CF")).toBeNull();
  });

  it("keeps the initials of the name without it, and names the avatar either way", async () => {
    const plain = await draw(<Avatar name="Chiara Fanti" />);
    expect(plain.getByText("CF")).toBeTruthy();
    const view = await draw(<Avatar name="Chiara Fanti" initials="C" />);
    expect(view.getByLabelText("Chiara Fanti Avatar")).toBeTruthy();
  });
});

describe("AvatarGroup initials and showMore", () => {
  const people = ["Ann A", "Bob B", "Cy C", "Di D"].map((name) => ({
    name,
    initials: name[0],
  }));

  it("draws each person's own initials when they carry them", async () => {
    const view = await draw(<AvatarGroup people={people} max={4} />);
    expect(view.getByText("A")).toBeTruthy();
    expect(view.getByText("D")).toBeTruthy();
    expect(view.queryByText("AA")).toBeNull();
  });

  it("leaves the rest uncounted with showMore off, and counts it by default", async () => {
    const counted = await draw(<AvatarGroup people={people} max={2} />);
    expect(counted.getByText("+2")).toBeTruthy();
    const quiet = await draw(
      <AvatarGroup people={people} max={2} showMore={false} />,
    );
    expect(quiet.queryByText(/^\+/)).toBeNull();
    expect(quiet.getByText("A")).toBeTruthy();
    expect(quiet.getByText("B")).toBeTruthy();
    expect(quiet.queryByText("C")).toBeNull();
  });
});

describe("Menu item tone", () => {
  const colourOf = (view: Awaited<ReturnType<typeof draw>>, label: string) => {
    const node = view.getByText(label) as unknown as Node;
    return (StyleSheet.flatten(node.props.style) as { color?: string }).color;
  };

  it("draws the label of an item in its role's accent", async () => {
    const view = await draw(
      <Menu
        visible
        anchor={<Text>Anchor</Text>}
        onClose={() => {}}
        items={[
          { id: "on", label: "Turn on", tone: "success" },
          { id: "plain", label: "Plain" },
        ]}
      />,
    );
    expect(colourOf(view, "Turn on")).toBe(colours.success);
    expect(colourOf(view, "Plain")).toBe(colours.onSurface);
  });

  it("lets destructive win and a selected item keep its own colour", async () => {
    const view = await draw(
      <Menu
        visible
        anchor={<Text>Anchor</Text>}
        onClose={() => {}}
        selected={["chosen"]}
        items={[
          { id: "bad", label: "Bad", tone: "success", destructive: true },
          { id: "chosen", label: "Chosen", tone: "success" },
        ]}
      />,
    );
    expect(colourOf(view, "Bad")).toBe(colours.error);
    expect(colourOf(view, "Chosen")).toBe(colours.onSecondaryContainer);
  });
});

let theme: Theme;
const Probe = () => {
  const current = useTheme().theme;
  useEffect(() => {
    theme = current;
  });
  return null;
};
const drawn = (ui: React.ReactElement) =>
  render(
    <ThemeProvider>
      <Probe />
      {ui}
    </ThemeProvider>,
  );
const styles = (root: { toJSON: () => unknown }): Record<string, any>[] => {
  const found: Record<string, any>[] = [];
  const walk = (node: any) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (node.props?.style) {
      found.push(StyleSheet.flatten(node.props.style as never) ?? {});
    }
    (node.children ?? []).forEach(walk);
  };
  walk(root.toJSON());
  return found;
};

describe("StateMatrix compact", () => {
  const states = [
    {
      key: "si",
      color: "success" as const,
      icon: "check" as const,
      label: "given",
    },
  ];
  const matrix = (variant?: "compact", inert?: boolean) => (
    <StateMatrix
      variant={variant}
      rows={[{ key: "view", label: "view" }]}
      columns={[{ key: "op", label: "Operator" }]}
      states={states}
      value={() => "si"}
      onCell={jest.fn()}
      inert={inert ? () => true : undefined}
    />
  );
  const tint = () => rgba(theme.colors.success, 0.14);

  it("draws 30 px cells with a 6 px corner in a light tint of the state, the default 36 px unchanged", async () => {
    const compact = await drawn(matrix("compact"));
    const regular = await drawn(matrix());
    const cells = (tree: { toJSON: () => unknown }, height: number) =>
      styles(tree).filter((style) => style.minHeight === height);
    expect(cells(compact, 30).length).toBeGreaterThan(0);
    expect(
      cells(compact, 30).some(
        (style) =>
          style.borderRadius === theme.shape.small * 0.75 &&
          style.backgroundColor === tint(),
      ),
    ).toBe(true);
    expect(cells(regular, 36).length).toBeGreaterThan(0);
    expect(cells(regular, 30)).toHaveLength(0);
    expect(
      styles(regular).filter((style) => style.backgroundColor === tint()),
    ).toHaveLength(0);
  });

  it("puts a hairline under each row and a rule at the start of its key, only when compact", async () => {
    const compact = await drawn(matrix("compact"));
    const regular = await drawn(matrix());
    const rule = (tree: { toJSON: () => unknown }) =>
      styles(tree).filter((style) => style.borderLeftWidth === 2);
    const hairline = (tree: { toJSON: () => unknown }) =>
      styles(tree).filter(
        (style) =>
          style.borderBottomWidth === StyleSheet.hairlineWidth &&
          style.borderBottomColor === theme.colors.outlineVariant,
      );
    expect(rule(compact).length).toBeGreaterThan(0);
    expect(hairline(compact).length).toBeGreaterThan(0);
    expect(rule(regular)).toHaveLength(0);
    expect(hairline(regular)).toHaveLength(0);
  });

  it("makes an inert cell not pressable, a plain one pressable", async () => {
    const press = await drawn(matrix("compact"));
    expect(press.getAllByRole("button")).toHaveLength(1);
    const quiet = await drawn(matrix("compact", true));
    expect(quiet.queryAllByRole("button")).toHaveLength(0);
  });

  it("draws the legend swatch bare with compact, with its icon otherwise", async () => {
    const compact = await drawn(
      <StateMatrixLegend variant="compact" states={states} />,
    );
    const regular = await drawn(<StateMatrixLegend states={states} />);
    const tinted = (tree: { toJSON: () => unknown }) =>
      styles(tree).filter((style) => style.backgroundColor === tint());
    expect(tinted(compact).length).toBeGreaterThan(0);
    expect(tinted(regular)).toHaveLength(0);
    const glyphs = (tree: { toJSON: () => unknown }) =>
      styles(tree).filter((style) => style.fontFamily === "material-community");
    expect(glyphs(compact)).toHaveLength(0);
    expect(glyphs(regular).length).toBeGreaterThan(0);
  });
});

describe("ListItem dense", () => {
  const outer = (view: Awaited<ReturnType<typeof drawn>>) =>
    StyleSheet.flatten(view.getByTestId("row").props.style);

  it("leaves out the 4 px around the row when dense, the default row unchanged", async () => {
    const dense = await drawn(
      <ListItem
        primaryText="Chiara"
        secondaryText="Supervisore"
        dense
        testID="row"
      />,
    );
    const regular = await drawn(
      <ListItem
        primaryText="Chiara"
        secondaryText="Supervisore"
        testID="row"
      />,
    );
    expect(outer(dense).padding).toBe(0);
    expect(outer(regular).padding).toBe(theme.spacing.xs);
  });

  it("keeps the dense row 8 px shorter on the same content only through that padding", async () => {
    const dense = await drawn(
      <ListItem primaryText="Chiara" dense testID="row" />,
    );
    expect(outer(dense).padding).toBe(0);
    const explicit = await drawn(
      <ListItem primaryText="Chiara" dense={false} testID="row" />,
    );
    expect(outer(explicit).padding).toBe(theme.spacing.xs);
  });
});

describe("Menu item tone icon", () => {
  const iconColours = async (items: Parameters<typeof Menu>[0]["items"]) => {
    const view = await drawn(
      <Menu
        visible
        anchor={<Text>Anchor</Text>}
        onClose={() => {}}
        selected={["chosen"]}
        items={items}
      />,
    );
    return styles(view)
      .filter((style) => style.fontFamily === "material-community")
      .map((style) => style.color);
  };

  it("draws the icon of an item in its role's accent, like the label", async () => {
    expect(
      await iconColours([
        { id: "on", label: "On", icon: "check", tone: "success" },
        { id: "plain", label: "Plain", icon: "check" },
        {
          id: "bad",
          label: "Bad",
          icon: "check",
          tone: "success",
          destructive: true,
        },
        { id: "chosen", label: "Chosen", icon: "check", tone: "success" },
      ]),
    ).toEqual([
      theme.colors.success,
      theme.colors.onSurfaceVariant,
      theme.colors.error,
      theme.colors.onSecondaryContainer,
      // A selected item also draws its trailing check, in the same colour.
      theme.colors.onSecondaryContainer,
    ]);
  });
});

describe("DataGrid striped", () => {
  const grid = (striped?: boolean) => (
    <DataGrid
      striped={striped}
      data={[
        { id: 1, name: "Rossi" },
        { id: 2, name: "Bianchi" },
        { id: 3, name: "Verdi" },
      ]}
      columns={[{ id: "name", label: "Nome", flex: 1 }]}
    />
  );
  const shaded = (tree: { toJSON: () => unknown }) =>
    styles(tree).filter(
      (style) => style.backgroundColor === theme.colors.surfaceVariant + "20",
    );

  it("shades every second row by default and with true, and none with false", async () => {
    expect(shaded(await drawn(grid())).length).toBeGreaterThan(0);
    expect(shaded(await drawn(grid(true))).length).toBeGreaterThan(0);
    expect(shaded(await drawn(grid(false)))).toHaveLength(0);
  });
});

describe("StateMatrix compact on existing props", () => {
  const states = [
    {
      key: "si",
      color: "success" as const,
      icon: "check" as const,
      label: "ok",
    },
  ];
  const matrix = (variant?: "compact") => (
    <StateMatrix
      variant={variant}
      rows={[
        {
          key: "area",
          label: "ATTIVITA",
          caption: "2",
          children: [
            { key: "view", label: "view", emphasis: "warning" },
            { key: "add", label: "add" },
          ],
        },
      ]}
      columns={[{ key: "op", label: "Operator" }]}
      states={states}
      value={() => "si"}
    />
  );
  const textStyle = (view: Awaited<ReturnType<typeof drawn>>, text: string) =>
    StyleSheet.flatten(
      (view.getByText(text) as unknown as Node).props.style,
    ) as Record<string, any>;
  const withBackground = (tree: { toJSON: () => unknown }, colour: string) =>
    styles(tree).filter((style) => style.backgroundColor === colour);

  it("tints a warned row lightly when compact, with the warning container otherwise", async () => {
    const compact = await drawn(matrix("compact"));
    const regular = await drawn(matrix());
    expect(
      withBackground(compact, rgba(theme.colors.warning, 0.08)),
    ).toHaveLength(1);
    expect(withBackground(compact, theme.colors.warningContainer)).toHaveLength(
      0,
    );
    expect(withBackground(regular, theme.colors.warningContainer)).toHaveLength(
      1,
    );
    expect(
      withBackground(regular, rgba(theme.colors.warning, 0.08)),
    ).toHaveLength(0);
  });

  it("sets the column names in the medium label and the group in small spaced capitals when compact, the default keeping its own", async () => {
    const compact = await drawn(matrix("compact"));
    const regular = await drawn(matrix());
    const column = textStyle(compact, "Operator");
    expect(column.fontSize).toBe(theme.typography.labelMedium.fontSize);
    expect(column.fontSize).not.toBe(theme.typography.labelLarge.fontSize);
    expect(textStyle(regular, "Operator").fontSize).toBe(
      theme.typography.labelLarge.fontSize,
    );
    const group = textStyle(compact, "ATTIVITA");
    expect(group.fontSize).toBe(theme.typography.labelSmall.fontSize);
    expect(group.textTransform).toBe("uppercase");
    expect(textStyle(regular, "ATTIVITA").fontSize).toBe(
      theme.typography.labelMedium.fontSize,
    );
    expect(textStyle(regular, "ATTIVITA").textTransform).toBeUndefined();
  });
});
