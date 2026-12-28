import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import {
  Chip,
  NumberField,
  ScorePill,
  SpeedDial,
  ThemeProvider,
  Upload,
  ValueLegend,
  useTheme,
  type Theme,
} from "..";

type Node = {
  props: { style?: unknown; pointerEvents?: string };
  parent?: Node | null;
};

type Rendered = Awaited<ReturnType<typeof render>>;

let theme: Theme;
const Probe = () => {
  const current = useTheme().theme;
  useEffect(() => {
    theme = current;
  });
  return null;
};

const draw = (ui: React.ReactElement) =>
  render(
    <ThemeProvider>
      <Probe />
      {ui}
    </ThemeProvider>,
  );

const flat = (node: Node): Record<string, any> =>
  StyleSheet.flatten(node.props.style as never) ?? {};

/** Every style of a rendered tree, as flat objects. */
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

describe("Chip dot as a colour string", () => {
  it("draws a role's accent for a role and the string itself for a colour", async () => {
    const role = await draw(<Chip label="Role" dot="success" />);
    const colour = await draw(<Chip label="Colour" dot="#FFE0B2" />);
    const roundDots = (tree: { toJSON: () => unknown }) =>
      styles(tree).filter(
        (style) =>
          style.width === theme.spacing.s &&
          style.height === theme.spacing.s &&
          style.borderRadius === theme.spacing.s / 2,
      );
    expect(roundDots(role)).toHaveLength(1);
    expect(roundDots(role)[0].backgroundColor).not.toBe("#FFE0B2");
    expect(roundDots(colour)).toHaveLength(1);
    expect(roundDots(colour)[0].backgroundColor).toBe("#FFE0B2");
  });
});

describe("Chip showCheck", () => {
  it("draws the check of a selected chip by default and leaves it out with false", async () => {
    const withCheck = await draw(<Chip label="On" selected />);
    const without = await draw(<Chip label="On" selected showCheck={false} />);
    // A glyph is a hidden Text: the check is the only one a plain selected chip draws.
    const glyphs = (tree: Rendered) =>
      JSON.stringify(tree.toJSON()).split("importantForAccessibility").length -
      1;
    expect(glyphs(withCheck)).toBe(1);
    expect(glyphs(without)).toBe(0);
  });

  it("still tones a selected chip with no check", async () => {
    const plain = await draw(<Chip label="Plain" />);
    const selected = await draw(
      <Chip label="Sel" selected showCheck={false} count={3} />,
    );
    expect(selected.getByText("3")).toBeTruthy();
    expect(plain.queryByText("3")).toBeNull();
  });
});

describe("SpeedDial tone", () => {
  const actions = [
    {
      id: "a",
      label: "Act",
      icon: "plus" as const,
      onPress: jest.fn(),
      testID: "act",
    },
  ];

  it("fills the trigger with the primary colour for tone primary", async () => {
    const container = await draw(
      <SpeedDial actions={actions} mainIcon="plus" testID="dial" />,
    );
    const primary = await draw(
      <SpeedDial
        actions={actions}
        mainIcon="plus"
        tone="primary"
        testID="dial"
      />,
    );
    const fill = (tree: Rendered) =>
      flat(tree.getByTestId("dial") as unknown as Node).backgroundColor;
    expect(fill(primary)).toBe(theme.colors.primary);
    expect(fill(container)).not.toBe(theme.colors.primary);
  });

  it("lets a press through the closed action stack", async () => {
    const closed = await draw(
      <SpeedDial actions={actions} mainIcon="plus" testID="dial" />,
    );
    const stackOf = (tree: Rendered) => {
      let node = tree.getByTestId("act", {
        includeHiddenElements: true,
      }) as unknown as Node;
      while (node && node.props.pointerEvents === undefined) {
        node = node.parent as Node;
      }
      return node;
    };
    expect(stackOf(closed).props.pointerEvents).toBe("none");
    const open = await draw(
      <SpeedDial actions={actions} mainIcon="plus" defaultOpen testID="dial" />,
    );
    expect(stackOf(open).props.pointerEvents).toBe("auto");
  });
});

