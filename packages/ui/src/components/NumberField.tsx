import React, { useState, useMemo, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  StyleSheet,
  Platform,
  ViewStyle,
  TextStyle,
  type StyleProp,
} from "react-native";

import Icons from "./Glyph";
import { useTheme, Theme, getGlowStyles } from "../providers/ThemeProvider";
import { PressableState } from "./types";
import { useFieldLabel } from "./internal/fieldLabel";
import { useDensity, type Density } from "../providers/Density";
import { a11yState } from "./internal/a11yState";

export interface NumberFieldProps {
  label?: string;
  value: number;
  onChange: (val: number) => void;
  /** How much the buttons add or take away. A fraction (`0.5`) is fine. */
  step?: number;
  /** No lower limit when unset. */
  min?: number;
  /** No upper limit when unset. */
  max?: number;
  disabled?: boolean;
  /**
   * How the number is written while the field is not being edited: `8` as
   * `"08:00"`. The value stays a number: `onChange` still receives a number,
   * and focusing the field shows the plain number to type over.
   */
  format?: (value: number) => string;
  /**
   * `false` leaves out the minus and plus buttons: a plain field for an amount
   * or a range, typed rather than stepped. Defaults to `true`.
   */
  stepper?: boolean;
  /** Where the number sits in the field. `"right"` is for amounts, `"left"` for a field read like text. Defaults to `"center"`. */
  align?: "left" | "center" | "right";
  /**
   * `"dense"` draws a 40 px field with 14 px text, 12 px under it, as a dense `Input`: a quantity in
   * the row of a list. Inherits the nearest `DensityProvider`; defaults to `"normal"` (52 px).
   */
  density?: Density;
  /**
   * A 28 px field with an 8 px corner and nothing under it, for a number set in the line of a row of text (a
   * threshold in a list of rules). Reads as `"dense"` otherwise. Defaults to `false`.
   */
  compact?: boolean;
  /** Text before the number inside the field, in the quiet colour: a currency sign (`€`). Left out, nothing is drawn. */
  prefix?: string;
  /** Text after the number inside the field, in the quiet colour: a unit (`bancali`). Left out, nothing is drawn. */
  suffix?: string;
  /** The wrapper's style: `{ flex: 1 }` to fill a row, the width is 160 otherwise. */
  style?: StyleProp<ViewStyle>;
}

/** Decimal places of a number as written, so `0.1 + 0.2` can come back as `0.3`. */
const decimals = (n: number) => (String(n).split(".")[1] ?? "").length;

