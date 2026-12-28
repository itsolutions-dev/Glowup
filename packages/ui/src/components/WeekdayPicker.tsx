import { useMemo } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { getFocusRing, useTheme, type Theme } from "../providers/ThemeProvider";
import { a11yState } from "./internal/a11yState";
import type { PressableState } from "./types";

export interface WeekdayPickerProps {
  /** The chosen days, ISO numbered: 1 = Monday … 7 = Sunday. */
  value: number[];
  /** Called with the chosen days, in order. With `single`, with the one pressed. */
  onChange: (value: number[]) => void;
  /** One day at a time: pressing a day chooses only it. Defaults to `false`. */
  single?: boolean;
  disabled?: boolean;
  /**
   * Smaller days for a picker in a row of other controls: 28 px circles 4 px apart, the letter in `labelMedium` (the chosen
   * day in the label weight, the others regular), and a day that is `disabled` a faint outline and a faint letter instead
   * of the whole circle dimmed. Defaults to `false`.
   */
  compact?: boolean;
  /** The locale of the day letters and names. Defaults to the device's. */
  locale?: string;
  style?: ViewStyle;
  testID?: string;
}

// 2024-01-01 is a Monday: the week from there is 1 (Monday) … 7 (Sunday).
const DAYS = [1, 2, 3, 4, 5, 6, 7] as const;
const dateOf = (day: number) => new Date(2024, 0, day);

/**
 * The seven days of the week as round buttons, Monday first, lettered by the
 * locale («M T W T F S S»). Chooses several days, or one with `single`.
 */
const WeekdayPicker = ({
  value,
  onChange,
  single = false,
  disabled = false,
  compact = false,
  locale,
  style,
  testID,
}: WeekdayPickerProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const names = useMemo(() => {
    const narrow = new Intl.DateTimeFormat(locale, { weekday: "narrow" });
    const long = new Intl.DateTimeFormat(locale, { weekday: "long" });
    return DAYS.map((day) => ({
      letter: narrow.format(dateOf(day)),
      name: long.format(dateOf(day)),
    }));
  }, [locale]);

  const press = (day: number) => {
    if (single) onChange([day]);
    else
      onChange(
        value.includes(day)
          ? value.filter((chosen) => chosen !== day)
          : [...value, day].sort((a, b) => a - b),
      );
  };

  return (
    <View
      testID={testID}
      accessibilityRole={single ? "radiogroup" : undefined}
      style={[styles.row, compact && styles.rowCompact, style]}
    >
      {DAYS.map((day, index) => {
        const chosen = value.includes(day);
        const role = single ? "radio" : "checkbox";
        return (
          <Pressable
            key={day}
            testID={testID && `${testID}-${day}`}
            disabled={disabled}
            onPress={() => press(day)}
            accessibilityRole={role}
            accessibilityLabel={names[index].name}
            {...a11yState(role, { checked: chosen, disabled })}
            style={({ hovered, pressed }: PressableState) => [
              styles.day,
              compact && styles.dayCompact,
              chosen
                ? { backgroundColor: theme.colors.primary }
                : {
                    borderWidth: 1,
                    borderColor:
                      compact && disabled
                        ? theme.colors.outlineVariant
                        : theme.colors.outline,
                  },
              disabled && !compact && styles.disabled,
              !disabled && (hovered || pressed) && getFocusRing(theme),
            ]}
          >
            <Text
              style={[
                compact
                  ? chosen
                    ? theme.typography.labelMedium
                    : [
                        theme.typography.labelMedium,
                        {
                          fontFamily: theme.typography.bodyMedium.fontFamily,
                          fontWeight: theme.typography.bodyMedium.fontWeight,
                        },
                      ]
                  : theme.typography.labelLarge,
                {
                  color: chosen
                    ? theme.colors.onPrimary
                    : compact && disabled
                      ? theme.colors.outline
                      : theme.colors.onSurface,
                },
              ]}
            >
              {names[index].letter}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
};

export default WeekdayPicker;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { flexDirection: "row", gap: theme.spacing.s },
    rowCompact: { gap: theme.spacing.xs },
    day: {
      width: theme.spacing.xl,
      height: theme.spacing.xl,
      borderRadius: theme.spacing.xl / 2,
      alignItems: "center",
      justifyContent: "center",
    },
    dayCompact: {
      width: theme.spacing.l + theme.spacing.xs,
      height: theme.spacing.l + theme.spacing.xs,
      borderRadius: (theme.spacing.l + theme.spacing.xs) / 2,
    },
    disabled: { opacity: 0.38 },
  });
