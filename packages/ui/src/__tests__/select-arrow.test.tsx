import React from "react";
import { StyleSheet, type StyleProp, type ViewStyle } from "react-native";
import { render } from "@testing-library/react-native";
import { Select, ThemeProvider } from "..";

// On a phone (Yoga) the value's block took the whole row, because the slot
// inside it has `flex: 1`, and pushed the arrow over the field's right padding
// onto its border (ZTE Blade A51, 9/11). The browser lays it out differently, so
// only a phone showed it. The block must share the row with the arrow: flex 1.
it("the value's block shares the row with the arrow", async () => {
  const view = await render(
    <ThemeProvider>
      <Select
        label="Ship to"
        options={[{ label: "Italy", value: "it", icon: "flag-outline" }]}
        value="it"
        onChange={() => {}}
      />
    </ThemeProvider>,
  );
  const style = (node: { props: { style?: unknown } } | null) =>
    StyleSheet.flatten(node?.props.style as StyleProp<ViewStyle>) ?? {};

  // Up from the value to the child of the row that holds it and the arrow.
  let node = view.getByText("Italy").parent;
  while (
    node?.parent &&
    style(node.parent).justifyContent !== "space-between"
  ) {
    node = node.parent;
  }
  expect(style(node?.parent ?? null).justifyContent).toBe("space-between");
  expect(style(node).flex).toBe(1);
});
