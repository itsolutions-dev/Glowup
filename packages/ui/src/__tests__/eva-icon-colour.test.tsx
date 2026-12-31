import React, { useEffect } from "react";
import { render } from "@testing-library/react-native";
import { Button, ThemeProvider, palettes, useTheme, type Theme } from "..";
import Glyph from "../components/Glyph";

const seen: { theme: Theme } = {} as { theme: Theme };
const Probe = () => {
  const { theme } = useTheme();
  useEffect(() => {
    seen.theme = theme;
  }, [theme]);
  return null;
};

const paths = async (ui: React.ReactElement) => {
  const view = await render(
    <ThemeProvider initialPalette={palettes.inxpire} initialMode="light">
      <Probe />
      {ui}
    </ThemeProvider>,
  );
  return {
    view,
    path: view.container.queryAll((n) => n.type === "RNSVGPath")[0],
    svg: view.container.queryAll((n) =>
      String(n.type).startsWith("RNSVGSvgView"),
    )[0],
  };
};

const fillOf = async (hex: string) =>
  (await paths(<Glyph name="plus" color={hex} />)).path.props.fill;

// With the Eva icon set the glyph read only its `color` prop, and a colour
// given through `style`, as Button gives it, was dropped: black icons.
describe("an Eva glyph", () => {
  it("in a Button has the label's colour", async () => {
    const { path } = await paths(<Button iconName="plus">New</Button>);
    expect(path.props.fill).toEqual(await fillOf(seen.theme.colors.onPrimary));
  });

  it("takes the colour and the size of its style, as a Material one does", async () => {
    const { path, svg } = await paths(
      <Glyph
        name="plus"
        color="#000000"
        size={12}
        style={{ color: "#FF0000", fontSize: 30, marginLeft: 4 }}
      />,
    );
    expect(path.props.fill).toEqual(await fillOf("#FF0000"));
    expect(svg.props.bbWidth).toBe(30);
  });

  it("keeps the name the caller gives it", async () => {
    const { view } = await paths(
      <Glyph name="plus" accessibilityLabel="Add" />,
    );
    expect(view.getByLabelText("Add")).toBeTruthy();
  });
});
