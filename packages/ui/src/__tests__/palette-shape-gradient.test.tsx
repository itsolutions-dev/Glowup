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

const harness = async (
  palette: ThemePalette,
  mode: "light" | "dark" = "light",
) => {
  let theme!: Theme;
  const Probe = () => {
    theme = useTheme().theme;
    return null;
  };
  await render(
    <ThemeProvider initialPalette={palette} initialMode={mode}>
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
    expect(theme.gradient).toEqual({
      from: "#1D5A9D",
      to: "#61B340",
      on: "#FFFFFF",
    });
  });

  it("databeasy gradient has its own dark pair and content colour", async () => {
    const { theme } = await harness(palettes.databeasy, "dark");
    expect(theme.gradient).toEqual({
      from: "#5893D4",
      to: "#61B340",
      on: "#0A2540",
    });
  });

  it("baseline palette is unchanged", async () => {
    const { theme } = await harness(palettes.baseline);
    expect(theme.shape).toEqual(themeConfig.shape);
    expect(theme.gradient).toBeNull();
  });

  it("brand drawer item draws the gradient", async () => {
    const { theme } = await harness(palettes.databeasy);
    const { from, to, on } = theme.gradient!;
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
    expect(on).toBe("#FFFFFF");
  });

  it("brand drawer item in dark draws the dark pair with its own content colour", async () => {
    const { getByTestId, getByText } = await render(
      <ThemeProvider initialPalette={palettes.databeasy} initialMode="dark">
        <Drawer selectedStyle="brand">
          <DrawerItem label="Home" selected testID="item" />
        </Drawer>
      </ThemeProvider>,
    );
    const style = flat(getByTestId("item"));
    Object.entries(gradientStyle("#5893D4", "#61B340")).forEach(
      ([key, value]) => expect(style[key]).toBe(value),
    );
    expect(flat(getByText("Home")).color).toBe("#0A2540");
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
    const { from, to } = theme.gradient!;
    const { getByTestId, getByText } = await render(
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
    expect(flat(getByText("Save")).color).toBe("#FFFFFF");
  });

  it("brand filled button in dark draws the dark pair with its own content colour", async () => {
    const { getByTestId, getByText } = await render(
      <ThemeProvider initialPalette={palettes.databeasy} initialMode="dark">
        <Button brand testID="button">
          Save
        </Button>
      </ThemeProvider>,
    );
    const style = flat(getByTestId("button"));
    Object.entries(gradientStyle("#5893D4", "#61B340")).forEach(
      ([key, value]) => expect(style[key]).toBe(value),
    );
    expect(flat(getByText("Save")).color).toBe("#0A2540");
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
