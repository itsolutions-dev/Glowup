import React from "react";
import { AccessibilityInfo } from "react-native";
import { act, render } from "@testing-library/react-native";
import { ThemeProvider, useMotion, useTheme, type Theme } from "..";

// The motion scale is Material 3's, and `useMotion` is the one door to it:
// it zeroes every duration while the OS asks for reduced motion.
describe("theme.motion", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  const harness = async () => {
    let theme!: Theme;
    const Probe = () => {
      theme = useTheme().theme;
      return null;
    };
    await render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    return { theme };
  };

  const motionHarness = async () => {
    let motion!: ReturnType<typeof useMotion>;
    const Probe = () => {
      motion = useMotion();
      return null;
    };
    await render(
      <ThemeProvider>
        <Probe />
      </ThemeProvider>,
    );
    // The reduce-motion read is a promise: let it land and re-render.
    await act(async () => {});
    return motion;
  };

  it("exposes the Material 3 motion scale", async () => {
    const { theme } = await harness();
    expect(theme.motion.duration.medium2).toBe(300);
    expect(theme.motion.easing.emphasizedDecelerate).toEqual([
      0.05, 0.7, 0.1, 1,
    ]);
  });

  it("useMotion returns 0 durations when reduce motion is on", async () => {
    jest
      .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
      .mockResolvedValue(true);
    const motion = await motionHarness();
    expect(motion.reduced).toBe(true);
    expect(motion.duration("medium2")).toBe(0);
  });

  it("useMotion returns the token when reduce motion is off", async () => {
    jest
      .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
      .mockResolvedValue(false);
    const motion = await motionHarness();
    expect(motion.reduced).toBe(false);
    expect(motion.duration("medium2")).toBe(300);
    expect(typeof motion.easing("standard")).toBe("function");
  });
});
