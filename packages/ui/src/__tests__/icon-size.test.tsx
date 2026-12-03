import React from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import {
  Icon,
  ThemeProvider,
  colorRoleTokens,
  useTheme,
  type ColorRole,
  type IconSize,
  type Theme,
} from "../index";

// Icons take a named size from the theme as well as a plain number; the
// default stays 24. The colour roles are public so an app can paint like a
// control does.
describe("Icon size", () => {
  const sizeOf = async (size?: number | IconSize) => {
    const { getByTestId } = await render(
      <ThemeProvider>
        <Icon source="home" testID="icon" size={size} />
      </ThemeProvider>,
    );
    // An icon is hidden from screen readers, so the query has to look there.
    const node = getByTestId("icon", { includeHiddenElements: true });
    return StyleSheet.flatten(node.props.style).fontSize;
  };

  it("draws a named size from the theme", async () => {
    expect(await sizeOf("small")).toBe(16);
    expect(await sizeOf("medium")).toBe(20);
    expect(await sizeOf("large")).toBe(24);
    expect(await sizeOf("xlarge")).toBe(40);
  });

  it("draws a number as it is", async () => {
    expect(await sizeOf(18)).toBe(18);
  });

  it("defaults to 24", async () => {
    expect(await sizeOf()).toBe(24);
  });

  it("carries the scale on the theme", async () => {
    let theme!: Theme;
    const Probe = () => {
      theme = useTheme().theme;
      return null;
    };
    await render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(theme.iconSize).toEqual({
      small: 16,
      medium: 20,
      large: 24,
      xlarge: 40,
    });
  });
});

describe("colour roles", () => {
  it("reads a role's tokens from the theme", async () => {
    let theme!: Theme;
    const Probe = () => {
      theme = useTheme().theme;
      return null;
    };
    await render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    const role: ColorRole = "success";
    const tokens = colorRoleTokens(theme, role);
    expect(tokens.main).toBe(theme.colors.success);
    expect(tokens.onMain).toBe(theme.colors.onSuccess);
    expect(tokens.container).toBe(theme.colors.successContainer);
    expect(tokens.onContainer).toBe(theme.colors.onSuccessContainer);
  });
});
