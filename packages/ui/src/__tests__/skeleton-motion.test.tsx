import React from "react";
import { Animated, StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import { Skeleton, ThemeProvider } from "..";

let mockReduceMotion = false;
jest.mock("../components/internal/useReduceMotion", () => ({
  useReduceMotion: () => mockReduceMotion,
}));

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

afterEach(() => {
  mockReduceMotion = false;
  jest.restoreAllMocks();
});

it("does not pulse when the OS asks for reduced motion", async () => {
  mockReduceMotion = true;
  const loop = jest.spyOn(Animated, "loop");
  const view = await draw(<Skeleton testID="sk" />);
  expect(loop).not.toHaveBeenCalled();
  // The same still placeholder as animate={false}.
  expect(StyleSheet.flatten(view.getByTestId("sk").props.style).opacity).toBe(
    0.6,
  );
});

// Two steps of 0 ms in a loop end in the call that starts them, on the web, and
// the loop never returns.
it("never loops over steps of no length", async () => {
  const timing = jest.spyOn(Animated, "timing");
  await draw(<Skeleton duration={0} />);
  const steps = timing.mock.calls.map(([, config]) => config.duration);
  expect(steps).toHaveLength(2);
  steps.forEach((ms) => expect(ms).toBeGreaterThan(0));
});
