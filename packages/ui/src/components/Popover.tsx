import React, {
  useState,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import {
  View,
  Modal,
  StyleSheet,
  useWindowDimensions,
  Platform,
} from "react-native";
import { rgba } from "polished";
import { useTheme, Theme } from "../providers/ThemeProvider";
import { Backdrop, ClickBoundary } from "./internal/KeyboardFrame";
import { placeAnchored, type AnchorPosition } from "./internal/anchorPlacement";
import { useEscapeKey } from "./internal/useEscapeKey";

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
   * Root testID, on the anchor's wrapper. The card gets `${testID}-card`, the
   * layer behind it, which closes the popover, `${testID}-backdrop`.
   */
  testID?: string;
}

const Popover = ({
  anchor,
  children,
  visible,
  onDismiss,
  matchAnchorWidth,
  anchorPosition = { vertical: "bottom", horizontal: "left" },
  testID,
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

  // Escape on the keydown, its keyup swallowed: react-native-web makes a Modal
  // the one listening for Escape only once its show animation has ended, so a
  // press inside the fade would close the dialog or drawer under the popover.
  useEscapeKey(visible, onDismiss);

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

  // matchAnchorWidth pins the card to the anchor; otherwise the card sizes to
  // its content, up to the window. Not up to the measured width: a card held to
  // it could never grow with a content that changed.
  const { width: safeWidth, ...placement } = pos;
  const sizing = matchAnchorWidth
    ? { width: safeWidth }
    : { maxWidth: window.width - 32 };

  return (
    <View testID={testID}>
      <View ref={anchorRef} collapsable={false}>
        {anchor}
      </View>

      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={onDismiss}
      >
        <ClickBoundary>
          <Backdrop
            onPress={onDismiss}
            testID={testID ? `${testID}-backdrop` : undefined}
          />
          <View
            testID={testID ? `${testID}-card` : undefined}
            // VoiceOver's two-finger scrub: iOS has no back button, and the
            // layer that closes the popover is hidden from it.
            onAccessibilityEscape={onDismiss}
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
                opacity: contentSize.width > 0 ? 1 : 0,
              },
            ]}
          >
            {children}
          </View>
        </ClickBoundary>
      </Modal>
    </View>
  );
};

export default Popover;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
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
