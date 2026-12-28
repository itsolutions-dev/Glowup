import { useMemo } from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import { resolveColor, type ThemeColor } from "./internal/themeColor";

export interface ValueLegendRow {
  /** The dot's colour: a theme colour token or a colour string. */
  color: ThemeColor;
  label: string;
  /** Pre-formatted by the caller, drawn at the right end. */
  value: string;
  /**
   * A change drawn before the value, coloured by its sign: `success` above
   * zero, `error` below, neutral at zero. A number is formatted with `Intl`,
   * always signed; a string is drawn as given and its sign read from its first
   * character (`+`, `-` or `−`).
   */
  delta?: number | string;
  /** The value's colour: a theme colour token or a colour string. Defaults to `onSurface`. */
  valueColor?: ThemeColor;
  /** The label's colour: a theme colour token or a colour string. Defaults to `onSurface`, `onSurfaceVariant` inline. */
  labelColor?: ThemeColor;
}

export interface ValueLegendProps {
  rows: ValueLegendRow[];
  /**
   * `"column"` stacks the rows with each value at the right end. `"inline"` lays
   * them side by side in a wrapping line, each value right after its label: the
   * key under a bar. Defaults to `"column"`.
   */
  layout?: "column" | "inline";
  /** Rows closer together (4 px apart instead of 8), for a legend in a narrow panel. `column` layout only. */
  dense?: boolean;
  /** The text in `bodySmall` and `labelMedium` (as `inline` does) instead of `bodyMedium` and `labelLarge`, the layout staying a column. Defaults to `false`. */
  small?: boolean;
  /** `"square"` draws each row's mark as a small square with softened corners in place of a round dot. Defaults to `"round"`. */
  dotShape?: "round" | "square";
  /** The locale `delta` numbers are formatted in. Defaults to the device's. */
  locale?: string;
  style?: ViewStyle;
  testID?: string;
}

const signOf = (delta: number | string) => {
  if (typeof delta === "number") return Math.sign(delta);
  const first = delta.trim().charAt(0);
  return first === "+" ? 1 : first === "-" || first === "−" ? -1 : 0;
};

/**
 * Rows of a coloured dot, a label and a value at the right end, each with an
 * optional signed delta: the key of a chart, the factors of a score, or a
 * plain legend with no chart at all.
 */
const ValueLegend = ({
  rows,
  layout = "column",
  dense = false,
  small = false,
  dotShape = "round",
  locale,
  style,
  testID,
}: ValueLegendProps) => {
  const inline = layout === "inline";
  const little = inline || small;
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const signed = useMemo(
    () => new Intl.NumberFormat(locale, { signDisplay: "exceptZero" }),
    [locale],
  );

  return (
    <View
      style={[
        inline ? styles.inline : dense ? styles.dense : styles.column,
        style,
      ]}
      testID={testID}
    >
      {rows.map((row, index) => {
        const sign = row.delta === undefined ? 0 : signOf(row.delta);
        const deltaColor =
          sign > 0
            ? theme.colors.success
            : sign < 0
              ? theme.colors.error
              : theme.colors.onSurfaceVariant;
        return (
          <View key={index} style={styles.row}>
            <View
              style={[
                styles.dot,
                dotShape === "square" && styles.dotSquare,
                { backgroundColor: resolveColor(theme, row.color) },
              ]}
            />
            <Text
              numberOfLines={1}
              style={[
                little
                  ? theme.typography.bodySmall
                  : theme.typography.bodyMedium,
                inline ? null : styles.label,
                {
                  color: row.labelColor
                    ? resolveColor(theme, row.labelColor)
                    : inline
                      ? theme.colors.onSurfaceVariant
                      : theme.colors.onSurface,
                },
              ]}
            >
              {row.label}
            </Text>
            {row.delta !== undefined && (
              <Text
                style={[theme.typography.labelMedium, { color: deltaColor }]}
              >
                {typeof row.delta === "number"
                  ? signed.format(row.delta)
                  : row.delta}
              </Text>
            )}
            <Text
              style={[
                little
                  ? theme.typography.labelMedium
                  : theme.typography.labelLarge,
                inline ? null : styles.value,
                {
                  color: row.valueColor
                    ? resolveColor(theme, row.valueColor)
                    : theme.colors.onSurface,
                },
              ]}
            >
              {row.value}
            </Text>
          </View>
        );
      })}
    </View>
  );
};

export default ValueLegend;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    column: { gap: theme.spacing.s },
    dense: { gap: theme.spacing.xs },
    inline: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      columnGap: theme.spacing.m,
      rowGap: theme.spacing.xs,
    },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
    },
    dot: {
      width: theme.spacing.s,
      height: theme.spacing.s,
      borderRadius: theme.spacing.s / 2,
    },
    dotSquare: { borderRadius: theme.spacing.xs / 2 },
    label: { flex: 1, minWidth: 0 },
    value: { textAlign: "right" },
  });
