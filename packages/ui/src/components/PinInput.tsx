import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Platform,
  StyleSheet,
  StyleProp,
  ViewStyle,
  NativeSyntheticEvent,
  TextInputKeyPressEventData,
} from "react-native";
import { Theme, useTheme, getGlowStyles } from "../providers/ThemeProvider";
import HelperText from "./HelperText";
import { a11yState } from "./internal/a11yState";
import { fieldAria } from "./internal/fieldLabel";

export interface PinInputProps {
  /** Number of cells. Defaults to 6. */
  length?: number;
  value: string;
  /** Called with the whole code, not the single cell, on every edit. */
  onChange: (value: string) => void;
  /** Fired once the last cell is filled. */
  onComplete?: (value: string) => void;
  /** Called when focus leaves the row, not when it moves to the next cell. */
  onBlur?: () => void;
  /** Renders dots instead of characters. */
  mask?: boolean;
  /** Restricts the accepted characters. Defaults to `"numeric"`. */
  type?: "numeric" | "alphanumeric";
  /**
   * Cell style: `"outlined"` draws each cell as a bordered box on the surface,
   * `"filled"` as a tinted box that shows its border only while focused or in
   * error. Defaults to `"outlined"`.
   */
  variant?: "filled" | "outlined";
  label?: string;
  error?: string;
  /** Supporting text below the cells; hidden while an error is shown. */
  helperText?: string;
  required?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Cell edge length. Defaults to 48. */
  cellSize?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const PATTERNS: Record<NonNullable<PinInputProps["type"]>, RegExp> = {
  numeric: /[^0-9]/g,
  alphanumeric: /[^0-9a-zA-Z]/g,
};

/**
 * A later cell typed first pads the code with spaces: as long as the code, but
 * not complete until every cell holds a character.
 */
const isComplete = (code: string, length: number) =>
  code.length >= length && !code.slice(0, length).includes(" ");

/**
 * One-time-code / PIN entry: a row of single-character cells that behaves like
 * one field. Typing advances, Backspace retreats, and pasting a whole code
 * into any cell fills the row.
 */
const PinInput = ({
  length = 6,
  value: code,
  onChange,
  onComplete,
  onBlur,
  mask = false,
  type = "numeric",
  variant = "outlined",
  label,
  error,
  helperText,
  required,
  disabled,
  autoFocus,
  cellSize = 48,
  style,
  testID,
}: PinInputProps) => {
  // A form's field can start without a value.
  const value = code ?? "";
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const inputs = useRef<(TextInput | null)[]>([]);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);

  const sanitize = (raw: string) =>
    raw.replace(PATTERNS[type], "").slice(0, length);
  // A space only holds the place of a cell not typed yet.
  const characters = value
    .slice(0, length)
    .split("")
    .map((character) => character.trim());

  // Report completion once, on the transition into a full code.
  const wasComplete = useRef(isComplete(value, length));
  useEffect(() => {
    const complete = isComplete(value, length);
    if (complete && !wasComplete.current) onComplete?.(value);
    wasComplete.current = complete;
  }, [value, length, onComplete]);

