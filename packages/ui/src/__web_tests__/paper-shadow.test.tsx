import React from "react";
import { render, screen } from "@testing-library/react";
import { Text } from "react-native";
import { Paper, ThemeProvider, palettes, type ThemePalette } from "..";

const card = (palette: ThemePalette, mode: "light" | "dark", elevation = 1) => {
  render(
    <ThemeProvider initialPalette={palette} initialMode={mode}>
      <Paper testID="card" elevation={elevation}>
        <Text>Body</Text>
      </Paper>
    </ThemeProvider>,
  );
  return getComputedStyle(screen.getByTestId("card"));
};

describe("Paper on the web", () => {
  it("databeasy: elevation 1 is a white card with the mockup's shadow (light)", () => {
    const style = card(palettes.databeasy, "light");
    expect(style.backgroundColor).toBe("rgb(255, 255, 255)");
    expect(style.boxShadow).toBe("0 1px 3px rgba(0,0,0,0.12)");
  });

  it("databeasy: elevation 1 is the surface with a shadow (dark)", () => {
    const style = card(palettes.databeasy, "dark");
    expect(style.backgroundColor).toBe("rgb(23, 23, 23)");
    expect(style.boxShadow).not.toBe("");
    expect(style.boxShadow).not.toBe("none");
  });

  it.each(["light", "dark"] as const)(
    "the baseline draws no shadow, as before (%s)",
    (mode) => {
      const style = card(palettes.baseline, mode);
      expect(style.boxShadow).toBe("");
    },
  );
});
