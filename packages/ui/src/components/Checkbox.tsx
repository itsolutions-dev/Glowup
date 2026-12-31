import React from "react";
import { Pressable, View, Text, StyleSheet, Platform } from "react-native";
import Icons from "./Glyph";
import { useTheme, getGlowStyles } from "../providers/ThemeProvider";
import { useInteractionFeedback } from "../providers/InteractionFeedback";
import { PressableState } from "./types";
import { a11yState } from "./internal/a11yState";

export interface CheckboxProps {
  label?: string;
  /**
   * The name a screen reader says, for a checkbox drawn without `label` (the
   * one that selects a table row). Defaults to `label`.
   */
  accessibilityLabel?: string;
  labelPosition?: "left" | "right";
  checked: boolean;
  /** Mixed state (e.g. "select all" with partial selection); overrides the checkmark. */
  indeterminate?: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  error?: boolean;
  /**
   * Report the toggle to `ThemeProvider`'s `onInteractionFeedback` (haptics).
   * Defaults to true.
   */
  feedback?: boolean;
  /** Finds the checkbox in tests: on the pressable that toggles it. */
  testID?: string;
}

const Checkbox = ({
  label,
  accessibilityLabel = label,
  labelPosition = "right",
  checked,
  indeterminate,
  onValueChange,
  disabled,
  error,
  feedback = true,
  testID,
}: CheckboxProps) => {
  const { theme } = useTheme();
  const emitFeedback = useInteractionFeedback(feedback);

  const filled = checked || !!indeterminate;

  const checkboxColor = error
    ? theme.colors.error
    : filled
      ? theme.colors.primary
      : theme.colors.onSurfaceVariant;

  const labelComponent = !!label && (
    <Text
      style={[
        theme.typography.bodyLarge,
        { color: theme.colors.onSurface, flexShrink: 1 },
        labelPosition === "left" ? { marginRight: 12 } : { marginLeft: 12 },
      ]}
    >
      {label}
    </Text>
  );

  return (
    <Pressable
      onPress={() => {
        emitFeedback("toggle");
        onValueChange(!checked);
      }}
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="checkbox"
      {...a11yState("checkbox", {
        checked: indeterminate ? "mixed" : checked,
        disabled,
      })}
      disabled={disabled}
      style={[styles.wrapper, { opacity: disabled ? 0.38 : 1 }]}
    >
      {({ hovered, pressed }: PressableState) => (
        <>
          {labelPosition === "left" && labelComponent}

          <View style={styles.container}>
            {/* State Layer (Hover/Pressed Effect) */}
            <View
              style={[
                styles.stateLayer,
                {
                  backgroundColor: pressed
                    ? theme.colors.primary
                    : hovered
                      ? theme.colors.onSurface
                      : "transparent",
                  opacity: pressed ? 0.12 : hovered ? 0.08 : 0,
                },
              ]}
            />

            {/* The Actual Box */}
            <View
              style={[
                styles.box,
                {
                  borderColor: checkboxColor,
                  backgroundColor: filled ? checkboxColor : "transparent",
                  borderWidth: filled ? 0 : 2,
                },
                (hovered || pressed) &&
                  getGlowStyles(theme, true, error ? "error" : undefined),
              ]}
            >
              {filled && (
                <Icons
                  name={indeterminate ? "minus" : "check"}
                  size={14}
                  color={theme.colors.onPrimary}
                />
              )}
            </View>
          </View>

          {labelPosition === "right" && labelComponent}
        </>
      )}
    </Pressable>
  );
};

export default Checkbox;

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    alignSelf: "flex-start",
    // As in RadioButton: a long label wraps instead of running past its parent.
    flexShrink: 1,
    ...Platform.select({
      web: { cursor: "pointer" },
    }),
  },
  container: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    flexShrink: 0,
  },
  stateLayer: {
    position: "absolute",
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  box: {
    width: 18,
    height: 18,
    borderRadius: 2,
    alignItems: "center",
    justifyContent: "center",
  },
});
