import React from "react";
import { Platform, StyleSheet, Text } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import {
  DataGrid,
  Drawer,
  PageHeader,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  ThemeProvider,
  palettes,
  useTheme,
  type ColumnDefinition,
  type Theme,
  type ThemePalette,
} from "..";

type Mode = "light" | "dark";
const MODES: Mode[] = ["light", "dark"];

type Node = { type: unknown; props: Record<string, any>; parent: Node | null };
type Container = { queryAll: (p: (n: Node) => boolean) => Node[] };
type View = { container: unknown };

const hosts = (view: View, match: (n: Node) => boolean) =>
  (view.container as Container).queryAll(
    (n) => typeof n.type === "string" && match(n),
  );

const flat = (node: { props: { style?: unknown } }) =>
  (StyleSheet.flatten(node.props.style as never) ?? {}) as Record<string, any>;

const draw = (
  ui: React.ReactElement,
  palette: ThemePalette = palettes.baseline,
  mode: Mode = "light",
) =>
  render(
    <ThemeProvider initialPalette={palette} initialMode={mode}>
      {ui}
    </ThemeProvider>,
  );

const themeOf = async (palette: ThemePalette, mode: Mode = "light") => {
  let theme!: Theme;
  const Probe = () => {
    theme = useTheme().theme;
    return null;
  };
  await draw(<Probe />, palette, mode);
  return theme;
};

const columnsOf = (count: number): ColumnDefinition[] =>
  Array.from({ length: count }, (_, i) => ({ id: `c${i}`, label: `H${i}` }));
const rowOf = (count: number) =>
  Object.fromEntries([
    ["id", 1],
    ...Array.from({ length: count }, (_, i) => [`c${i}`, `V${i}`]),
  ]);

// The grid's horizontal scroll.
const scrollOf = (view: View) => hosts(view, (n) => n.props.horizontal)[0];

/** Draws a grid of `count` flex columns in a box `box` px wide. */
const grid = async (count: number, box: number, fit: boolean) => {
  const view = await draw(
    <DataGrid data={[rowOf(count)]} columns={columnsOf(count)} fit={fit} />,
  );
  await fireEvent(scrollOf(view) as never, "layout", {
    nativeEvent: { layout: { width: box, height: 300 } },
  });
  return { view, scroll: scrollOf(view) };
};

// The box the header and rows share: the scroll's content, which carries the
// columns' minimum.
const contentOf = (scroll: Node) => {
  let found: Node | undefined;
  const walk = (node: any) => {
    if (found || !node || typeof node !== "object") return;
    if (typeof node.type === "string" && node !== scroll) {
      if (flat(node).minWidth !== undefined) {
        found = node;
        return;
      }
    }
    (node.children ?? []).forEach(walk);
  };
  walk(scroll);
  return flat(found!);
};

describe("DataGrid fit", () => {
  it("keeps the content within the box when the minimums (96 each) fit: 10 columns in 1000", async () => {
    const { scroll } = await grid(10, 1000, true);
    const content = contentOf(scroll);
    expect(content.minWidth).toBe(960);
    expect(content.width).toBeLessThanOrEqual(1000);
    expect(scroll.props.scrollEnabled).toBe(false);
  });

  it("keeps 9 columns within 900 px, with no horizontal scroll", async () => {
    const { scroll } = await grid(9, 900, true);
    expect(contentOf(scroll).width).toBeLessThanOrEqual(900);
    expect(scroll.props.scrollEnabled).toBe(false);
  });

  it("scrolls sideways once the minimums no longer fit: 10 × 96 > 900", async () => {
    const { scroll } = await grid(10, 900, true);
    expect(contentOf(scroll).width).toBe(960);
    expect(scroll.props.scrollEnabled).not.toBe(false);
  });

  it("without fit, the columns keep their 150 minimum and scroll as before", async () => {
    const { scroll } = await grid(10, 1000, false);
    expect(contentOf(scroll).width).toBe(1500);
    expect(scroll.props.scrollEnabled).not.toBe(false);
  });

  it("a column's own minWidth and width still count under fit", async () => {
    const view = await draw(
      <DataGrid
        data={[]}
        fit
        columns={[
          { id: "a", label: "A", minWidth: 200 },
          { id: "b", label: "B", width: 64 },
          { id: "c", label: "C" },
        ]}
      />,
    );
    expect(contentOf(scrollOf(view)).minWidth).toBe(200 + 64 + 96);
  });

  it("ellipsizes a text cell on one line, clipped to its cell", async () => {
    await grid(3, 600, true);
    const text = screen.getByText("V1");
    expect(text.props.numberOfLines).toBe(1);
    expect(flat(text).maxWidth).toBe("100%");
    let cell: any = text.parent;
    while (cell && cell.props?.role !== "cell") cell = cell.parent;
    expect(flat(cell).overflow).toBe("hidden");
  });

  it.each(MODES)(
    "draws the cells at the palette's compact size: 13 under databeasy (%s)",
    async (mode) => {
      await draw(
        <DataGrid data={[rowOf(2)]} columns={columnsOf(2)} fit />,
        palettes.databeasy,
        mode,
      );
      expect(flat(screen.getByText("V0")).fontSize).toBe(13);
    },
  );

  it("draws the cells at bodyMedium without fit, and with fit under the baseline", async () => {
    const theme = await themeOf(palettes.baseline);
    await draw(<DataGrid data={[rowOf(2)]} columns={columnsOf(2)} />);
    expect(flat(screen.getByText("V0")).fontSize).toBe(
      theme.typography.bodyMedium.fontSize,
    );
    await draw(<DataGrid data={[rowOf(2)]} columns={columnsOf(2)} fit />);
    expect(flat(screen.getByText("V0")).fontSize).toBe(
      theme.typography.bodyMedium.fontSize,
    );
  });
});

