import React from "react";
import { StyleSheet, Text } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import {
  Chip,
  ChoiceCard,
  ChoiceCardGroup,
  Menu,
  Select,
  StatusTile,
  ThemeProvider,
  WeekdayPicker,
  palettes,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

type Node = { props: Record<string, any> };
const colours = palettes.baseline.light;

const flat = (node: Node) =>
  (StyleSheet.flatten(node.props.style as never) ?? {}) as Record<string, any>;

// Every style found in the rendered tree, in document order.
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

describe("Menu item iconTone", () => {
  const iconColour = (view: Awaited<ReturnType<typeof draw>>) => {
    const icons = view
      .getAllByText(/.+/, { includeHiddenElements: true })
      .filter((node) => node.props.accessibilityElementsHidden === true);
    return flat(icons[0] as unknown as Node).color;
  };
  const menu = (item: Record<string, unknown>) => (
    <Menu
      visible
      anchor={<Text>Anchor</Text>}
      onClose={() => {}}
      items={[{ id: "a", label: "Alpha", icon: "circle", ...item }]}
    />
  );

  it("paints the icon in the role's colour and leaves the label alone", async () => {
    const view = await draw(menu({ iconTone: "success" }));
    expect(iconColour(view)).toBe(colours.success);
    expect(flat(view.getByText("Alpha") as unknown as Node).color).toBe(
      colours.onSurface,
    );
  });

  it("is ignored without it, and by a destructive item", async () => {
    expect(iconColour(await draw(menu({})))).toBe(colours.onSurfaceVariant);
    expect(
      iconColour(await draw(menu({ iconTone: "success", destructive: true }))),
    ).toBe(colours.error);
  });
});

describe("Select option dot", () => {
  const dots = (root: { toJSON: () => unknown }) =>
    styles(root).filter(
      (style) =>
        style.width === 8 && style.height === 8 && style.borderRadius === 4,
    );

  it("draws a dot in the option's role before the label on the closed field", async () => {
    const view = await draw(
      <Select
        label="Stage"
        value="a"
        options={[{ label: "Alpha", value: "a", dot: "success" }]}
      />,
    );
    const found = dots(view);
    expect(found).toHaveLength(1);
    expect(found[0].backgroundColor).toBe(colours.success);
  });

  it("draws none for an option without it", async () => {
    const view = await draw(
      <Select
        label="Stage"
        value="a"
        options={[{ label: "Alpha", value: "a" }]}
      />,
    );
    expect(dots(view)).toHaveLength(0);
  });
});

describe("ChoiceCard onDisabledPress", () => {
  it("reports the press of a disabled card without choosing it", async () => {
    const onDisabledPress = jest.fn();
    const onChange = jest.fn();
    const view = await draw(
      <ChoiceCardGroup value="a" onChange={onChange}>
        <ChoiceCard title="Alpha" value="a" />
        <ChoiceCard
          title="Beta"
          value="b"
          disabled
          onDisabledPress={onDisabledPress}
        />
      </ChoiceCardGroup>,
    );
    await fireEvent.press(view.getByLabelText("Beta"));
    expect(onDisabledPress).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });

  it("stays dead without it", async () => {
    const onChange = jest.fn();
    const view = await draw(
      <ChoiceCardGroup value="a" onChange={onChange}>
        <ChoiceCard title="Alpha" value="a" />
        <ChoiceCard title="Beta" value="b" disabled />
      </ChoiceCardGroup>,
    );
    await fireEvent.press(view.getByLabelText("Beta"));
    expect(onChange).not.toHaveBeenCalled();
    expect(
      (view.getByLabelText("Beta") as unknown as Node).props.accessibilityState,
    ).toMatchObject({ disabled: true });
  });
});

describe("Chip note", () => {
  it("draws the note after the label, fainter than it", async () => {
    const view = await draw(<Chip label="Sara" note="Responsabile" />);
    expect(view.getByText("Sara")).toBeTruthy();
    const note = flat(view.getByText("Responsabile") as unknown as Node);
    expect(note.opacity).toBe(0.7);
  });

  it("draws nothing without it, and nothing at the smallest size", async () => {
    const plain = await draw(<Chip label="Sara" />);
    expect(plain.queryByText("Responsabile")).toBeNull();
    const xs = await draw(<Chip label="Sara" size="xs" note="Responsabile" />);
    expect(xs.queryByText("Responsabile")).toBeNull();
  });
});

describe("WeekdayPicker compact", () => {
  const circles = (root: { toJSON: () => unknown }) =>
    styles(root).filter((style) => style.borderRadius === style.width / 2);

  it("draws smaller circles than the default", async () => {
    const full = await draw(<WeekdayPicker value={[]} onChange={() => {}} />);
    const compact = await draw(
      <WeekdayPicker value={[]} onChange={() => {}} compact />,
    );
    const size = (root: { toJSON: () => unknown }) => circles(root)[0].width;
    expect(size(compact)).toBe(28);
    expect(size(full)).toBeGreaterThan(size(compact));
  });

  it("draws a disabled day in the outline colours, not faded, only when compact", async () => {
    const compact = await draw(
      <WeekdayPicker value={[]} onChange={() => {}} compact disabled />,
    );
    const first = circles(compact)[0];
    expect(first.borderColor).toBe(colours.outlineVariant);
    expect(first.opacity).toBeUndefined();
    const full = await draw(
      <WeekdayPicker value={[]} onChange={() => {}} disabled />,
    );
    expect(circles(full)[0].opacity).toBe(0.38);
  });
});

describe("StatusTile compact, onPress, selected, brand", () => {
  const tile = (extra: Record<string, unknown> = {}) => (
    <StatusTile
      testID="tile"
      accent="success"
      title="Clienti"
      status={{ label: "In salute", tone: "success" }}
      count="12"
      unit="record"
      action={{ label: "Sincronizza", onPress: () => {} }}
      {...extra}
    />
  );
  const titleStyle = (view: Awaited<ReturnType<typeof draw>>) =>
    flat(view.getByText("Clienti") as unknown as Node);

  it("sets the title and the number in the smaller type when compact", async () => {
    const full = await draw(tile());
    const compact = await draw(tile({ look: "compact" }));
    expect(titleStyle(compact).fontSize).toBeLessThan(
      titleStyle(full).fontSize,
    );
    const count = (view: Awaited<ReturnType<typeof draw>>) =>
      flat(view.getByText("12") as unknown as Node).fontSize;
    expect(count(compact)).toBeLessThan(count(full));
  });

  it("tints the compact state chip, or paints it in the role with solid, and runs a compact tile to its edges", async () => {
    const fills = (view: Awaited<ReturnType<typeof draw>>) =>
      styles(view).map((style) => style.backgroundColor);
    const tinted = await draw(
      tile({ look: "compact", status: { label: "In salute", tone: "error" } }),
    );
    const solid = await draw(
      tile({
        look: "compact",
        status: { label: "In salute", tone: "error", solid: true },
      }),
    );
    expect(fills(solid)).toContain(colours.error);
    expect(fills(tinted)).not.toContain(colours.error);
    expect(fills(tinted)).toContain(colours.errorContainer);
    const paper = (view: Awaited<ReturnType<typeof draw>>) =>
      flat(view.getByTestId("tile") as unknown as Node);
    expect(paper(tinted).padding).toBe(0);
    const action = (view: Awaited<ReturnType<typeof draw>>) =>
      flat(view.getByTestId("tile-action") as unknown as Node);
    expect(action(tinted).margin).toBe(0);
    expect(action(await draw(tile())).margin).toBeUndefined();
    expect(paper(await draw(tile())).padding).not.toBe(0);
  });

  it("ignores status.solid in the default look, which stays tinted", async () => {
    const fills = (view: Awaited<ReturnType<typeof draw>>) =>
      styles(view).map((style) => style.backgroundColor);
    const view = await draw(
      tile({ status: { label: "In salute", tone: "error", solid: true } }),
    );
    expect(fills(view)).toContain(colours.errorContainer);
    expect(fills(view)).not.toContain(colours.error);
  });

  it("makes the tile pressable only with onPress", async () => {
    const onPress = jest.fn();
    const view = await draw(tile({ onPress }));
    await fireEvent.press(view.getByLabelText("Clienti"));
    expect(onPress).toHaveBeenCalledTimes(1);
    const plain = await draw(tile());
    expect(plain.queryByLabelText("Clienti")).toBeNull();
  });

  it("outlines the picked tile in the primary colour, and no other", async () => {
    const view = await draw(tile({ selected: true }));
    const outline = flat(
      view.getByTestId("tile-selected", {
        includeHiddenElements: true,
      }) as unknown as Node,
    );
    expect(outline.borderWidth).toBe(2);
    expect(outline.borderColor).toBe(colours.primary);
    const plain = await draw(tile());
    expect(
      plain.queryByTestId("tile-selected", { includeHiddenElements: true }),
    ).toBeNull();
  });

  it("draws the action in the palette gradient only when asked", async () => {
    const onBrand = (brand: boolean) =>
      render(
        <ThemeProvider initialPalette={palettes.databeasy} initialMode="light">
          {tile({ action: { label: "Sincronizza", onPress: () => {}, brand } })}
        </ThemeProvider>,
      );
    const gradient = async (brand: boolean) => {
      const view = await onBrand(brand);
      return styles(view).some((style) => {
        const image =
          style.experimental_backgroundImage ?? style.backgroundImage;
        return !!image;
      });
    };
    expect(await gradient(true)).toBe(true);
    expect(await gradient(false)).toBe(false);
  });
});
