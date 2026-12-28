import React, { useMemo } from "react";
import { Pressable, View, Text, StyleSheet, Platform } from "react-native";
import { useTheme, getGlowStyles } from "../providers/ThemeProvider";
import { useInteractionFeedback } from "../providers/InteractionFeedback";
import { PressableState } from "./types";
import { a11yState } from "./internal/a11yState";

export interface RadioButtonProps {
  label?: string;
  labelPosition?: "left" | "right";
  selected: boolean;
  onPress: () => void;
  disabled?: boolean;
  error?: boolean;
  /**
   * Report the selection to `ThemeProvider`'s `onInteractionFeedback` (haptics).
   * Defaults to true.
   */
  feedback?: boolean;
  /**
   * Draws the radio in a 24 px box with a 16 px circle instead of 40 and 20, and no padding
   * around it, for a radio set in a dense row. Defaults to false.
   */
  dense?: boolean;
}

const RadioButton = ({
  label,
  labelPosition = "right",
  selected,
  onPress,
  disabled,
  error,
  feedback = true,
  dense = false,
}: RadioButtonProps) => {
  const { theme } = useTheme();
  const emitFeedback = useInteractionFeedback(feedback);

  const radioColor = useMemo(
    () =>
      error
        ? theme.colors.error
        : selected
          ? theme.colors.primary
          : theme.colors.onSurfaceVariant,
    [error, selected, theme.colors],
  );

  const labelComponent = useMemo(() => {
    if (!label) return null;

    return (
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
  }, [label, labelPosition, theme.typography, theme.colors]);

  return (
    <Pressable
      onPress={() => {
        emitFeedback("selection");
        onPress();
      }}
      accessibilityLabel={label}
      accessibilityRole="radio"
      {...a11yState("radio", { selected, disabled })}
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

          <View style={[styles.container, dense && styles.containerDense]}>
            {/* State Layer (Hover/Pressed Effect) */}
            <View
              style={[
                styles.stateLayer,
                dense && styles.containerDense,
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

            {/* The Actual Radio */}
            <View
              style={[
                styles.circle,
                dense && styles.circleDense,
                { borderColor: radioColor },
                (hovered || pressed) &&
                  getGlowStyles(theme, true, error ? "error" : undefined),
                (hovered || pressed) && { borderRadius: dense ? 8 : 10 },
              ]}
            >
              {selected && (
                <View
                  style={[
                    styles.dot,
                    dense && styles.dotDense,
                    { backgroundColor: radioColor },
                  ]}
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

export interface RadioOption {
  id: string;
  label: string;
  value: any;
  /** Disables only this option. */
  disabled?: boolean;
}

export interface RadioGroupProps {
  label?: string;
  options: RadioOption[];
  value: any;
  onValueChange: (value: any) => void;
  direction?: "column" | "row";
  disabled?: boolean;
  error?: string;
  /**
   * Report each selection to `ThemeProvider`'s `onInteractionFeedback` (haptics).
   * Defaults to true.
   */
  feedback?: boolean;
}

export const RadioGroup = ({
  label,
  options,
  value,
  onValueChange,
  direction = "column",
  disabled,
  error,
  feedback = true,
}: RadioGroupProps) => {
  const { theme } = useTheme();

  return (
    <View
      accessibilityRole={(Platform.OS === "web" ? "radiogroup" : "none") as any}
    >
      {!!label && (
        <Text
          style={[
            theme.typography.bodySmall,
            { color: theme.colors.primary, marginBottom: 4, marginLeft: 4 },
          ]}
        >
          {label}
        </Text>
      )}
      <View style={{ flexDirection: direction, flexWrap: "wrap" }}>
        {options.map((option) => (
          <View
            key={option.id}
            style={direction === "row" && { marginRight: 16 }}
          >
            <RadioButton
              label={option.label}
              selected={value === option.value}
              onPress={() => onValueChange(option.value)}
              disabled={disabled || option.disabled}
              error={!!error}
              feedback={feedback}
            />
          </View>
        ))}
      </View>
      {!!error && (
        <Text
          style={[
            theme.typography.bodySmall,
            { color: theme.colors.error, marginTop: 4, marginLeft: 16 },
          ]}
        >
          {error}
        </Text>
      )}
    </View>
  );
};

export default RadioButton;

const styles = StyleSheet.create({
  wrapper: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    alignSelf: "flex-start",
    // In a narrow parent (a table cell) the label wraps instead of running past it.
    flexShrink: 1,
    ...Platform.select({
      web: { cursor: "pointer" },
    }),
  },
  wrapperDense: { paddingVertical: 0 },
  containerDense: { width: 24, height: 24, borderRadius: 12 },
  circleDense: { width: 16, height: 16, borderRadius: 8 },
  dotDense: { width: 8, height: 8, borderRadius: 4 },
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
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
});
