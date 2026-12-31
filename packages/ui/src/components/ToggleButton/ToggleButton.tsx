import React from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  Platform,
  ViewStyle,
  StyleProp,
} from "react-native";
import Icons from "../Glyph";
import Tooltip from "../Tooltip";
import { useTheme, getFocusRing } from "../../providers/ThemeProvider";
import { MaterialCommunityIconsGlyphs, PressableState } from "../types";
import { a11yState } from "../internal/a11yState";

export interface ToggleButtonProps {
  icon?: MaterialCommunityIconsGlyphs;
  label?: string;
  active: boolean;
  onPress: () => void;
  isFirst?: boolean;
  isLast?: boolean;
  disabled?: boolean;
  /** Stretch to an equal share of the group's width. */
  grow?: boolean;
  /**
   * Swap the leading glyph for a check mark while selected — the M3 segmented
   * button affordance that tells "selected" apart from "just highlighted".
   */
  showSelectedCheck?: boolean;
  /**
   * Shown on hover and keyboard focus on the web (on a phone the button takes
   * the long press itself, so no tip appears); on every platform it names the
   * button for screen readers when it has no `label`.
   */
  tooltip?: string;
  /** Accessibility role. The group sets this per its selection mode. */
  accessibilityRole?: "radio" | "checkbox" | "button";
  style?: StyleProp<ViewStyle>;
  /** Finds the button in tests. */
  testID?: string;
}

const ToggleButton = ({
  icon,
  label,
  active,
  onPress,
  isFirst,
  isLast,
  disabled = false,
  grow = false,
  showSelectedCheck = false,
  tooltip,
  accessibilityRole = "button",
  style,
  testID,
}: ToggleButtonProps) => {
  const { theme } = useTheme();

  const glyph = showSelectedCheck && active ? "check" : icon;
  const contentColor = active
    ? theme.colors.onSecondaryContainer
    : theme.colors.onSurfaceVariant;

  const button = (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityLabel={
        label || tooltip || (icon ? `${icon} toggle button` : "Toggle Button")
      }
      accessibilityRole={accessibilityRole}
      {...a11yState(accessibilityRole, {
        selected: active,
        checked: active,
        disabled,
      })}
      style={({ hovered, pressed }: PressableState) => [
        styles.button,
        grow && styles.grow,
        disabled && styles.disabled,
        style,
        {
          backgroundColor: active
            ? theme.colors.secondaryContainer
            : hovered && !disabled
              ? theme.colors.surfaceContainerHigh
              : "transparent",
          borderColor: theme.colors.outline,
          borderLeftWidth: isFirst ? 1 : 0.5,
          borderRightWidth: isLast ? 1 : 0.5,
          borderTopWidth: 1,
          borderBottomWidth: 1,
          borderTopLeftRadius: isFirst ? 20 : 0,
          borderBottomLeftRadius: isFirst ? 20 : 0,
          borderTopRightRadius: isLast ? 20 : 0,
          borderBottomRightRadius: isLast ? 20 : 0,
        },
        (hovered || pressed) && !disabled && getFocusRing(theme),
      ]}
      {...(Platform.OS === "android" &&
        !disabled && {
          android_ripple: { color: theme.colors.onPrimary },
        })}
    >
      {!!glyph && <Icons name={glyph} size={18} color={contentColor} />}
      {!!label && (
        <Text
          numberOfLines={1}
          style={[
            theme.typography.labelLarge,
            {
              flexShrink: 1,
              color: active
                ? theme.colors.onSecondaryContainer
                : theme.colors.onSurface,
              marginLeft: glyph ? 8 : 0,
            },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );

  if (!tooltip) return button;
  return (
    // The segment keeps its own name and role: the wrapper is not one more
    // element for a screen reader to stop on.
    <Tooltip
      content={tooltip}
      anchorAccessible={false}
      style={grow ? styles.grow : styles.shrink}
    >
      {button}
    </Tooltip>
  );
};

export default ToggleButton;

const styles = StyleSheet.create({
  button: {
    height: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    // Narrower than its labels, the group shrinks its segments and their
    // labels end in an ellipsis rather than running off the screen.
    flexShrink: 1,
    ...Platform.select({
      web: { cursor: "pointer", transition: "all 0.2s" },
    }),
  },
  grow: {
    flex: 1,
  },
  shrink: {
    flexShrink: 1,
  },
  disabled: {
    opacity: 0.38,
  },
});
