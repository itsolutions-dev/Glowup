import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import {
  Chip,
  ThemeProvider,
  palettes,
  toneFromColor,
  useTheme,
  type ChipProps,
  type Theme,
} from "..";

// The label and the icons were always `primary`, whatever the chip was filled
// with: a filled primary chip had an invisible label.
const seen: { theme: Theme } = {} as { theme: Theme };
const Probe = () => {
  const { theme } = useTheme();
  useEffect(() => {
    seen.theme = theme;
  }, [theme]);
  return null;
};

const colours = async (props: Partial<ChipProps>) => {
  const view = await render(
    <ThemeProvider initialMode="light">
      <Probe />
      <Chip label="Tag" icon="star" selected onClose={() => {}} {...props} />
    </ThemeProvider>,
  );
  const texts = view.container.queryAll((n) => n.type === "Text");
  // The label, the leading icon, the check and the close glyph.
  expect(texts).toHaveLength(4);
  return texts.map((n) => StyleSheet.flatten(n.props.style).color);
};

const all = (colour: string) => [colour, colour, colour, colour];

describe("a Chip's label and icons", () => {
  it("take the colour that sits on the role's fill", async () => {
    expect(await colours({ color: "primary" })).toEqual(
      all(seen.theme.colors.onPrimary),
    );
    expect(await colours({ color: "error" })).toEqual(
      all(seen.theme.colors.onError),
    );
    expect(await colours({ color: "success", variant: "tonal" })).toEqual(
      all(seen.theme.colors.onSuccessContainer),
    );
    expect(await colours({ color: "error", variant: "outlined" })).toEqual(
      all(seen.theme.colors.error),
    );
  });

  it("follow the neutral chip's surface and a tint", async () => {
    expect(await colours({})).toEqual(
      all(seen.theme.colors.onTertiaryContainer),
    );
    expect(await colours({ variant: "tonal" })).toEqual(
      all(seen.theme.colors.onSecondaryContainer),
    );
    expect(await colours({ toneFrom: "#1D5B9D" })).toEqual(
      all(toneFromColor("#1D5B9D", "light").foreground),
    );
  });

  it("stay grey while disabled", async () => {
    expect(await colours({ color: "primary", disabled: true })).toEqual(
      all(seen.theme.colors.onSurfaceVariant),
    );
  });
});

it("a Chip's style wins over its own look", async () => {
  const view = await render(
    <ThemeProvider initialPalette={palettes.baseline}>
      <Chip label="Tag" style={{ height: 28, backgroundColor: "#123456" }} />
    </ThemeProvider>,
  );
  const styles = view.container
    .queryAll((n) => !!n.props.style)
    .map((n) => StyleSheet.flatten(n.props.style));
  expect(styles).toContainEqual(
    expect.objectContaining({ height: 28, backgroundColor: "#123456" }),
  );
});
