import React, { useMemo } from "react";
import { Pressable, View, Text, StyleSheet, Platform } from "react-native";
import Icons from "./Glyph";
import { useTheme, getGlowStyles } from "../providers/ThemeProvider";
import { useInteractionFeedback } from "../providers/InteractionFeedback";
import { PressableState } from "./types";
import { a11yState } from "./internal/a11yState";
import { useDensity, type Density } from "../providers/Density";

export interface CheckboxProps {
  label?: string;
  /** The accessible name of a checkbox without a visible `label` (a row's box in a grid). Defaults to `label`. */
  accessibilityLabel?: string;
  labelPosition?: "left" | "right";
  checked: boolean;
  /** Mixed state (e.g. "select all" with partial selection); overrides the checkmark. */
  indeterminate?: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  error?: boolean;
  /**
   * `"dense"` takes away the 8 px above and below the 40 px touch area, so a row of a list holding a
   * box is no taller than its own content. Inherits the nearest `DensityProvider`. Defaults to
   * `"normal"`.
   */
  density?: Density;
  /**
   * Report the toggle to `ThemeProvider`'s `onInteractionFeedback` (haptics).
   * Defaults to true.
   */
  feedback?: boolean;
}

const Checkbox = ({
  label,
  accessibilityLabel,
  labelPosition = "right",
  checked,
  indeterminate,
  onValueChange,
  disabled,
  error,
  density,
  feedback = true,
}: CheckboxProps) => {
  const dense = useDensity(density) === "dense";
  const { theme } = useTheme();
  const emitFeedback = useInteractionFeedback(feedback);

  const filled = checked || !!indeterminate;

  const checkboxColor = useMemo(
    () =>
      error
        ? theme.colors.error
        : filled
          ? theme.colors.primary
          : theme.colors.onSurfaceVariant,
    [error, filled, theme.colors],
  );

  const labelComponent = useMemo(() => {
    if (!label) return null;

    return (
      <Text
        style={[
          theme.typography.bodyLarge,
          { color: theme.colors.onSurface },
          labelPosition === "left" ? { marginRight: 12 } : { marginLeft: 12 },
        ]}
      >
        {label}
      </Text>
    );
  }, [label, labelPosition, theme.typography, theme.colors]);

  return (
    <Pressable
      onPress={() => {
        emitFeedback("toggle");
        onValueChange(!checked);
      }}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityRole="checkbox"
      {...a11yState("checkbox", {
        checked: indeterminate ? "mixed" : checked,
        disabled,
      })}
      disabled={disabled}
      style={[
        styles.wrapper,
        dense && styles.wrapperDense,
        { opacity: disabled ? 0.38 : 1 },
      ]}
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
    ...Platform.select({
      web: { cursor: "pointer" },
    }),
  },
  wrapperDense: { paddingVertical: 0 },
  container: {
    width: 40,
    height: 40,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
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
