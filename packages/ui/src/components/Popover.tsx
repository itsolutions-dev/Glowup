import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import {
  Animated,
  View,
  Modal,
  Pressable,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from "react-native";
import { rgba } from "polished";
import { useTheme, Theme } from "../providers/ThemeProvider";
import { placeAnchored, type AnchorPosition } from "./internal/anchorPlacement";
import { useEscapeKey } from "./internal/useEscapeKey";
import { useOverlayTransition } from "./internal/useOverlayTransition";
import { useHoldOpen } from "./internal/holdOpen";

export type { AnchorPosition } from "./internal/anchorPlacement";

export interface PopoverProps {
  /** The element the popover opens from. It stays in the layout; the popover floats over the window. */
  anchor: React.ReactElement;
  children: React.ReactNode;
  /** Whether the popover is open. */
  visible: boolean;
  /** Called on a press outside the popover, on Android back and on Escape (web). */
  onDismiss: () => void;
  /** Gives the popover the anchor's width instead of sizing it to its content. */
  matchAnchorWidth?: boolean;
  /**
   * Where the popover sits against its anchor: `vertical` is `"bottom"`
   * (below it), `"top"` (above it) or `"center"` (centred on it);
   * `horizontal` lines up the `"left"` edges, the `"right"` edges or the
   * `"center"`s. Whatever it asks, the popover flips or slides to stay on
   * screen. Defaults to `{ vertical: "bottom", horizontal: "left" }`.
   */
  anchorPosition?: AnchorPosition;
  /**
   * How it comes and goes, on the theme's motion tokens: `"fade"` fades in and
   * grows from 95%, `"none"` is instant. Defaults to `"fade"`.
   */
  animationType?: "none" | "fade";
}

const ignore = () => {};

const Popover = ({
  anchor,
  children,
  visible,
  onDismiss,
  matchAnchorWidth,
  anchorPosition = { vertical: "bottom", horizontal: "left" },
  animationType = "fade",
}: PopoverProps) => {
  const { vertical, horizontal } = anchorPosition;
  const [anchorCoords, setAnchorCoords] = useState({
    x: 0,
    y: 0,
    width: 0,
    height: 0,
  });
  const [contentSize, setContentSize] = useState({ width: 0, height: 0 });
  const anchorRef = useRef<View>(null);
  const window = useWindowDimensions();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const transition = useOverlayTransition(visible, animationType === "fade");

  // Escape on the keydown, its keyup swallowed: react-native-web makes a Modal
  // the one listening for Escape only once its show animation has ended, so a
  // press inside the fade would close the dialog or drawer under the popover.
  useEscapeKey(visible, onDismiss);
  // A row's hover-only actions stay while a popover opened from them is open.
  useHoldOpen(visible);

  const updatePosition = useCallback(() => {
    if (anchorRef.current) {
      anchorRef.current.measureInWindow((x, y, width, height) => {
        setAnchorCoords({ x, y, width, height });
      });
    }
  }, []);

  useEffect(() => {
    if (!visible) return;
    // Measure now, and again next frame once the keyboard or scroll settles.
    updatePosition();
    const frame = requestAnimationFrame(updatePosition);
    return () => cancelAnimationFrame(frame);
  }, [visible, window.width, window.height, updatePosition]);

  const pos = useMemo(() => {
    // Before the first onLayout, assume the widest allowed card. Assuming a
    // narrow one instead would lay the content out inside that width, so
    // onLayout would measure it back unchanged and the card could never grow.
    const width = matchAnchorWidth
      ? anchorCoords.width
      : contentSize.width || window.width;
    const height = contentSize.height || 100;

    return placeAnchored(anchorCoords, { width, height }, window, {
      vertical,
      horizontal,
    });
  }, [
    anchorCoords,
    contentSize,
    window,
    matchAnchorWidth,
    vertical,
    horizontal,
  ]);

  // matchAnchorWidth pins the card to the anchor; otherwise the measured width
  // is only a ceiling and the card sizes to its content.
  const { width: safeWidth, ...placement } = pos;
  const sizing = matchAnchorWidth
    ? { width: safeWidth }
    : { maxWidth: safeWidth };

  return (
    <View>
      <View ref={anchorRef} collapsable={false}>
        {anchor}
      </View>

      <Modal
        visible={transition.mounted}
        transparent
        animationType="none"
        // A leaving popover has already been dismissed: Android back must
        // not report it twice.
        onRequestClose={transition.closing ? ignore : onDismiss}
      >
        <Pressable
          style={styles.overlay}
          onPress={onDismiss}
          // On its way out it must not take a second press, or one meant for
          // the page under it.
          pointerEvents={transition.closing ? "none" : "auto"}
        >
          <Animated.View
            onLayout={(e) => {
              const { width, height } = e.nativeEvent.layout;
              // Web reports offsetWidth, rounded to an integer: a width rounded
              // down would clip the widest row by a fraction and ellipsise it.
              setContentSize({ width: width + 1, height });
            }}
            style={[
              styles.popoverCard,
              {
                backgroundColor: theme.colors.surfaceContainerLow,
                ...placement,
                ...sizing,
                // Hidden until measured, then it fades in with the transition.
                opacity: contentSize.width > 0 ? transition.opacity : 0,
                transform: [{ scale: transition.scale }],
              },
            ]}
          >
            {children}
          </Animated.View>
        </Pressable>
      </Modal>
    </View>
  );
};

export default Popover;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "transparent",
    },
    popoverCard: {
      position: "absolute",
      borderRadius: 12,
      overflow: "hidden",
      ...Platform.select({
        web: {
          boxShadow: `0 10px 25px ${rgba(theme.colors.shadow, 0.1)}`,
          backdropFilter: "blur(10px)", // Adds a premium "glass" look
        },
        ios: {
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: 0.1,
          shadowRadius: 12,
        },
        android: {
          elevation: 8,
        },
      }),
    },
  });