  // The next cell takes focus after this one loses it: look again in a moment.
  const leaving = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(leaving.current), []);
  const handleBlur = () => {
    setFocusedIndex(null);
    if (!onBlur) return;
    clearTimeout(leaving.current);
    leaving.current = setTimeout(() => {
      if (!inputs.current.some((input) => input?.isFocused())) onBlur();
    }, 0);
  };

  const focusCell = (index: number) => {
    if (index < 0 || index >= length) return;
    inputs.current[index]?.focus();
  };

  const handleChange = (index: number, raw: string) => {
    const cleaned = sanitize(raw);
    if (!cleaned) return;

    if (cleaned.length > 1) {
      // Paste (or an autofilled SMS code): spread it from this cell onward.
      const next = (value.slice(0, index) + cleaned).slice(0, length);
      onChange(next);
      focusCell(Math.min(next.length, length - 1));
      return;
    }

    const chars = value.padEnd(length, " ").split("");
    chars[index] = cleaned;
    onChange(chars.join("").trimEnd().slice(0, length));
    focusCell(index + 1);
  };

  const handleKeyPress = (
    index: number,
    event: NativeSyntheticEvent<TextInputKeyPressEventData>,
  ) => {
    if (event.nativeEvent.key !== "Backspace") return;
    if (characters[index]) {
      // Clear this cell but stay put, matching native OTP fields.
      const chars = value.split("");
      chars.splice(index, 1);
      onChange(chars.join("").trimEnd());
      return;
    }
    focusCell(index - 1);
  };

  return (
    <View style={[styles.wrapper, style]} testID={testID}>
      {!!label && (
        <Text
          style={[
            theme.typography.bodySmall,
            styles.label,
            {
              color: error ? theme.colors.error : theme.colors.onSurfaceVariant,
            },
          ]}
        >
          {required ? `${label} *` : label}
        </Text>
      )}

      <View style={styles.row}>
        {Array.from({ length }, (_, index) => {
          const character = characters[index] ?? "";
          const filled = character.length > 0;
          const focused = focusedIndex === index;
          return (
            <TextInput
              key={index}
              ref={(instance) => {
                inputs.current[index] = instance;
              }}
              value={mask && filled ? "•" : character}
              onChangeText={(raw) => handleChange(index, raw)}
              onKeyPress={(event) => handleKeyPress(index, event)}
              onFocus={() => {
                clearTimeout(leaving.current);
                setFocusedIndex(index);
              }}
              onBlur={handleBlur}
              editable={!disabled}
              autoFocus={autoFocus && index === 0}
              keyboardType={type === "numeric" ? "number-pad" : "default"}
              autoCapitalize="characters"
              autoComplete="one-time-code"
              textContentType="oneTimeCode"
              // Not maxLength={1}: a longer string has to reach onChangeText
              // for paste and SMS autofill to work.
              selectTextOnFocus
              accessibilityLabel={`${label ?? "Code"} ${index + 1}/${length}`}
              {...a11yState("textbox", { disabled: !!disabled })}
              {...fieldAria(error, required)}
              style={[
                styles.cell,
                theme.typography.titleLarge,
                {
                  // Narrower when the row has no room (a phone, inside a card), never wider.
                  width: cellSize,
                  flexShrink: 1,
                  minWidth: 0,
                  height: cellSize,
                  color: theme.colors.onSurface,
                },
                getGlowStyles(theme, focused, error),
                variant === "filled"
                  ? [
                      styles.cellFilled,
                      !focused && !error && styles.cellFilledIdle,
                    ]
                  : filled && !error && { borderColor: theme.colors.primary },
                disabled && styles.disabled,
              ]}
            />
          );
        })}
      </View>

      {!!(error || helperText) && (
        <HelperText
          type={error ? "error" : "info"}
          padding="none"
          containerStyle={styles.supportingText}
        >
          {error || helperText}
        </HelperText>
      )}
    </View>
  );
};

export default PinInput;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrapper: { marginBottom: theme.spacing.m },
    label: { marginBottom: theme.spacing.xs, marginLeft: theme.spacing.xs },
    row: { flexDirection: "row", gap: theme.spacing.s },
    cell: {
      textAlign: "center",
      borderRadius: theme.shape.medium,
      backgroundColor: theme.colors.surface,
      // Suppress the browser focus ring; getGlowStyles draws the M3 one.
      ...Platform.select({ web: { outlineStyle: "none" as any } }),
    },
    cellFilled: { backgroundColor: theme.colors.surfaceContainerHighest },
    cellFilledIdle: { borderColor: "transparent" },
    disabled: { opacity: 0.38 },
    supportingText: {
      marginLeft: theme.spacing.xs,
    },
  });
