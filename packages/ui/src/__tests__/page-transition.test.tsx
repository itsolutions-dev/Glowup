import React from "react";
import { AccessibilityInfo, Animated, StyleSheet, Text } from "react-native";
import { act, render } from "@testing-library/react-native";
import { PageTransition, ThemeProvider, useMotion } from "..";

// The reduce-motion read is one promise for the whole app: settle it before the
// component under test mounts, as a real app has by the time a screen opens.
const settleReduceMotion = async (reduced: boolean) => {
  jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(reduced);
  const Probe = () => {
    useMotion();
    return null;
  };
  const { unmount } = await render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );
  await act(async () => {});
  await unmount();
};

const page = (transitionKey: string) => (
  <ThemeProvider>
    <PageTransition transitionKey={transitionKey} testID="page">
      <Text>{transitionKey}</Text>
    </PageTransition>
  </ThemeProvider>
);

/** The `Animated.timing` configs started so far. */
const configs = (timing: jest.SpyInstance) =>
  timing.mock.calls.map(([, config]) => config);

describe("PageTransition", () => {
  beforeEach(async () => {
    await settleReduceMotion(false);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("animates when the key changes", async () => {
    const timing = jest.spyOn(Animated, "timing");
    const { rerender } = await render(page("/a"));
    await rerender(page("/b"));
    expect(timing).toHaveBeenCalledWith(
      expect.anything(),
      expect.objectContaining({ toValue: 1, duration: 250 }),
    );
  });

  it("does not animate on first render", async () => {
    const timing = jest.spyOn(Animated, "timing");
    await render(page("/a"));
    expect(timing).not.toHaveBeenCalled();
  });

  it("does not animate when it re-renders with the same key", async () => {
    const timing = jest.spyOn(Animated, "timing");
    const { rerender } = await render(page("/a"));
    await rerender(page("/a"));
    expect(timing).not.toHaveBeenCalled();
  });

  it("does not animate with reduce motion", async () => {
    await settleReduceMotion(true);
    const timing = jest.spyOn(Animated, "timing");
    const { rerender } = await render(page("/a"));
    await rerender(page("/b"));
    expect(timing).toHaveBeenCalled();
    expect(configs(timing).every((c) => c.duration === 0)).toBe(true);
  });

  it("renders its children and fills its parent", async () => {
    const { getByText, getByTestId } = await render(page("/a"));
    expect(getByText("/a")).toBeTruthy();
    expect(StyleSheet.flatten(getByTestId("page").props.style)).toMatchObject({
      flex: 1,
    });
  });
});
