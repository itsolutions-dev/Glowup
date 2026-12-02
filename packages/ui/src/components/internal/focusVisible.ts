import { Platform } from "react-native";

/**
 * Whether a focused control draws its focus ring. On the web only when the
 * browser would (`:focus-visible`: reached with Tab, not clicked): a clicked
 * drawer item kept its ring until the next click elsewhere. On iOS and Android
 * focus only comes from a keyboard, so a focused control always draws it.
 * Read during render: react-native-web re-renders a `Pressable` on focus, when
 * `document.activeElement` is already the control.
 */
export const focusVisible = (focused: boolean | undefined): boolean => {
  if (!focused) return false;
  if (Platform.OS !== "web" || typeof document === "undefined") return true;
  try {
    return document.activeElement?.matches(":focus-visible") ?? true;
  } catch {
    // An engine that cannot parse the selector keeps the ring.
    return true;
  }
};
