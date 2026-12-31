import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Platform,
  StyleProp,
  ViewStyle,
  TextStyle,
} from "react-native";

import Icons from "./Glyph";
import { useTheme, Theme, getGlowStyles } from "../providers/ThemeProvider";
import { PressableState } from "./types";
import { fieldAria, useFieldLabel } from "./internal/fieldLabel";
import { a11yState } from "./internal/a11yState";
import { roundLike } from "./internal/decimals";
import { useFormImplicitSubmit } from "./Form";
import HelperText from "./HelperText";

export interface NumberFieldProps {
  label?: string;
  /** The field is empty while there is no number (`undefined`, `null`, `NaN`). */
  value: number;
  onChange: (val: number) => void;
  /** How much the buttons add or take away. A fraction (`0.5`) is fine. */
  step?: number;
  /** No lower limit when unset. */
  min?: number;
  /** No upper limit when unset. */
  max?: number;
  error?: string;
  /** Supporting text below the field; hidden while an error is shown. */
  helperText?: string;
  /** Marks the label with an asterisk. */
  required?: boolean;
  disabled?: boolean;
  /** Called when the text field gains focus. */
  onFocus?: () => void;
  /** Called when the text field loses focus, after `onChange` with what was typed. */
  onBlur?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Of the text field, for tests. */
  testID?: string;
}

const isNumber = (value: unknown): value is number =>
  typeof value === "number" && !Number.isNaN(value);

const toText = (value: unknown) => (isNumber(value) ? String(value) : "");

