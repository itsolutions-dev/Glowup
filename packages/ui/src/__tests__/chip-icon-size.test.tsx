import React from "react";
import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { Chip, ThemeProvider, palettes, useTheme, type ThemePalette } from "..";

const iconSizes = async (
  palette: ThemePalette,
  size: "small" | "medium" | "large",
) => {
  const view = await render(
    <ThemeProvider initialPalette={palette} initialMode="light">
      <Chip label="Open" icon="star" size={size} />
    </ThemeProvider>,
  );
  return view
    .getAllByText(/.+/, { includeHiddenElements: true })
    .filter((node) => node.props.accessibilityElementsHidden === true)
    .map((node) => StyleSheet.flatten(node.props.style).fontSize);
};

describe("Chip icon size", () => {
  it.each([
    ["small", 12],
    ["medium", 16],
    ["large", 20],
  ] as const)(
    "is the same under the baseline and Databeasy palettes (%s)",
    async (size, expected) => {
      expect(await iconSizes(palettes.baseline, size)).toEqual([expected]);
      expect(await iconSizes(palettes.databeasy, size)).toEqual([expected]);
    },
  );
});

describe("Chip label on a colour role", () => {
  it("reads in the colour that sits on the filled role, not in the accent it is painted with", async () => {
    let onInfo = "";
    const Probe = () => {
      onInfo = useTheme().theme.colors.onInfo;
      return null;
    };
    const view = await render(
      <ThemeProvider initialMode="light">
        <Probe />
        <Chip label="Sent" color="info" />
        <Chip label="Plain" />
      </ThemeProvider>,
    );
    const color = (label: string) =>
      StyleSheet.flatten(view.getByText(label).props.style).color;
    expect(color("Sent")).toBe(onInfo);
    expect(color("Plain")).not.toBe(onInfo);
  });

  it("draws the label of a tonal role chip in its container's on-colour and an outlined one in the role", async () => {
    let theme: ReturnType<typeof useTheme>["theme"];
    const Probe = () => {
      theme = useTheme().theme;
      return null;
    };
    const view = await render(
      <ThemeProvider initialMode="light">
        <Probe />
        <Chip label="Tonal" color="warning" variant="tonal" />
        <Chip label="Outlined" color="success" variant="outlined" />
      </ThemeProvider>,
    );
    const color = (label: string) =>
      StyleSheet.flatten(view.getByText(label).props.style).color;
    expect(color("Tonal")).toBe(theme!.colors.onWarningContainer);
    expect(color("Outlined")).toBe(theme!.colors.success);
  });

  it("takes labelStyle on the label", async () => {
    const view = await render(
      <ThemeProvider>
        <Chip label="Tag" size="xs" labelStyle={{ fontSize: 9 }} />
      </ThemeProvider>,
    );
    expect(StyleSheet.flatten(view.getByText("Tag").props.style).fontSize).toBe(
      9,
    );
  });
});

describe("Chip fullWidth", () => {
  it("takes the whole width of its place, and the label ends in an ellipsis", async () => {
    const view = await render(
      <ThemeProvider initialPalette={palettes.databeasy} initialMode="light">
        <Chip label="Qualificazione" fullWidth testID="c" />
      </ThemeProvider>,
    );
    const label = view.getByText("Qualificazione");
    expect(label.props.numberOfLines).toBe(1);
    const full: Record<string, unknown>[] = [];
    const walk = (node: any) => {
      if (!node || typeof node === "string") return;
      if (Array.isArray(node)) return node.forEach(walk);
      const style = StyleSheet.flatten(node.props.style) ?? {};
      if (style.width === "100%") full.push(style);
      node.children?.forEach(walk);
    };
    walk(view.toJSON());
    expect(full).toEqual([
      expect.objectContaining({ marginLeft: 0, marginRight: 0 }),
    ]);
  });
});