const NumberField = ({
  label,
  value,
  onChange,
  step = 1,
  min: lowest,
  max: highest,
  disabled,
  format,
  stepper = true,
  align = "center",
  density,
  compact = false,
  prefix,
  suffix,
  style,
}: NumberFieldProps) => {
  const dense = useDensity(density) === "dense" || compact;
  const [isFocused, setIsFocused] = useState(false);
  const [text, setText] = useState(String(value));
  const [prevValue, setPrevValue] = useState(value);
  const { theme } = useTheme();
  const tie = useFieldLabel();
  const styles = useMemo(
    () => makeStyles(theme, dense, compact),
    [theme, dense, compact],
  );
  const affixed = !!prefix || !!suffix;
  const min = lowest ?? -Infinity;
  const max = highest ?? Infinity;

  // Keep the editable text in sync with external value changes
  // (render-time adjustment instead of an effect)
  if (prevValue !== value) {
    setPrevValue(value);
    setText(String(value));
  }

  const commitText = useCallback(() => {
    // A decimal comma counts as a point: "1,75" is 1.75.
    const num = parseFloat(text.replace(",", "."));
    const next = isNaN(num) ? value : Math.min(max, Math.max(min, num));
    setText(String(next));
    if (next !== value) onChange(next);
  }, [text, min, max, value, onChange]);

  const stepped = useCallback(
    (delta: number) =>
      Number(
        (value + delta).toFixed(Math.max(decimals(value), decimals(step))),
      ),
    [value, step],
  );

  const handleIncrement = useCallback(() => {
    if (value + step <= max) onChange(stepped(step));
  }, [value, step, max, onChange, stepped]);

  const handleDecrement = useCallback(() => {
    if (value - step >= min) onChange(stepped(-step));
  }, [value, step, min, onChange, stepped]);

  return (
    <View style={[styles.wrapper, disabled && { opacity: 0.38 }, style]}>
      {!!label && (
        <Text
          {...tie.label}
          style={[
            theme.typography.labelMedium,
            styles.staticLabel,
            {
              color: isFocused
                ? theme.colors.primary
                : theme.colors.onSurfaceVariant,
            },
          ]}
        >
          {label}
        </Text>
      )}

      <View style={[styles.container, getGlowStyles(theme, isFocused)]}>
        {stepper && (
          <Pressable
            onPress={handleDecrement}
            accessibilityRole="button"
            accessibilityLabel={`Decrement ${label || "value"}`}
            disabled={disabled || value - step < min}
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
                disabled || value - step < min
                  ? theme.colors.onSurfaceVariant
                  : theme.colors.primary
              }
            />
          </Pressable>
        )}

        <View
          style={[
            styles.inputWrapper,
            !stepper && styles.inputAlone,
            affixed && styles.inputAffixed,
          ]}
        >
          {!!prefix && (
            <Text style={[theme.typography.bodyMedium, styles.affix]}>
              {prefix}
            </Text>
          )}
          <TextInput
            accessibilityLabel={label}
            {...a11yState("textbox", { disabled })}
            {...(label ? tie.input : null)}
            keyboardType="decimal-pad"
            value={format && !isFocused ? format(value) : text}
            onChangeText={(txt) => {
              // Allow intermediate states like "" or "-" while typing
              if (/^-?\d*([.,]\d*)?$/.test(txt)) setText(txt);
            }}
            onFocus={() => setIsFocused(true)}
            onBlur={() => {
              setIsFocused(false);
              commitText();
            }}
            onSubmitEditing={commitText}
            style={[
              dense ? theme.typography.bodyMedium : theme.typography.bodyLarge,
              styles.input,
              affixed && styles.inputBeside,
              { color: theme.colors.onSurface, textAlign: align },
            ]}
            textAlign={align}
            placeholder="0"
            underlineColorAndroid="transparent"
            placeholderTextColor={theme.colors.onSurfaceVariant}
            editable={!disabled}
          />
          {!!suffix && (
            <Text style={[theme.typography.bodyMedium, styles.affix]}>
              {suffix}
            </Text>
          )}
        </View>

        {stepper && (
          <Pressable
            onPress={handleIncrement}
            accessibilityRole="button"
            accessibilityLabel={`Increment ${label || "value"}`}
            disabled={disabled || value + step > max}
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
                disabled || value + step > max
                  ? theme.colors.onSurfaceVariant
                  : theme.colors.primary
              }
            />
          </Pressable>
        )}
      </View>
    </View>
  );
};

export default NumberField;

type NumberFieldStyles = {
  wrapper: ViewStyle;
  staticLabel: TextStyle;
  container: ViewStyle;
  inputWrapper: ViewStyle;
  inputAlone: ViewStyle;
  inputAffixed: ViewStyle;
  inputBeside: TextStyle;
  affix: TextStyle;
  input: TextStyle;
  button: ViewStyle;
};

const makeStyles: (
  theme: Theme,
  dense: boolean,
  compact: boolean,
) => StyleSheet.NamedStyles<NumberFieldStyles> = (
  theme: Theme,
  dense: boolean,
  compact: boolean,
) =>
  StyleSheet.create({
    wrapper: {
      marginBottom: compact ? 0 : dense ? 12 : 20,
      width: 160, // Number fields are usually narrower than standard inputs
    },
    staticLabel: {
      marginBottom: 8,
      marginLeft: 4,
      fontWeight: "500",
    },
    container: {
      height: compact ? theme.spacing.xl - theme.spacing.xs : dense ? 40 : 52,
      flexDirection: "row",
      alignItems: "center",
      borderRadius: compact ? theme.shape.small : 12,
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
    // Without the buttons the field has no sides to divide from them.
    inputAlone: {
      borderLeftWidth: 0,
      borderRightWidth: 0,
      paddingHorizontal: 12,
    },
    // With an affix the number shares the row with it, instead of filling it.
    inputAffixed: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s - theme.spacing.xs / 2,
      paddingHorizontal: 12,
    },
    inputBeside: { flex: 1, width: undefined },
    affix: { color: theme.colors.onSurfaceVariant },
    input: {
      height: "100%",
      width: "100%",
      textAlign: "center",
      ...(dense ? null : { fontSize: 18 }),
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
      width: compact ? theme.spacing.xl - theme.spacing.xs : dense ? 40 : 48,
      height: "100%",
      justifyContent: "center",
      alignItems: "center",
    },
  });
