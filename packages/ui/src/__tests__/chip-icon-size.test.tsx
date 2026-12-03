import React from "react";
import { render } from "@testing-library/react-native";
import { StyleSheet } from "react-native";
import { Chip, ThemeProvider, palettes, type ThemePalette } from "..";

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
