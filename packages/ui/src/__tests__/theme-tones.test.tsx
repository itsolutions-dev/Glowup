import React from "react";
import { Appearance, StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import { getLuminance } from "polished";
import { Paper, ThemeProvider, palettes, useTheme, type Theme } from "..";
import { elevationStyle } from "../components/internal/elevation";

const CONTAINERS = [
  "surfaceContainerLow",
  "surfaceContainer",
  "surfaceContainerHigh",
  "surfaceContainerHighest",
] as const;

const all = Object.values(palettes);

describe.each(["light", "dark"] as const)("%s surfaces", (mode) => {
  // Each step up the container scale is a step away from the page: darker on
  // light, lighter on dark. Light Highest was lighter than High.
  it.each(all.map((p) => [p.id, p] as const))(
    "%s: the containers step in order",
    (_id, palette) => {
      const tones = CONTAINERS.map((k) => getLuminance(palette[mode][k]));
      for (let i = 1; i < tones.length; i++) {
        if (mode === "light")
          expect(tones[i]).toBeLessThanOrEqual(tones[i - 1]);
        else expect(tones[i]).toBeGreaterThanOrEqual(tones[i - 1]);
      }
    },
  );
});

describe("elevationStyle", () => {
  it.each(["light", "dark"] as const)(
    "never steps back toward the page in %s (level 5 was surfaceDim)",
    async (mode) => {
      jest.spyOn(Appearance, "getColorScheme").mockReturnValue(mode);
      let theme: Theme | undefined;
      const Probe = () => {
        theme = useTheme().theme;
        return null;
      };
      await render(
        <ThemeProvider>
          <Probe />
        </ThemeProvider>,
      );
      const tones = [0, 1, 2, 3, 4, 5].map((level) =>
        getLuminance(elevationStyle(theme!, level).backgroundColor as string),
      );
      for (let i = 1; i < tones.length; i++) {
        if (mode === "light")
          expect(tones[i]).toBeLessThanOrEqual(tones[i - 1]);
        else expect(tones[i]).toBeGreaterThanOrEqual(tones[i - 1]);
      }
    },
  );
});

describe("Paper", () => {
  // Paper kept its own table of levels, so the fix to elevationStyle never
  // reached it: level 5 was still surfaceDim.
  it.each(["light", "dark"] as const)(
    "draws each level in the tone elevationStyle gives it, in %s",
    async (mode) => {
      jest.spyOn(Appearance, "getColorScheme").mockReturnValue(mode);
      let theme: Theme | undefined;
      const Probe = () => {
        theme = useTheme().theme;
        return null;
      };
      const { getByTestId } = await render(
        <ThemeProvider>
          <Probe />
          {[0, 1, 2, 3, 4, 5].map((level) => (
            <Paper key={level} elevation={level} testID={`paper-${level}`}>
              {null}
            </Paper>
          ))}
        </ThemeProvider>,
      );
      const tones = [0, 1, 2, 3, 4, 5].map((level) => {
        const { backgroundColor } = StyleSheet.flatten(
          getByTestId(`paper-${level}`).props.style,
        );
        expect(backgroundColor).toBe(
          elevationStyle(theme!, level).backgroundColor,
        );
        return getLuminance(backgroundColor as string);
      });
      for (let i = 1; i < tones.length; i++) {
        if (mode === "light")
          expect(tones[i]).toBeLessThanOrEqual(tones[i - 1]);
        else expect(tones[i]).toBeGreaterThanOrEqual(tones[i - 1]);
      }
    },
  );

  it("keeps the shadow of its level on iOS and Android, and none with glow", async () => {
    let theme: Theme | undefined;
    const Probe = () => {
      theme = useTheme().theme;
      return null;
    };
    const { getByTestId } = await render(
      <ThemeProvider>
        <Probe />
        <Paper elevation={3} testID="raised">
          {null}
        </Paper>
        <Paper elevation={3} glow testID="glowing">
          {null}
        </Paper>
      </ThemeProvider>,
    );
    const { backgroundColor, ...shadow } = elevationStyle(theme!, 3);
    expect(Object.keys(shadow).length).toBeGreaterThan(0);
    expect(StyleSheet.flatten(getByTestId("raised").props.style)).toMatchObject(
      { backgroundColor, ...shadow },
    );
    const glowing = StyleSheet.flatten(getByTestId("glowing").props.style);
    expect(glowing.backgroundColor).toBe(backgroundColor);
    // The glow is the halo: the level's own shadow would fight it.
    expect(glowing).not.toMatchObject(shadow);
  });
});

describe("useTheme outside a ThemeProvider", () => {
  it("is the light theme a provider gives with no OS preference", async () => {
    jest.spyOn(Appearance, "getColorScheme").mockReturnValue(null);
    const seen: Theme[] = [];
    const Probe = () => {
      seen.push(useTheme().theme);
      return null;
    };
    await render(<Probe />);
    await render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    expect(seen[0].isDark).toBe(false);
    expect(seen[0].colors).toEqual(seen[1].colors);
  });
});
