import type { TextStyle } from "react-native";

/**
 * Out of sight but still in the accessibility tree, which `display: none` would
 * take a live region out of. Screen readers read what is transparent.
 */
export const visuallyHidden: TextStyle = {
  position: "absolute",
  width: 1,
  height: 1,
  overflow: "hidden",
  opacity: 0,
};
