import React from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  View,
  type ViewProps,
} from "react-native";
import { PortalHost } from "../Portal";

/**
 * Web: keeps the clicks inside a `Modal` in it. React sends an event up the
 * React tree, not the DOM's, so a click in an overlay written inside a
 * pressable card or row pressed that card too. A native window has no such path.
 */
export const ClickBoundary = ({ children }: { children: React.ReactNode }) =>
  Platform.OS === "web" ? (
    <View
      style={styles.frame}
      // Not in react-native's View typings; react-native-web passes it on.
      {...({ onClick: (e: Event) => e.stopPropagation() } as object)}
    >
      {children}
    </View>
  ) : (
    <>{children}</>
  );

export interface BackdropProps extends ViewProps {
  /** Closes the overlay. Left out, the layer only covers what is behind it. */
  onPress?: () => void;
}

/**
 * The layer behind an overlay, a sibling of its card and never its parent. It
 * is hidden from screen readers and takes no focus: they close the overlay with
 * its own controls, with Escape or with Android back. On the web it is a plain
 * element with a click, since the modal's focus trap starts on the first
 * focusable one and a `Pressable` here would be it.
 */
export const Backdrop = ({ onPress, style, ...rest }: BackdropProps) => {
  const isWeb = Platform.OS === "web";
  const props = {
    ...rest,
    style: [StyleSheet.absoluteFill, style],
    "aria-hidden": isWeb || undefined,
    importantForAccessibility: "no" as const,
    accessibilityElementsHidden: true,
  };
  if (onPress && !isWeb) return <Pressable {...props} onPress={onPress} />;
  return <View {...props} {...(onPress && ({ onClick: onPress } as object))} />;
};

/**
 * The root of an overlay's `Modal` window (a `Dialog`, a `BottomSheet`, a side
 * sheet). It is a `PortalHost`: a `Modal` is a layer above the app's root, so a
 * list, a tooltip or a card portalled to the root host from inside it would be
 * drawn under it; here they are drawn at the top of the overlay's own window.
 * It also gives up the room the keyboard takes, so a field and the buttons
 * under it stay reachable while typing. A `Modal` is a window of its own, which
 * Android does not resize for the keyboard (seen on the emulator: the notes and
 * the Confirm button of a full-screen dialog sat behind it). The web has no
 * on-screen keyboard to avoid.
 */
const KeyboardFrame = ({ children }: { children: React.ReactNode }) => (
  // Outside the keyboard's padding: the portals are placed in window
  // coordinates, so their layer must cover the whole window.
  <ClickBoundary>
    <PortalHost>
      {Platform.OS === "web" ? (
        children
      ) : (
        <KeyboardAvoidingView behavior="padding" style={styles.frame}>
          {children}
        </KeyboardAvoidingView>
      )}
    </PortalHost>
  </ClickBoundary>
);

export default KeyboardFrame;

const styles = StyleSheet.create({ frame: { flex: 1 } });
