import React from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import {
  Button,
  Drawer,
  DrawerItem,
  ThemeProvider,
  gradientStyle as exportedGradientStyle,
  palettes,
  useTheme,
  type Theme,
  type ThemePalette,
} from "..";
import themeConfig from "../providers/theme.json";
import { gradientStyle } from "../providers/gradient";

const harness = async (palette: ThemePalette) => {
  let theme!: Theme;
  const Probe = () => {
    theme = useTheme().theme;
    return null;
  };
  await render(
    <ThemeProvider initialPalette={palette} initialMode="light">
      <Probe />
    </ThemeProvider>,
  );
  return { theme };
};

const flat = (node: { props: { style?: unknown } }) =>
  StyleSheet.flatten(node.props.style as never) as Record<string, unknown>;

describe("palette shape and gradient", () => {
  it("exports gradientStyle from the package index", () => {
    expect(exportedGradientStyle).toBe(gradientStyle);
  });

  it("databeasy palette rounds cards to 18 and keeps fields at 12", async () => {
    const { theme } = await harness(palettes.databeasy);
    expect(theme.shape.large).toBe(18);
    expect(theme.shape.medium).toBe(12);
    expect(theme.shape.small).toBe(themeConfig.shape.small);
    expect(theme.gradient).toEqual(["#1D5A9D", "#61B340"]);
  });

  it("baseline palette is unchanged", async () => {
    const { theme } = await harness(palettes.baseline);
    expect(theme.shape).toEqual(themeConfig.shape);
    expect(theme.gradient).toBeNull();
  });

  it("brand drawer item draws the gradient", async () => {
    const { theme } = await harness(palettes.databeasy);
    const [from, to] = theme.gradient!;
    const { getByTestId } = await render(
      <ThemeProvider initialPalette={palettes.databeasy} initialMode="light">
        <Drawer selectedStyle="brand">
          <DrawerItem label="Home" selected testID="item" />
        </Drawer>
      </ThemeProvider>,
    );
    const style = flat(getByTestId("item"));
    const expected = gradientStyle(from, to);
    Object.entries(expected).forEach(([key, value]) =>
      expect(style[key]).toBe(value),
    );
    expect(style.backgroundColor).not.toBe(theme.colors.secondaryContainer);
  });

  it("tonal drawer item keeps the container colour under a gradient palette", async () => {
    const { theme } = await harness(palettes.databeasy);
    const { getByTestId } = await render(
      <ThemeProvider initialPalette={palettes.databeasy} initialMode="light">
        <Drawer>
          <DrawerItem label="Home" selected testID="item" />
        </Drawer>
      </ThemeProvider>,
    );
    expect(flat(getByTestId("item")).backgroundColor).toBe(
      theme.colors.secondaryContainer,
    );
  });

  it("brand drawer item falls back to tonal without a gradient", async () => {
    const { theme } = await harness(palettes.baseline);
    const { getByTestId } = await render(
      <ThemeProvider initialPalette={palettes.baseline} initialMode="light">
        <Drawer selectedStyle="brand">
          <DrawerItem label="Home" selected testID="item" />
        </Drawer>
      </ThemeProvider>,
    );
    const style = flat(getByTestId("item"));
    expect(style.backgroundColor).toBe(theme.colors.secondaryContainer);
    expect(style.experimental_backgroundImage).toBeUndefined();
    expect(style.backgroundImage).toBeUndefined();
  });

  it("brand filled button draws the gradient", async () => {
    const { theme } = await harness(palettes.databeasy);
    const [from, to] = theme.gradient!;
    const { getByTestId } = await render(
      <ThemeProvider initialPalette={palettes.databeasy} initialMode="light">
        <Button brand testID="button">
          Save
        </Button>
      </ThemeProvider>,
    );
    const style = flat(getByTestId("button"));
    Object.entries(gradientStyle(from, to)).forEach(([key, value]) =>
      expect(style[key]).toBe(value),
    );
  });

  it("brand button falls back to primary without a gradient, and ignores other variants", async () => {
    const { theme } = await harness(palettes.baseline);
    const { getByTestId } = await render(
      <ThemeProvider initialPalette={palettes.baseline} initialMode="light">
        <Button brand testID="filled">
          Save
        </Button>
      </ThemeProvider>,
    );
    const style = flat(getByTestId("filled"));
    expect(style.backgroundColor).toBe(theme.colors.primary);
    expect(style.experimental_backgroundImage).toBeUndefined();

    const { getByTestId: other } = await render(
      <ThemeProvider initialPalette={palettes.databeasy} initialMode="light">
        <Button brand variant="outlined" testID="outlined">
          Save
        </Button>
      </ThemeProvider>,
    );
    const outlined = flat(other("outlined"));
    expect(outlined.experimental_backgroundImage).toBeUndefined();
    expect(outlined.backgroundImage).toBeUndefined();
  });
});
