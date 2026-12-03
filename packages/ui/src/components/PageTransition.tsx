import React, {
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Animated, Platform, StyleSheet } from "react-native";
import { useMotion } from "../providers/motion";

/** How far, in px, the incoming page rises from. */
const RISE_FROM = 8;

export interface PageTransitionProps {
  /** Identifies the page shown: when it changes, the content fades and rises in. Usually the pathname. */
  transitionKey: string;
  children: ReactNode;
  testID?: string;
}

/**
 * Wraps a page so that changing screens is a soft arrival rather than a cut:
 * when `transitionKey` changes, the content goes from transparent and 8 px low
 * to opaque and in place, in `medium1` with `emphasizedDecelerate`. The first
 * render is not animated, and under reduced motion the change is instant. The
 * content is not remounted: the key only triggers the animation. Opacity and
 * transform are applied only while it runs: at rest the wrapper carries
 * neither, so it is not a containing block for `position: fixed` descendants
 * on the web.
 */
const PageTransition = ({
  transitionKey,
  children,
  testID,
}: PageTransitionProps) => {
  const motion = useMotion();
  const [progress] = useState(() => new Animated.Value(1));
  const [animating, setAnimating] = useState(false);

  // The animation reads the tokens when the key changes; a change of the
  // reduced-motion setting alone must not replay it.
  const latest = useRef(motion);
  useLayoutEffect(() => {
    latest.current = motion;
  });

  const shown = useRef(transitionKey);
  // Layout, not passive, so the new page is never painted at full opacity
  // before it is reset to transparent.
  useLayoutEffect(() => {
    if (shown.current === transitionKey) return;
    shown.current = transitionKey;
    const { duration, easing, reduced } = latest.current;
    // Under reduced motion the change is instant: nothing to run.
    if (reduced) return;
    progress.setValue(0);
    setAnimating(true);
    Animated.timing(progress, {
      toValue: 1,
      duration: duration("medium1"),
      easing: easing("emphasizedDecelerate"),
      useNativeDriver: Platform.OS !== "web",
    }).start(({ finished }) => {
      // A newer change took over: it settles the wrapper itself.
      if (finished) setAnimating(false);
    });
  }, [transitionKey, progress]);

  const translateY = useMemo(
    () =>
      progress.interpolate({ inputRange: [0, 1], outputRange: [RISE_FROM, 0] }),
    [progress],
  );

  return (
    <Animated.View
      testID={testID}
      style={[
        styles.fill,
        animating && { opacity: progress, transform: [{ translateY }] },
      ]}
    >
      {children}
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1 },
});

export default PageTransition;
