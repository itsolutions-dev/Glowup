import React from "react";
import { AccessibilityInfo, Animated, StyleSheet } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import { Snackbar, SpeedDial, ThemeProvider } from "..";
import { runRealAnimations } from "./__fixtures__/realAnimations";

// What a second press does while a control is still animating away, and where
// a SpeedDial opens from.
const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);
const hidden = { includeHiddenElements: true };
const wait = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

beforeEach(() => {
  jest.useFakeTimers();
  runRealAnimations();
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("SpeedDial", () => {
  const dial = (onPress = () => {}, props = {}) => (
    <SpeedDial
      mainIcon="plus"
      defaultOpen
      testID="dial"
      actions={[
        { id: 1, icon: "phone", label: "Call", onPress, testID: "call" },
      ]}
      {...props}
    />
  );

  it("runs an action once on a double press, and stays closed", async () => {
    const onPress = jest.fn();
    const view = await draw(dial(onPress));
    await fireEvent.press(view.getByTestId("call"));
    await wait(50);
    await fireEvent.press(view.getByTestId("call", hidden));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(view.getByLabelText("Open actions")).toBeTruthy();
    await wait(5000);
  });

  it.each([
    ["top-right", "column-reverse"],
    ["top-left", "column-reverse"],
    ["bottom-right", undefined],
  ])("at %s keeps the trigger at the edge", async (position, direction) => {
    const view = await draw(dial(undefined, { position }));
    const corner = view.container.queryAll(
      (n) => StyleSheet.flatten(n.props.style)?.[position.split("-")[0]] === 16,
    )[0];
    expect(StyleSheet.flatten(corner.props.style).flexDirection).toBe(
      direction,
    );
    await wait(5000);
  });

  it("hides the layer that closes it from screen readers", async () => {
    const view = await draw(dial());
    const unnamed = view.container.queryAll(
      (n) =>
        n.props.accessible === true &&
        !n.props.accessibilityLabel &&
        !n.props.accessibilityElementsHidden,
    );
    expect(unnamed).toHaveLength(0);
  });
});

describe("Snackbar", () => {
  const snackbar = (visible: boolean, onClick: () => void) => (
    <ThemeProvider>
      <Snackbar
        visible={visible}
        message="Deleted"
        action={{ label: "Undo", onClick }}
        testID="snack"
      />
    </ThemeProvider>
  );

  it("does not run its action again while it leaves", async () => {
    const onClick = jest.fn();
    const view = await render(snackbar(true, onClick));
    await wait(1000);
    await fireEvent.press(view.getByText("Undo"));
    await view.rerender(snackbar(false, onClick));
    await wait(50);
    await fireEvent.press(view.getByText("Undo"));
    expect(onClick).toHaveBeenCalledTimes(1);
    await wait(1000);
    expect(view.queryByText("Undo")).toBeNull();
  });
});

describe("with the OS asking for reduced motion", () => {
  beforeEach(() => {
    jest
      .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
      .mockResolvedValue(true);
  });

  it("Snackbar and SpeedDial change at once, without a spring", async () => {
    const view = await draw(
      <>
        <Snackbar visible message="Saved" />
        <SpeedDial mainIcon="plus" actions={[]} />
      </>,
    );
    await wait(100);
    const spring = jest.mocked(Animated.spring);
    const timing = jest.mocked(Animated.timing);
    spring.mockClear();
    timing.mockClear();
    await fireEvent.press(view.getByLabelText("Open actions"));
    expect(spring).not.toHaveBeenCalled();
    expect(timing.mock.calls.map(([, config]) => config.duration)).toEqual([0]);
    await view.rerender(
      <ThemeProvider>
        <Snackbar visible={false} message="Saved" />
      </ThemeProvider>,
    );
    expect(timing.mock.calls.every(([, config]) => config.duration === 0)).toBe(
      true,
    );
    await wait(100);
  });
});
