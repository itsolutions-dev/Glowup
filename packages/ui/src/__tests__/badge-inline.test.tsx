import React from "react";
import { StyleSheet, View } from "react-native";
import { render, screen } from "@testing-library/react-native";
import { Badge, ThemeProvider } from "..";

const positionIn = (id: string) => {
  const badge = screen.getByTestId(id).children[0] as unknown as {
    props: { style: never };
  };
  return (StyleSheet.flatten(badge.props.style) as { position?: string })
    .position;
};

describe("Badge inline", () => {
  it("is pinned to its parent by default and sits in the flow of the row when inline", async () => {
    await render(
      <ThemeProvider>
        <View testID="pinned">
          <Badge size="small" />
        </View>
        <View testID="flow">
          <Badge size="small" inline />
        </View>
      </ThemeProvider>,
    );
    expect(positionIn("pinned")).toBe("absolute");
    expect(positionIn("flow")).toBe("relative");
  });
});
