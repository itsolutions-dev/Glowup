import { Animated } from "react-native";

/**
 * Runs the real animations under jest's fake timers. React Native's jest setup
 * ends every animation the moment it starts, so whatever happens while
 * something is still moving is never reached. `jest.restoreAllMocks()` undoes it.
 */
export const runRealAnimations = () => {
  const real = jest.requireActual(
    "react-native/Libraries/Animated/AnimatedImplementation",
  ).default;
  for (const name of ["timing", "spring"] as const) {
    jest
      .spyOn(Animated, name)
      .mockImplementation((value, config) =>
        real[name](value, { ...config, useNativeDriver: false }),
      );
  }
  jest.spyOn(Animated, "parallel").mockImplementation(real.parallel);
};
