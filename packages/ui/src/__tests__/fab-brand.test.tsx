import React from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { FAB, ThemeProvider, palettes } from "..";
import { gradientStyle } from "../providers/gradient";

const frame = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

const flat = (node: { props: { style?: unknown } }) =>
  StyleSheet.flatten(node.props.style as never) as Record<string, unknown>;

const draw = (palette: keyof typeof palettes, tone: "primary" | "brand") =>
  render(
    <SafeAreaProvider initialMetrics={frame}>
      <ThemeProvider initialPalette={palettes[palette]} initialMode="light">
        <FAB
          variant="extended"
          icon="plus"
          label="New send"
          tone={tone}
          onClick={() => {}}
          testID="fab"
        />
      </ThemeProvider>
    </SafeAreaProvider>,
  );

describe("FAB tone brand", () => {
  it("draws the palette's gradient with its content colour, where tone primary is the solid fill", async () => {
    const brand = await draw("databeasy", "brand");
    Object.entries(gradientStyle("#1D5A9D", "#61B340")).forEach(
      ([key, value]) => expect(flat(brand.getByTestId("fab"))[key]).toBe(value),
    );
    expect(flat(brand.getByText("New send")).color).toBe("#FFFFFF");

    const primary = await draw("databeasy", "primary");
    const style = flat(primary.getByTestId("fab"));
    expect(style.experimental_backgroundImage).toBeUndefined();
    expect(style.backgroundImage).toBeUndefined();
    expect(style.backgroundColor).not.toBe("#1D5A9D");
  });

  it("falls back to the primary fill when the palette has no gradient", async () => {
    const { getByTestId } = await draw("baseline", "brand");
    const style = flat(getByTestId("fab"));
    expect(style.experimental_backgroundImage).toBeUndefined();
    expect(style.backgroundImage).toBeUndefined();
    expect(style.backgroundColor).toBeTruthy();
  });
});
