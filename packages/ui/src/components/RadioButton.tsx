import React from "react";
import {
  Pressable,
  View,
  Text,
  StyleSheet,
  Platform,
  StyleProp,
  ViewStyle,
} from "react-native";
import { useTheme, getGlowStyles } from "../providers/ThemeProvider";
import { useInteractionFeedback } from "../providers/InteractionFeedback";
import { PressableState } from "./types";
import { a11yState } from "./internal/a11yState";
import { fieldAria } from "./internal/fieldLabel";

export interface RadioButtonProps {
  label?: string;
  /** The name a screen reader says, for a radio drawn without `label`. Defaults to `label`. */
  accessibilityLabel?: string;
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
  /** Finds the radio in tests: on the pressable that selects it. */
  testID?: string;
}

const RadioButton = ({
  label,
  accessibilityLabel = label,
  labelPosition = "right",
  selected,
  onPress,
  disabled,
  error,
  feedback = true,
  testID,
}: RadioButtonProps) => {
  const { theme } = useTheme();
  const emitFeedback = useInteractionFeedback(feedback);

  const radioColor = error
    ? theme.colors.error
    : selected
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
        emitFeedback("selection");
        onPress();
      }}
      testID={testID}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="radio"
      {...a11yState("radio", { selected, disabled })}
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

            {/* The Actual Radio */}
            <View
              style={[
                styles.circle,
                { borderColor: radioColor },
                (hovered || pressed) &&
                  getGlowStyles(theme, true, error ? "error" : undefined),
                (hovered || pressed) && { borderRadius: 10 },
              ]}
            >
              {selected && (
                <View style={[styles.dot, { backgroundColor: radioColor }]} />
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
  /** Marks the label with an asterisk. */
  required?: boolean;
  error?: string;
  /** Supporting text below the options; hidden while an error is shown. */
  helperText?: string;
  /**
   * Report each selection to `ThemeProvider`'s `onInteractionFeedback` (haptics).
   * Defaults to true.
   */
  feedback?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

export const RadioGroup = ({
  label,
  options,
  value,
  onValueChange,
  direction = "column",
  disabled,
  required,
  error,
  helperText,
  feedback = true,
  style,
  testID,
}: RadioGroupProps) => {
  const { theme } = useTheme();

  return (
    <View
      style={style}
      testID={testID}
      accessibilityRole={(Platform.OS === "web" ? "radiogroup" : "none") as any}
      accessibilityLabel={label}
      {...fieldAria(error, required)}
    >
      {!!label && (
        <Text
          style={[
            theme.typography.bodySmall,
            { color: theme.colors.primary, marginBottom: 4, marginLeft: 4 },
          ]}
        >
          {required ? `${label} *` : label}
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
              // Pressing the selected option again selects nothing new.
              feedback={feedback && value !== option.value}
            />
          </View>
        ))}
      </View>
      {!!(error || helperText) && (
        <Text
          accessibilityLiveRegion={error ? "polite" : "none"}
          style={[
            theme.typography.bodySmall,
            {
              color: error ? theme.colors.error : theme.colors.onSurfaceVariant,
              marginTop: 4,
              marginLeft: 16,
            },
          ]}
        >
          {error || helperText}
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