describe("Upload size large", () => {
  it("writes the prompt, the word between, the button in capitals and the hint", async () => {
    const { getByText, queryByText } = await draw(
      <Upload
        size="large"
        prompt="Drop the file"
        orLabel="or"
        browseLabel="Browse"
        hint="CSV, XLSX"
        onPick={async () => []}
      />,
    );
    expect(getByText("Drop the file")).toBeTruthy();
    expect(getByText("or")).toBeTruthy();
    expect(getByText("BROWSE")).toBeTruthy();
    expect(getByText("CSV, XLSX")).toBeTruthy();
    expect(queryByText("Browse")).toBeNull();
  });

  it("draws the roomier zone only when large, the default one unchanged", async () => {
    const large = await draw(<Upload size="large" onPick={async () => []} />);
    const plain = await draw(<Upload onPick={async () => []} />);
    const zone = (tree: Rendered) =>
      styles(tree).find(
        (style) =>
          style.borderStyle === "dashed" || style.borderStyle === "solid",
      );
    expect(zone(large)?.backgroundColor).toBe(theme.colors.surfaceContainerLow);
    expect(zone(large)?.paddingVertical).toBe(theme.spacing.xl);
    expect(zone(plain)?.backgroundColor).not.toBe(
      theme.colors.surfaceContainerLow,
    );
  });
});

describe("Chip countLook plain", () => {
  it("draws the count as bare text, faint until selected, in place of the pill", async () => {
    const off = await draw(<Chip label="Stage" count={4} countLook="plain" />);
    const on = await draw(
      <Chip label="Stage" count={4} countLook="plain" selected />,
    );
    const pill = await draw(<Chip label="Stage" count={4} />);
    const textOf = (tree: Rendered) =>
      flat(tree.getByText("4") as unknown as Node);
    expect(textOf(off).color).toBe(theme.colors.outline);
    expect(textOf(on).color).toBe(theme.colors.primary);
    expect(textOf(off).fontFamily).toBe(theme.typography.bodySmall.fontFamily);
    // The pill has a box around its number, the plain count none.
    const boxed = (tree: Rendered) =>
      styles(tree).filter(
        (style) =>
          style.height === theme.spacing.m &&
          style.borderRadius === theme.spacing.s,
      ).length;
    expect(boxed(pill)).toBe(1);
    expect(boxed(off)).toBe(0);
  });
});

describe("ScorePill versionBadge", () => {
  const band = { label: "High", color: "error" as const };

  it("puts the version in a box of its own, greyed when muted", async () => {
    const plain = await draw(
      <ScorePill size="sm" version="v4" score={89} band={band} />,
    );
    const badged = await draw(
      <ScorePill size="sm" version="v4" score={89} band={band} versionBadge />,
    );
    const muted = await draw(
      <ScorePill
        size="sm"
        version="v3"
        score={45}
        band={band}
        versionBadge
        versionMuted
      />,
    );
    const box = (tree: Rendered) =>
      styles(tree).find(
        (style) =>
          style.borderRadius === theme.spacing.xs && !!style.backgroundColor,
      );
    expect(box(plain)).toBeUndefined();
    expect(box(badged)?.backgroundColor).toBe(theme.colors.surface);
    expect(box(muted)?.backgroundColor).toBe(
      theme.colors.surfaceContainerHighest,
    );
    // The text of the version and the score are still both read.
    expect(badged.getByText("v4")).toBeTruthy();
    expect(badged.getByText("89")).toBeTruthy();
  });
});

describe("NumberField compact", () => {
  it("is a 28 px field with an 8 px corner and nothing under it", async () => {
    const compact = await draw(
      <NumberField
        value={3}
        onChange={() => undefined}
        stepper={false}
        compact
      />,
    );
    const dense = await draw(
      <NumberField
        value={3}
        onChange={() => undefined}
        stepper={false}
        density="dense"
      />,
    );
    const field = (tree: Rendered) =>
      styles(tree).find((style) => style.borderWidth === 1);
    expect(field(compact)?.height).toBe(theme.spacing.xl - theme.spacing.xs);
    expect(field(compact)?.borderRadius).toBe(theme.shape.small);
    expect(field(dense)?.height).toBe(40);
    const wrapper = (tree: Rendered) =>
      styles(tree).find((style) => style.width === 160);
    expect(wrapper(compact)?.marginBottom).toBe(0);
    expect(wrapper(dense)?.marginBottom).toBe(12);
  });
});

describe("ValueLegend small", () => {
  it("sets a column in the small text, the default unchanged", async () => {
    const rows = [{ color: "primary", label: "Label", value: "7" }];
    const small = await draw(<ValueLegend rows={rows} small />);
    const normal = await draw(<ValueLegend rows={rows} />);
    expect(flat(small.getByText("Label") as unknown as Node).fontSize).toBe(
      theme.typography.bodySmall.fontSize,
    );
    expect(flat(normal.getByText("Label") as unknown as Node).fontSize).toBe(
      theme.typography.bodyMedium.fontSize,
    );
  });
});