const NumberField = ({
  label,
  value,
  onChange,
  step = 1,
  min: lowest,
  max: highest,
  error,
  helperText,
  required,
  disabled,
  onFocus,
  onBlur,
  style,
  testID,
}: NumberFieldProps) => {
  const [isFocused, setIsFocused] = useState(false);
  const [text, setText] = useState(toText(value));
  const [prevValue, setPrevValue] = useState(value);
  const { theme } = useTheme();
  const tie = useFieldLabel();
  const submitForm = useFormImplicitSubmit();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const min = lowest ?? -Infinity;
  const max = highest ?? Infinity;

  // Keep the editable text in sync with external value changes
  // (render-time adjustment instead of an effect)
  // (`Object.is`: NaN differs from itself, and rendered without end)
  if (!Object.is(prevValue, value)) {
    setPrevValue(value);
    setText(toText(value));
  }

  const clamp = (num: number) => Math.min(max, Math.max(min, num));

  const commitText = () => {
    // A decimal comma counts as a point: "1,75" is 1.75.
    const num = parseFloat(text.replace(",", "."));
    const next = isNaN(num) ? value : clamp(num);
    setText(toText(next));
    if (!Object.is(next, value)) onChange(next);
  };

  // Rounded before it is compared: 0.2 + 0.1 is over a `max` of 0.3. An empty
  // field counts from 0, or from the limit nearest to it.
  const stepped = (delta: number) =>
    isNumber(value) ? roundLike(value + delta, value, step) : clamp(delta);
  const canDecrement = !disabled && stepped(-step) >= min;
  const canIncrement = !disabled && stepped(step) <= max;

  return (
    <View style={[styles.wrapper, disabled && { opacity: 0.38 }, style]}>
      {!!label && (
        <Text
          {...tie.label}
          style={[
            theme.typography.labelMedium,
            styles.staticLabel,
            {
              color: error
                ? theme.colors.error
                : isFocused
                  ? theme.colors.primary
                  : theme.colors.onSurfaceVariant,
            },
          ]}
        >
          {required ? `${label} *` : label}
        </Text>
      )}

      <View style={[styles.container, getGlowStyles(theme, isFocused, error)]}>
        <Pressable
          onPress={() => onChange(stepped(-step))}
          accessibilityRole="button"
          accessibilityLabel={`Decrement ${label || "value"}`}
          disabled={!canDecrement}
          style={({ hovered }: PressableState) => [
            styles.button,
            {
              backgroundColor: hovered
                ? theme.colors.surfaceContainerHigh
                : "transparent",
            },
          ]}
        >
          <Icons
            name="minus"
            size={20}
            color={
              canDecrement
                ? theme.colors.primary
                : theme.colors.onSurfaceVariant
            }
          />
        </Pressable>

        <View style={styles.inputWrapper}>
          <TextInput
            accessibilityLabel={label}
            {...a11yState("textbox", { disabled })}
            {...fieldAria(error, required)}
            {...(label ? tie.input : null)}
            testID={testID}
            keyboardType="decimal-pad"
            value={text}
            onChangeText={(txt) => {
              // Allow intermediate states like "" or "-" while typing
              if (/^-?\d*([.,]\d*)?$/.test(txt)) setText(txt);
            }}
            onFocus={() => {
              setIsFocused(true);
              onFocus?.();
            }}
            onBlur={() => {
              setIsFocused(false);
              commitText();
              onBlur?.();
            }}
            onSubmitEditing={() => {
              commitText();
              // Handling the key here keeps the browser from submitting the
              // form. After the render the new number causes, so an app that
              // holds it in its own state submits it too.
              if (submitForm) setTimeout(submitForm, 0);
            }}
            style={[
              theme.typography.bodyLarge,
              styles.input,
              { color: theme.colors.onSurface },
            ]}
            textAlign="center"
            placeholder="0"
            underlineColorAndroid="transparent"
            placeholderTextColor={theme.colors.onSurfaceVariant}
            editable={!disabled}
          />
        </View>

        <Pressable
          onPress={() => onChange(stepped(step))}
          accessibilityRole="button"
          accessibilityLabel={`Increment ${label || "value"}`}
          disabled={!canIncrement}
          style={({ hovered }: PressableState) => [
            styles.button,
            {
              backgroundColor: hovered
                ? theme.colors.surfaceContainerHigh
                : "transparent",
            },
          ]}
        >
          <Icons
            name="plus"
            size={20}
            color={
              canIncrement
                ? theme.colors.primary
                : theme.colors.onSurfaceVariant
            }
          />
        </Pressable>
      </View>

      {!!(error || helperText) && (
        <HelperText type={error ? "error" : "info"} padding="none">
          {error || helperText}
        </HelperText>
      )}
    </View>
  );
};

export default NumberField;

type NumberFieldStyles = {
  wrapper: ViewStyle;
  staticLabel: TextStyle;
  container: ViewStyle;
  inputWrapper: ViewStyle;
  input: TextStyle;
  button: ViewStyle;
};

const makeStyles: (
  theme: Theme,
) => StyleSheet.NamedStyles<NumberFieldStyles> = (theme: Theme) =>
  StyleSheet.create({
    wrapper: {
      marginBottom: 20,
      width: 160, // Number fields are usually narrower than standard inputs
    },
    staticLabel: {
      marginBottom: 8,
      marginLeft: 4,
      fontWeight: "500",
    },
    container: {
      height: 52,
      flexDirection: "row",
      alignItems: "center",
      borderRadius: 12,
      borderWidth: 1,
      overflow: "hidden",
      backgroundColor: theme.colors.surface,
    },
    inputWrapper: {
      flex: 1,
      height: "100%",
      justifyContent: "center",
      borderLeftWidth: 1,
      borderRightWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },
    input: {
      height: "100%",
      width: "100%",
      textAlign: "center",
      fontSize: 18,
      paddingHorizontal: 0,
      margin: 0,
      ...Platform.select({
        web: {
          outlineStyle: "none",
          // Removes arrows/spinners in browsers like Chrome/Safari
          appearance: "none",
        },
      }),
    },
    button: {
      width: 48,
      height: "100%",
      justifyContent: "center",
      alignItems: "center",
    },
  });
