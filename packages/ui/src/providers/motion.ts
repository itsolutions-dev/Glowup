import { useMemo } from "react";
import { Easing, type EasingFunction } from "react-native";

import { useReduceMotion } from "../components/internal/useReduceMotion";
import {
  useTheme,
  type MotionDuration,
  type MotionEasing,
} from "./ThemeProvider";

/**
 * The theme's motion tokens as an animation needs them. `duration` is the token
 * in milliseconds, or `0` while the OS asks for reduced motion; `easing` is the
 * curve as an `Easing` function for `Animated.timing`.
 */
export const useMotion = () => {
  const { theme } = useTheme();
  const reduced = useReduceMotion();
  return useMemo(() => {
    // Built once per theme: a name is the same function every time.
    const curves = Object.fromEntries(
      (Object.keys(theme.motion.easing) as MotionEasing[]).map((name) => [
        name,
        Easing.bezier(...theme.motion.easing[name]),
      ]),
    ) as Record<MotionEasing, EasingFunction>;
    return {
      duration: (name: MotionDuration) =>
        reduced ? 0 : theme.motion.duration[name],
      easing: (name: MotionEasing): EasingFunction => curves[name],
      reduced,
    };
  }, [theme.motion, reduced]);
};
