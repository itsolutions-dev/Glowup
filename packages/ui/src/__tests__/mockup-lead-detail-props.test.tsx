import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { mix, rgba } from "polished";
import { fireEvent, render, within } from "@testing-library/react-native";
import {
  Banner,
  ButtonGroup,
  Chip,
  PageHeader,
  RepeatableRows,
  ScorePill,
  SegmentedProgress,
  Slider,
  StagePath,
  StateMatrix,
  StateMatrixLegend,
  Tabs,
  ThemeProvider,
  ValueLegend,
  useTheme,
  type Theme,
} from "..";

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

const withBackground = (tree: { toJSON: () => unknown }, colour: string) =>
  styles(tree).filter((style) => style.backgroundColor === colour);

describe("Banner success and tone solid", () => {
  it("tints a success banner with the success container, as the other types", async () => {
    const tree = await draw(<Banner visible type="success" message="Done" />);
    expect(withBackground(tree, theme.colors.successContainer)).toHaveLength(1);
    expect(withBackground(tree, theme.colors.success)).toHaveLength(0);
  });

  it("fills a solid banner with the type's own colour and the text that reads on it", async () => {
    const soft = await draw(<Banner visible type="error" message="Out" />);
    const solid = await draw(
      <Banner visible type="error" tone="solid" message="Out" />,
    );
    expect(withBackground(soft, theme.colors.errorContainer)).toHaveLength(1);
    expect(withBackground(solid, theme.colors.error)).toHaveLength(1);
    expect(withBackground(solid, theme.colors.errorContainer)).toHaveLength(0);
    expect(
      styles(solid).some((style) => style.color === theme.colors.onError),
    ).toBe(true);
  });

  it("puts the actions of a solid banner on the message's row and presses them", async () => {
    const onPress = jest.fn();
    const tree = await draw(
      <Banner
        visible
        type="success"
        tone="solid"
        message="Converted"
        actions={[{ label: "Open it", onPress }]}
      />,
    );
    fireEvent.press(tree.getByLabelText("Open it"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("leaves the default type tinted even when solid is asked", async () => {
    const tree = await draw(<Banner visible tone="solid" message="Plain" />);
    expect(withBackground(tree, theme.colors.surfaceContainerLow)).toHaveLength(
      1,
    );
  });
});

describe("ButtonGroup xxs, neutral and option colour", () => {
  const options = [
    { value: "si", label: "sì", color: "success" as const },
    { value: "no", label: "no", color: "error" as const },
  ];

  it("is 24 px high at xxs, the default sizes unchanged", async () => {
    const small = await draw(
      <ButtonGroup
        type="segmented"
        size="xxs"
        options={options}
        value=""
        onValueChange={jest.fn()}
      />,
    );
    const regular = await draw(
      <ButtonGroup
        type="segmented"
        size="s"
        options={options}
        value=""
        onValueChange={jest.fn()}
      />,
    );
    expect(styles(small).some((style) => style.height === 24)).toBe(true);
    expect(styles(regular).some((style) => style.height === 40)).toBe(true);
    expect(styles(regular).some((style) => style.height === 24)).toBe(false);
  });

  it("keeps the 48 px minimum width of an option at every size but xxs", async () => {
    const minimum = async (size: "xxs" | "xs" | "s" | "m") => {
      const tree = await draw(
        <ButtonGroup
          type="segmented"
          size={size}
          options={options}
          value=""
          onValueChange={jest.fn()}
        />,
      );
      const heights = { xxs: 24, xs: 32, s: 40, m: 56 };
      return styles(tree)
        .filter(
          (style) => style.height === heights[size] && "minWidth" in style,
        )
        .map((style) => style.minWidth);
    };
    expect(await minimum("xxs")).toEqual([0, 0]);
    for (const size of ["xs", "s", "m"] as const) {
      expect(await minimum(size)).toEqual([48, 48]);
    }
  });

  it("sets the picked label of an xxs group in the medium weight and the others regular", async () => {
    const tree = await draw(
      <ButtonGroup
        type="segmented"
        size="xxs"
        options={options}
        value="si"
        onValueChange={jest.fn()}
      />,
    );
    const family = (text: string) =>
      StyleSheet.flatten(tree.getByText(text).props.style).fontFamily;
    expect(family("sì")).toBe(theme.typography.labelMedium.fontFamily);
    expect(family("no")).toBe(theme.typography.bodySmall.fontFamily);
  });

  it("draws a neutral segmented track in the outline colour", async () => {
    const primary = await draw(
      <ButtonGroup
        type="segmented"
        options={options}
        value=""
        onValueChange={jest.fn()}
      />,
    );
    const neutral = await draw(
      <ButtonGroup
        type="segmented"
        tone="neutral"
        options={options}
        value=""
        onValueChange={jest.fn()}
      />,
    );
    const bordered = (tree: { toJSON: () => unknown }, colour: string) =>
      styles(tree).filter(
        (style) => style.borderWidth === 1 && style.borderColor === colour,
      );
    expect(bordered(primary, theme.colors.primary)).toHaveLength(1);
    expect(bordered(neutral, theme.colors.outline)).toHaveLength(1);
    expect(bordered(neutral, theme.colors.primary)).toHaveLength(0);
  });

  it("fills the picked option with its own role, primary when it has none", async () => {
    const own = await draw(
      <ButtonGroup
        type="segmented"
        options={options}
        value="si"
        onValueChange={jest.fn()}
      />,
    );
    const plain = await draw(
      <ButtonGroup
        type="segmented"
        options={[{ value: "si", label: "sì" }]}
        value="si"
        onValueChange={jest.fn()}
      />,
    );
    expect(withBackground(own, theme.colors.success).length).toBeGreaterThan(0);
    expect(withBackground(own, theme.colors.primary)).toHaveLength(0);
    expect(withBackground(plain, theme.colors.primary).length).toBeGreaterThan(
      0,
    );
  });
});

describe("StateMatrix soft", () => {
  const states = [
    {
      key: "si",
      color: "success" as const,
      icon: "check" as const,
      label: "given",
    },
  ];
  const matrix = (variant?: "soft") => (
    <StateMatrix
      variant={variant}
      rows={[{ key: "mail", label: "Email" }]}
      columns={[{ key: "mkt", label: "Marketing", caption: "consent" }]}
      states={states}
      value={() => "si"}
      onCell={jest.fn()}
    />
  );

  it("draws 40 px cells with a 12 px corner, the default 36 px unchanged", async () => {
    const soft = await draw(matrix("soft"));
    const regular = await draw(matrix());
    const cell = (tree: { toJSON: () => unknown }, height: number) =>
      styles(tree).filter((style) => style.minHeight === height);
    expect(cell(soft, 40).length).toBeGreaterThan(0);
    expect(
      cell(soft, 40).some((style) => style.borderRadius === theme.shape.medium),
    ).toBe(true);
    expect(cell(regular, 36).length).toBeGreaterThan(0);
    expect(cell(regular, 40)).toHaveLength(0);
  });

  it("fills a soft cell with a light tint of its colour, the default with the tone's container", async () => {
    const soft = await draw(matrix("soft"));
    const regular = await draw(matrix());
    expect(withBackground(soft, rgba(theme.colors.success, 0.14))).toHaveLength(
      1,
    );
    expect(
      withBackground(regular, rgba(theme.colors.success, 0.14)),
    ).toHaveLength(0);
  });

  it("draws the column names in spaced capitals only when soft", async () => {
    const soft = await draw(matrix("soft"));
    const regular = await draw(matrix());
    const spaced = (tree: { toJSON: () => unknown }) =>
      styles(tree).filter((style) => style.textTransform === "uppercase");
    expect(spaced(soft).length).toBeGreaterThan(0);
    expect(spaced(regular)).toHaveLength(0);
  });
});

describe("StateMatrix soft fill", () => {
  const matrix = (fill?: string, variant?: "soft") => (
    <StateMatrix
      variant={variant}
      rows={[{ key: "mail", label: "Email" }]}
      columns={[{ key: "mkt", label: "Marketing" }]}
      states={[
        {
          key: "si",
          color: "success",
          icon: "check",
          label: "given",
          fill,
        },
      ]}
      value={() => "si"}
      onCell={jest.fn()}
    />
  );

  it("fills a soft cell with the colour given as it is, in place of the 14% tint; a default cell ignores it", async () => {
    const given = "rgba(108, 218, 149, 0.18)";
    expect(
      withBackground(await draw(matrix(given, "soft")), given),
    ).toHaveLength(1);
    expect(
      withBackground(
        await draw(matrix(given, "soft")),
        rgba(theme.colors.success, 0.14),
      ),
    ).toHaveLength(0);
    expect(withBackground(await draw(matrix(given)), given)).toHaveLength(0);
  });
});

describe("StateMatrix soft caption", () => {
  const matrix = (variant?: "soft") => (
    <StateMatrix
      variant={variant}
      rows={[{ key: "mail", label: "Email" }]}
      columns={[{ key: "mkt", label: "Marketing", caption: "consent" }]}
      states={[{ key: "si", color: "success", icon: "check", label: "given" }]}
      value={() => "si"}
      onCell={jest.fn()}
    />
  );

  it("sets the column caption in the regular weight when soft, the medium label otherwise", async () => {
    const family = (tree: Awaited<ReturnType<typeof draw>>) =>
      StyleSheet.flatten(tree.getByText("consent").props.style).fontFamily;
    expect(family(await draw(matrix("soft")))).toBe(
      theme.typography.bodySmall.fontFamily,
    );
    expect(family(await draw(matrix()))).toBe(
      theme.typography.labelSmall.fontFamily,
    );
  });
});

describe("StateMatrixLegend", () => {
  it("names each state and the lock", async () => {
    const tree = await draw(
      <StateMatrixLegend
        variant="soft"
        lockedLabel="always lawful"
        states={[
          { key: "si", color: "success", icon: "check", label: "given" },
          { key: "no", color: "error", icon: "close", label: "withdrawn" },
        ]}
      />,
    );
    expect(tree.getByText("given")).toBeTruthy();
    expect(tree.getByText("withdrawn")).toBeTruthy();
    expect(tree.getByText("always lawful")).toBeTruthy();
  });

  it("leaves the lock out without a label", async () => {
    const tree = await draw(
      <StateMatrixLegend
        states={[
          { key: "si", color: "success", icon: "check", label: "given" },
        ]}
      />,
    );
    expect(tree.queryByText("always lawful")).toBeNull();
  });
});

describe("SegmentedProgress segments", () => {
  it("paints each segment by its place and leaves the rest to do, the default unchanged", async () => {
    const own = await draw(
      <SegmentedProgress
        total={3}
        filled={0}
        segments={["success", undefined, "error"]}
      />,
    );
    const plain = await draw(<SegmentedProgress total={3} filled={1} />);
    expect(withBackground(own, theme.colors.success)).toHaveLength(1);
    expect(withBackground(own, theme.colors.error)).toHaveLength(1);
    expect(
      withBackground(own, theme.colors.surfaceContainerHighest),
    ).toHaveLength(1);
    expect(withBackground(plain, theme.colors.primary)).toHaveLength(1);
  });

  it("is as high as asked, 4 px otherwise", async () => {
    const thick = await draw(
      <SegmentedProgress total={2} filled={1} thickness={7} />,
    );
    const thin = await draw(<SegmentedProgress total={2} filled={1} />);
    expect(styles(thick).filter((style) => style.height === 7)).toHaveLength(2);
    expect(
      styles(thin).filter((style) => style.height === theme.spacing.xs),
    ).toHaveLength(2);
  });
});

describe("ValueLegend labelColor", () => {
  it("tints a label with its own colour, onSurface otherwise", async () => {
    const tree = await draw(
      <ValueLegend
        rows={[
          { color: "success", label: "Own", value: "1", labelColor: "error" },
          { color: "success", label: "Plain", value: "2" },
        ]}
      />,
    );
    const colourOf = (text: string) =>
      StyleSheet.flatten(tree.getByText(text).props.style).color;
    expect(colourOf("Own")).toBe(theme.colors.error);
    expect(colourOf("Plain")).toBe(theme.colors.onSurface);
  });
});

describe("PageHeader statusPlacement block", () => {
  const head = (placement?: "block") => (
    <PageHeader
      variant="card"
      title="Cantina Bianchi"
      subtitle="below"
      status={<Chip label="Qualified" />}
      tags={<Chip label="Score 89" />}
      statusPlacement={placement}
    />
  );
  // The row the title is drawn on: its parent.
  const titleRow = (tree: Awaited<ReturnType<typeof draw>>) =>
    tree.getByTestId("page-title").parent!.parent!;

  it("draws the status and the tags on the title's row by default", async () => {
    const tree = await draw(head());
    const row = within(titleRow(tree));
    expect(row.getByText("Qualified")).toBeTruthy();
    expect(row.getByText("Score 89")).toBeTruthy();
  });

  it("draws them after the heading, off the title's row, with block", async () => {
    const tree = await draw(head("block"));
    const row = within(titleRow(tree));
    expect(row.queryByText("Qualified")).toBeNull();
    expect(row.queryByText("Score 89")).toBeNull();
    expect(tree.getByText("Qualified")).toBeTruthy();
    expect(tree.getByText("Score 89")).toBeTruthy();
  });

  // The element that sizes the heading: the first ancestor of the title that sets a flexGrow.
  const headingGrow = (tree: Awaited<ReturnType<typeof draw>>) => {
    let node: any = tree.getByTestId("page-title").parent;
    while (node) {
      const style: Record<string, any> =
        StyleSheet.flatten(node.props?.style as never) ?? {};
      if ("flexGrow" in style) return style.flexGrow;
      node = node.parent;
    }
    return undefined;
  };

  it("keeps the heading to its text with block, so the status sits next to the title, and lets it grow otherwise", async () => {
    expect(headingGrow(await draw(head("block")))).toBe(0);
    expect(headingGrow(await draw(head()))).toBe(1);
  });
});

describe("Slider look soft", () => {
  const slider = (look?: "soft") => (
    <Slider
      value={20}
      max={40}
      color="success"
      valueLabel="always"
      look={look}
      onValueChange={jest.fn()}
    />
  );

  it("fills a thicker track with the role's container deepened towards its colour, and rings a thinner white thumb in it, the default unchanged", async () => {
    const fill = mix(0.65, theme.colors.successContainer, theme.colors.success);
    const soft = await draw(slider("soft"));
    const plain = await draw(slider());
    expect(withBackground(soft, fill).length).toBeGreaterThan(0);
    expect(withBackground(soft, theme.colors.success)).toHaveLength(0);
    expect(
      styles(soft).some(
        (style) =>
          style.backgroundColor === theme.colors.surface &&
          style.borderWidth === 2 &&
          style.borderColor === fill &&
          style.width === 16,
      ),
    ).toBe(true);
    expect(
      styles(soft).filter((style) => style.height === 8).length,
    ).toBeGreaterThan(1);
    expect(withBackground(plain, theme.colors.success).length).toBeGreaterThan(
      0,
    );
    expect(withBackground(plain, fill)).toHaveLength(0);
    expect(styles(plain).some((style) => style.borderWidth === 2)).toBe(false);
    expect(styles(plain).some((style) => style.height === 8)).toBe(false);
  });

  it("draws the value in a drop tinted the same way and a dark number, the default bubble dark", async () => {
    const soft = await draw(slider("soft"));
    const plain = await draw(slider());
    const bubble = (tree: Awaited<ReturnType<typeof draw>>) =>
      StyleSheet.flatten(tree.getByText("20").parent!.props.style);
    // The drop is a turned shape behind the number.
    const shape = StyleSheet.flatten(
      (soft.getByText("20").parent!.children[0] as any).props.style,
    );
    expect(shape.backgroundColor).toBe(
      mix(0.65, theme.colors.successContainer, theme.colors.success),
    );
    expect(shape.transform).toEqual([{ rotate: "45deg" }]);
    // Neither the number nor its box is turned: it was drawn crooked.
    expect(bubble(soft).transform).toBeUndefined();
    expect(
      StyleSheet.flatten(soft.getByText("20").props.style).transform,
    ).toBeUndefined();
    expect(bubble(soft).width).toBe(24);
    expect(
      StyleSheet.flatten(soft.getByText("20").parent!.parent!.props.style).top,
    ).toBe(-28);
    expect(StyleSheet.flatten(soft.getByText("20").props.style).color).toBe(
      theme.colors.onSurface,
    );
    expect(bubble(plain).backgroundColor).toBe(theme.colors.onSurface);
  });
});

describe("ValueLegend dotShape", () => {
  const legend = (dotShape?: "square") => (
    <ValueLegend
      dotShape={dotShape}
      rows={[{ color: "error", label: "High", value: "25" }]}
    />
  );

  it("draws the mark as a softened square when asked, a round dot otherwise", async () => {
    const mark = (tree: { toJSON: () => unknown }) =>
      styles(tree).find(
        (style) => style.backgroundColor === theme.colors.error,
      )!;
    expect(mark(await draw(legend("square"))).borderRadius).toBe(2);
    expect(mark(await draw(legend())).borderRadius).toBe(theme.spacing.s / 2);
  });
});

describe("PageHeader backColor", () => {
  it("draws the back control in the role asked for, neutral otherwise", async () => {
    const head = (backColor?: "primary") => (
      <PageHeader
        variant="card"
        title="Lead"
        onBack={jest.fn()}
        backColor={backColor}
      />
    );
    const coloured = await draw(head("primary"));
    const plain = await draw(head());
    const primary = (tree: { toJSON: () => unknown }) =>
      styles(tree).filter((style) => style.color === theme.colors.primary);
    expect(primary(coloured).length).toBeGreaterThan(0);
    expect(primary(plain)).toHaveLength(0);
  });
});

describe("ScorePill lg", () => {
  it("draws the score in the band's own colour, as the band's name", async () => {
    const tree = await draw(
      <ScorePill
        score={89}
        size="lg"
        band={{ label: "High", color: "error" }}
      />,
    );
    const colour = (text: string) =>
      StyleSheet.flatten(tree.getByText(text).props.style).color;
    expect(colour("89")).toBe(theme.colors.error);
    expect(colour("High")).toBe(theme.colors.error);
  });
});

describe("StagePath quiet", () => {
  const stages = [
    { label: "New", color: "primary" as const },
    { label: "Met", color: "success" as const },
    { label: "Won", color: "warning" as const },
  ];
  const path = (look?: "quiet") => (
    <StagePath stages={stages} current={1} look={look} />
  );
  const labelStyle = (tree: Awaited<ReturnType<typeof draw>>, text: string) =>
    StyleSheet.flatten(tree.getByText(text).props.style);

  it("draws slim segments 4 px apart, the default unchanged", async () => {
    const quiet = await draw(path("quiet"));
    const plain = await draw(path());
    expect(styles(quiet).some((style) => style.height === 28)).toBe(true);
    expect(styles(quiet).some((style) => style.gap === 4)).toBe(true);
    expect(styles(plain).some((style) => style.height === 28)).toBe(false);
    expect(styles(plain).some((style) => style.height === 32)).toBe(true);
  });

  it("sets only the current stage in the medium weight, with a dark dot, the passed ones regular", async () => {
    const quiet = await draw(path("quiet"));
    const plain = await draw(path());
    expect(labelStyle(quiet, "Met").fontFamily).toBe(
      theme.typography.labelMedium.fontFamily,
    );
    expect(labelStyle(quiet, "New").fontFamily).toBe(
      theme.typography.bodySmall.fontFamily,
    );
    expect(labelStyle(quiet, "Met").color).toBe(theme.colors.onSurface);
    expect(labelStyle(quiet, "New").color).toBe(theme.colors.onSurfaceVariant);
    expect(labelStyle(quiet, "Won").color).toBe(theme.colors.outlineVariant);
    expect(withBackground(quiet, theme.colors.onSurface).length).toBe(1);
    // The default: the passed stage is medium too.
    expect(labelStyle(plain, "New").fontFamily).toBe(
      theme.typography.labelMedium.fontFamily,
    );
  });
});

describe("RepeatableRows removable", () => {
  const rows = (removable?: (row: string, index: number) => boolean) => (
    <RepeatableRows
      rows={["a", "b", "c"]}
      renderRow={(row) => <Chip label={row} />}
      onAdd={jest.fn()}
      onRemove={jest.fn()}
      addLabel="Add"
      removeLabel="Remove"
      removable={removable}
    />
  );

  it("leaves out the remove button of a row that cannot be taken out, every row has one otherwise", async () => {
    const all = await draw(rows());
    const some = await draw(rows((_row, index) => index > 0));
    expect(all.getAllByLabelText("Remove")).toHaveLength(3);
    expect(some.getAllByLabelText("Remove")).toHaveLength(2);
  });
});

describe("Tabs badgeColor", () => {
  const bar = (badgeColor?: "success") => (
    <Tabs
      tabs={[
        { label: "One", key: "one", badge: 5, badgeColor },
        { label: "Two", key: "two" },
      ]}
      activeKey="two"
      onChange={jest.fn()}
    />
  );

  it("tints the badge in the role's container whether its tab is active or not, neutral otherwise", async () => {
    const coloured = await draw(bar("success"));
    const plain = await draw(bar());
    expect(
      withBackground(coloured, theme.colors.successContainer),
    ).toHaveLength(1);
    expect(StyleSheet.flatten(coloured.getByText("5").props.style).color).toBe(
      theme.colors.onSuccessContainer,
    );
    expect(withBackground(plain, theme.colors.successContainer)).toHaveLength(
      0,
    );
    expect(
      withBackground(plain, theme.colors.surfaceContainerHighest).length,
    ).toBeGreaterThan(0);
  });
});

describe("Chip toneOpacity", () => {
  it("draws the tone container at the given opacity, the label keeping its colour", async () => {
    const pale = await draw(
      <Chip size="xs" tone="success" toneOpacity={0.5} label="consenso" />,
    );
    const full = await draw(<Chip size="xs" tone="success" label="consenso" />);
    expect(
      withBackground(pale, rgba(theme.colors.successContainer, 0.5)),
    ).toHaveLength(1);
    expect(withBackground(pale, theme.colors.successContainer)).toHaveLength(0);
    expect(withBackground(full, theme.colors.successContainer)).toHaveLength(1);
    expect(
      StyleSheet.flatten(pale.getByText("consenso").props.style).color,
    ).toBe(theme.colors.onSuccessContainer);
  });
});
