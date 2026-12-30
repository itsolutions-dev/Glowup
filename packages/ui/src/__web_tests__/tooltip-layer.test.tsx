import React from "react";
import { act, render, screen } from "@testing-library/react";
import { Text, View } from "react-native";
import { ThemeProvider, Tooltip } from "..";

// A list row is a stacking context: a tip drawn inside it went under the row
// after it, so the web draws it in a fixed layer of the document.
it("draws the tip out of its row, in a fixed layer of the document", () => {
  jest.useFakeTimers();
  render(
    <ThemeProvider>
      <View testID="row">
        <Tooltip content="Delete" enterDelay={0}>
          <Text>icon</Text>
        </Tooltip>
      </View>
    </ThemeProvider>,
  );
  // React reads `pointerenter` off the bubbling `pointerover`.
  act(() => {
    screen
      .getByText("icon")
      .dispatchEvent(new MouseEvent("pointerover", { bubbles: true }));
  });
  const tip = screen.getByRole("tooltip");
  expect(screen.getByTestId("row").contains(tip)).toBe(false);
  const layer = tip.parentElement!;
  expect(layer.parentElement).toBe(document.body);
  expect(layer.style.position).toBe("fixed");
  expect(Number(layer.style.zIndex)).toBeGreaterThan(9999);
  jest.useRealTimers();
});
