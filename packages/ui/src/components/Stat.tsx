import React, { useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  StyleProp,
  ViewStyle,
} from "react-native";
import Icons from "./Glyph";
import { Theme, useTheme, getFocusRing } from "../providers/ThemeProvider";
import { MaterialCommunityIconsGlyphs, PressableState } from "./types";
import { resolveColor, type ThemeColor } from "./internal/themeColor";
import { colorRoleTokens, type ColorRole } from "./internal/colorRole";

export interface StatProps {
  /** What the number measures. */
  label: string;
  /** The number itself; pre-formatted by the caller. */
  value: string;
  /** Signed change shown next to an up/down arrow, e.g. `"12.5%"`. */
  delta?: string;
  /** Direction of `delta`. Drives the arrow, and the colour unless `trendColor` is set. */
  trend?: "up" | "down" | "flat";
  /**
   * The colour of the arrow and `delta`: a theme colour token (a role such as
   * `"success"` or `"error"`, or `"onSurfaceVariant"`, ...) or any colour string.
   * Left out, `"up"` is `success`, `"down"` is `error` and `"flat"` neutral. For a
   * metric where down is good, pass the colour yourself.
   */
  trendColor?: ThemeColor;
  /**
   * The colour of the number: a theme colour token (`"error"` for an overdue
   * count, `"success"`, ...) or any colour string. Defaults to `onSurface`.
   */
  valueColor?: ThemeColor;
  /**
   * The number in a colour role's accent (`"error"` for an overdue count).
   * `valueColor` wins over it.
   */
  tone?: ColorRole;
  /**
   * Makes the whole metric one button: a tile that opens the list behind the
   * number. Left out, it is read only.
   */
  onPress?: () => void;
  /**
   * `"column"` stacks the label over the value. `"row"` puts them on one line,
   * the value after the label, with the delta right behind the value. Defaults
   * to `"column"`.
   */
  direction?: "column" | "row";
  /**
   * Draws the label as an overline: small capitals, letter-spaced, for a
   * metric that heads a block of figures.
   */
  overline?: boolean;
  /** The number in the `headlineSmall` size instead of `headlineMedium`, for a tile in a column of cards. */
  compact?: boolean;
  /** Extra context under the value. */
  helpText?: string;
  icon?: MaterialCommunityIconsGlyphs;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

const TREND_ICONS: Record<
  NonNullable<StatProps["trend"]>,
  MaterialCommunityIconsGlyphs
> = {
  up: "arrow-up",
  down: "arrow-down",
  flat: "arrow-right",
};

/** A single labelled metric with an optional trend delta. */
const Stat = ({
  label,
  value,
  delta,
  trend,
  trendColor: trendColorProp,
  valueColor,
  tone,
  onPress,
  direction = "column",
  overline = false,
  compact = false,
  helpText,
  icon,
  style,
  testID,
}: StatProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const row = direction === "row";

  const trendColor = useMemo(() => {
    const given = resolveColor(theme, trendColorProp);
    if (given) return given;
    if (trend === "up") return theme.colors.success;
    if (trend === "down") return theme.colors.error;
    return theme.colors.onSurfaceVariant;
  }, [trend, trendColorProp, theme]);

  const labelNode = (
    <View style={styles.labelRow}>
      {!!icon && (
        <Icons name={icon} size={16} color={theme.colors.onSurfaceVariant} />
      )}
      <Text
        style={[
          overline ? theme.typography.labelSmall : theme.typography.labelMedium,
          overline && styles.overline,
          { color: theme.colors.onSurfaceVariant },
        ]}
      >
        {label}
      </Text>
    </View>
  );

  const valueNode = (
    <View style={[styles.valueRow, row && styles.valueRowInline]}>
      <Text
        style={[
          compact
            ? theme.typography.headlineSmall
            : theme.typography.headlineMedium,
          {
            color:
              resolveColor(theme, valueColor) ??
              (tone
                ? colorRoleTokens(theme, tone).main
                : theme.colors.onSurface),
          },
        ]}
      >
        {value}
      </Text>
      {!!delta && (
        <View style={[styles.deltaRow, row && styles.deltaRowInline]}>
          {!!trend && (
            <Icons name={TREND_ICONS[trend]} size={16} color={trendColor} />
          )}
          <Text style={[theme.typography.labelLarge, { color: trendColor }]}>
            {delta}
          </Text>
        </View>
      )}
    </View>
  );

  const name = [label, value, delta].filter(Boolean).join(", ");
  const content = (
    <>
      {row ? (
        <View style={styles.line}>
          {labelNode}
          {valueNode}
        </View>
      ) : (
        <>
          {labelNode}
          {valueNode}
        </>
      )}

      {!!helpText && (
        <Text
          style={[
            theme.typography.bodySmall,
            { color: theme.colors.onSurfaceVariant },
          ]}
        >
          {helpText}
        </Text>
      )}
    </>
  );

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        testID={testID}
        accessibilityRole="button"
        accessibilityLabel={name}
        style={({ hovered, pressed }: PressableState) => [
          styles.container,
          style,
          (hovered || pressed) && getFocusRing(theme),
        ]}
      >
        {content}
      </Pressable>
    );
  }

  return (
    <View
      style={[styles.container, style]}
      testID={testID}
      accessibilityLabel={name}
    >
      {content}
    </View>
  );
};

export default Stat;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    container: { gap: theme.spacing.xs },
    // The label and the value of the "row" direction.
    line: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
      columnGap: theme.spacing.m,
      rowGap: theme.spacing.xs,
    },
    overline: { textTransform: "uppercase", letterSpacing: 0.6 },
    labelRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    valueRow: {
      flexDirection: "row",
      alignItems: "flex-end",
      gap: theme.spacing.s,
    },
    valueRowInline: { alignItems: "center" },
    deltaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
      paddingBottom: 4,
    },
    // Centred with the value, which the column layout's baseline padding is not.
    deltaRowInline: { paddingBottom: 0 },
  });
