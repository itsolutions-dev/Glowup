import React from "react";
import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { render } from "@testing-library/react-native";
import { HStack, StatusBadge, ThemeProvider } from "..";

// StatusBadge set `alignSelf: "flex-start"` so it would not stretch in a column;
// that also beat a row's `align="center"`, and next to a taller button the badge
// sat at the top (three playground pages on a ZTE Blade A51, 9–10/11). The
// parent's alignment must win: no `alignSelf` between the badge and its parent.
it("a StatusBadge follows the alignment of the row it is in", async () => {
  const view = await render(
    <ThemeProvider>
      <HStack align="center" testID="row">
        <StatusBadge label="Picked" type="success" />
      </HStack>
    </ThemeProvider>,
  );
  const style = (node: { props: { style?: unknown } }) =>
    StyleSheet.flatten(node.props.style as StyleProp<ViewStyle>) ?? {};

  const row = view.getByTestId("row");
  let node = view.getByLabelText("Picked");
  const between: ViewStyle[] = [];
  while (node && node !== row) {
    between.push(style(node));
    node = node.parent!;
  }
  expect(node).toBe(row);
  expect(between.map((s) => s.alignSelf).filter(Boolean)).toEqual([]);
});
