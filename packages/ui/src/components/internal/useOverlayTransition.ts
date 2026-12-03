import { useEffect, useMemo, useRef, useState } from "react";
import { Animated, Platform, useWindowDimensions } from "react-native";
import { useMotion } from "../../providers/motion";

/** Where the scale of a fading overlay starts. */
const SCALE_FROM = 0.95;

/**
 * The enter and exit of a modal overlay, on the theme's motion tokens: in with
 * `medium2` and `emphasizedDecelerate`, out with `short3` and
 * `emphasizedAccelerate`, instant under reduced motion. `mounted` is what the
 * `Modal` should be given as `visible`: it stays true until the exit has
 * finished. `closing` is true during that exit: the overlay is on its way out
 * and must not take presses, focus or clicks meant for the page under it. `opacity`, `scale` and `translateY` follow the same progress, so the
 * overlay picks the ones it wants. Not `animated`, `mounted` is `visible` and
 * the progress jumps.
 */
export const useOverlayTransition = (visible: boolean, animated = true) => {
  const motion = useMotion();
  const { height } = useWindowDimensions();
  const [progress] = useState(
    () => new Animated.Value(visible && !animated ? 1 : 0),
  );
  const [mounted, setMounted] = useState(visible);
  // Render-time adjustment, as BottomSheet does: mount as soon as it opens.
  if (visible && !mounted) setMounted(true);

  // The animation reads the tokens when `visible` changes; a change of the
  // reduced-motion setting alone must not replay it.
  const latest = useRef(motion);
  useEffect(() => {
    latest.current = motion;
  });

  useEffect(() => {
    if (!animated) {
      progress.setValue(visible ? 1 : 0);
      return;
    }
    // Mounted closed there is nothing to animate.
    if (!visible && !mounted) return;
    const { duration, easing } = latest.current;
    Animated.timing(progress, {
      toValue: visible ? 1 : 0,
      duration: duration(visible ? "medium2" : "short3"),
      easing: easing(visible ? "emphasizedDecelerate" : "emphasizedAccelerate"),
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => {
      // Reopened while closing: the enter interrupted this one.
      if (finished && !visible) setMounted(false);
    });
    // `mounted` is read, not a trigger: the run starts when `visible` changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, animated, progress]);

  const scale = useMemo(
    () =>
      progress.interpolate({
        inputRange: [0, 1],
        outputRange: [SCALE_FROM, 1],
      }),
    [progress],
  );
  const translateY = useMemo(
    () =>
      progress.interpolate({ inputRange: [0, 1], outputRange: [height, 0] }),
    [progress, height],
  );

  return {
    mounted: animated ? mounted : visible,
    closing: animated && mounted && !visible,
    opacity: progress,
    scale,
    translateY,
  };
};