describe("Table cells", () => {
  it("take a compact text size", async () => {
    await draw(
      <TableRow>
        <TableCell textSize="compact">Small</TableCell>
        <TableCell>Regular</TableCell>
      </TableRow>,
      palettes.databeasy,
    );
    expect(flat(screen.getByText("Small")).fontSize).toBe(13);
    expect(flat(screen.getByText("Regular")).fontSize).toBe(14);
  });
});

describe("Table header", () => {
  const head = (palette: ThemePalette, mode: Mode) =>
    draw(
      <TableHead>
        <TableRow>
          <TableHeaderCell>Nome</TableHeaderCell>
        </TableRow>
      </TableHead>,
      palette,
      mode,
    );
  const rowgroup = (view: View) =>
    hosts(view, (n) => n.props.role === "rowgroup")[0];

  it.each(MODES)(
    "databeasy: the header is surfaceVariant, its text labelMedium (%s)",
    async (mode) => {
      const theme = await themeOf(palettes.databeasy, mode);
      const view = await head(palettes.databeasy, mode);
      expect(flat(rowgroup(view)).backgroundColor).toBe(
        theme.colors.surfaceVariant,
      );
      const text = flat(screen.getByText("Nome"));
      expect(text.fontSize).toBe(12);
      expect(text.fontFamily).toBe(theme.typography.labelMedium.fontFamily);
      expect(text.fontFamily).toMatch(/500/);
    },
  );

  it.each(MODES)(
    "baseline: the header keeps surfaceContainerLow and its bold text (%s)",
    async (mode) => {
      const theme = await themeOf(palettes.baseline, mode);
      const view = await head(palettes.baseline, mode);
      expect(flat(rowgroup(view)).backgroundColor).toBe(
        theme.colors.surfaceContainerLow,
      );
      const text = flat(screen.getByText("Nome"));
      expect(text.fontWeight).toBe("700");
      expect(text.fontSize).toBeUndefined();
    },
  );
});

// The level a Paper draws, from its native shadow.
const levelOf = (style: Record<string, any>) =>
  Platform.OS === "android"
    ? ({ 1: 1, 2: 2, 6: 3, 8: 4, 12: 5 } as Record<number, number>)[
        style.elevation
      ]
    : ({ 1: 1, 3: 2, 6: 3, 8: 4, 10: 5 } as Record<number, number>)[
        style.shadowRadius
      ];

describe("PageHeader variant", () => {
  it("card: a Paper at elevation 1 holding a 20 px title in onSurface", async () => {
    const theme = await themeOf(palettes.databeasy);
    await draw(
      <PageHeader
        testID="head"
        title="Lead"
        variant="card"
        actions={<Text>Azione</Text>}
      />,
      palettes.databeasy,
    );
    const paper = flat(screen.getByTestId("head"));
    expect(levelOf(paper)).toBe(1);
    expect(paper).toMatchObject({
      backgroundColor: theme.colors.surface,
      paddingVertical: 12,
      paddingHorizontal: 16,
    });
    const title = flat(screen.getByText("Lead"));
    expect(title.fontSize).toBe(20);
    expect(title.fontFamily).toBe(theme.typography.headlineSmall.fontFamily);
    expect(title.fontFamily).toMatch(/700/);
    expect(title.color).toBe(theme.colors.onSurface);
  });

  it("hero: an elevation-2 Paper, through variant or the deprecated boolean", async () => {
    await draw(<PageHeader testID="a" title="A" variant="hero" />);
    expect(levelOf(flat(screen.getByTestId("a")))).toBe(2);
    await draw(<PageHeader testID="b" title="B" hero />);
    expect(levelOf(flat(screen.getByTestId("b")))).toBe(2);
  });

  it("plain (the default): no Paper, the primary headline", async () => {
    const theme = await themeOf(palettes.baseline);
    await draw(<PageHeader testID="c" title="C" />);
    expect(levelOf(flat(screen.getByTestId("c")))).toBeUndefined();
    const title = flat(screen.getByText("C"));
    expect(title.fontSize).toBe(theme.typography.headlineSmall.fontSize);
    expect(title.color).toBe(theme.colors.primary);
  });
});

describe("elevationStyle reads Paper's surface tokens", () => {
  it.each(MODES)(
    "databeasy: the elevation-1 Drawer (the CRM sidebar) is the white surface (%s)",
    async (mode) => {
      const theme = await themeOf(palettes.databeasy, mode);
      await draw(
        <Drawer elevation={1} testID="nav">
          <Text>Item</Text>
        </Drawer>,
        palettes.databeasy,
        mode,
      );
      expect(flat(screen.getByTestId("nav")).backgroundColor).toBe(
        theme.colors.surface,
      );
    },
  );

  it.each(MODES)(
    "baseline: the elevation-1 Drawer keeps surfaceContainerLow (%s)",
    async (mode) => {
      const theme = await themeOf(palettes.baseline, mode);
      await draw(
        <Drawer elevation={1} testID="nav">
          <Text>Item</Text>
        </Drawer>,
        palettes.baseline,
        mode,
      );
      expect(flat(screen.getByTestId("nav")).backgroundColor).toBe(
        theme.colors.surfaceContainerLow,
      );
    },
  );

  it("level 5 stays surfaceContainerHighest, not Paper's surfaceDim", async () => {
    const theme = await themeOf(palettes.baseline, "dark");
    await draw(
      <Drawer elevation={5} testID="nav">
        <Text>Item</Text>
      </Drawer>,
      palettes.baseline,
      "dark",
    );
    expect(flat(screen.getByTestId("nav")).backgroundColor).toBe(
      theme.colors.surfaceContainerHighest,
    );
  });
});
