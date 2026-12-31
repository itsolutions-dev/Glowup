import React from "react";
import { render } from "@testing-library/react-native";
import { Stat, ThemeProvider } from "..";

// The direction was only an arrow, hidden from screen readers, and a colour.
it.each([
  ["down", "Revenue, €10, down 12.5%, vs last month"],
  ["up", "Revenue, €10, up 12.5%, vs last month"],
  [undefined, "Revenue, €10, 12.5%, vs last month"],
] as const)("a Stat reads its trend: %s", async (trend, name) => {
  const view = await render(
    <ThemeProvider>
      <Stat
        testID="stat"
        label="Revenue"
        value="€10"
        delta="12.5%"
        trend={trend}
        helpText="vs last month"
      />
    </ThemeProvider>,
  );
  const stat = view.getByTestId("stat");
  expect(stat.props.accessible).toBe(true);
  expect(stat.props.accessibilityLabel).toBe(name);
});
