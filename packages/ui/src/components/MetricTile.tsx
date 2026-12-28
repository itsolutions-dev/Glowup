import { useMemo } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { getFocusRing, useTheme, type Theme } from "../providers/ThemeProvider";
import LinearProgress from "./Progress/LinearProgress";
import { a11yState } from "./internal/a11yState";
import { resolveColor, type ThemeColor } from "./internal/themeColor";
import type { PressableState } from "./types";

export interface MetricTileProps {
  /** The metric's colour (the dot and the bar): a theme colour token or a colour string. */
  color: ThemeColor;
  label: string;
  /** The figure, pre-formatted by the caller. */
  value: string;
  /** A small figure beside the value: «97%». */
  share?: string;
  /** A bar under the value, 0 to 1, in `color`. Left out, none. */
  bar?: number;
  /** A line under the bar: what was lost on the way here. */
  drop?: string;
  /** Draws `drop` in the error colour. */
  dropWarning?: boolean;
  /** Tints the tile and the value, for the one that filters what is below. */
  selected?: boolean;
  /** Draws the tile closer: 8 above and below, 6 between its lines and the figure at 22/28, in place of 16, 8 and 32. Defaults to `false`. */
  compact?: boolean;
  /** Makes the whole tile one button. Left out, it is read only. */
  onPress?: () => void;
  style?: ViewStyle;
  testID?: string;
}

/** One figure of a row of metrics: a dot and a label, the value and its share, a bar, a line of context. */
const MetricTile = ({
  color,
  label,
  value,
  share,
  bar,
  drop,
  dropWarning = false,
  selected = false,
  compact = false,
  onPress,
  style,
  testID,
}: MetricTileProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const accent = resolveColor(theme, color);

  const content = (
    <>
      <View style={styles.label}>
        <View style={[styles.dot, { backgroundColor: accent }]} />
        <Text
          numberOfLines={1}
          style={[
            theme.typography.labelMedium,
            { color: theme.colors.onSurfaceVariant },
          ]}
        >
          {label}
        </Text>
      </View>
      <View style={styles.figure}>
        <Text
          style={[
            theme.typography.headlineSmall,
            compact && {
              fontSize: theme.typography.titleLarge.fontSize,
              lineHeight: theme.typography.titleLarge.lineHeight,
            },
            {
              color: selected ? theme.colors.primary : theme.colors.onSurface,
            },
          ]}
        >
          {value}
        </Text>
        {!!share && (
          <Text
            style={[
              theme.typography.labelMedium,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {share}
          </Text>
        )}
      </View>
      {bar !== undefined && (
        <LinearProgress progress={bar} color={accent} decorative />
      )}
      {!!drop && (
        <Text
          style={[
            theme.typography.bodySmall,
            {
              color: dropWarning
                ? theme.colors.error
                : theme.colors.onSurfaceVariant,
            },
          ]}
        >
          {drop}
        </Text>
      )}
    </>
  );

  const surface = [
    styles.tile,
    compact && styles.compact,
    selected && { backgroundColor: theme.colors.secondaryContainer },
    style,
  ];

  if (!onPress) {
    return (
      <View testID={testID} style={surface}>
        {content}
      </View>
    );
  }
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[label, value, share].filter(Boolean).join(", ")}
      {...a11yState("button", { selected })}
      style={({ hovered, pressed }: PressableState) => [
        ...surface,
        (hovered || pressed) && getFocusRing(theme),
      ]}
    >
      {content}
    </Pressable>
  );
};

export default MetricTile;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    tile: {
      minWidth: 0,
      gap: theme.spacing.s,
      padding: theme.spacing.m,
      borderRadius: theme.shape.medium,
    },
    compact: {
      gap: theme.spacing.s - theme.spacing.xs / 2,
      paddingVertical: theme.spacing.s,
    },
    label: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
    },
    dot: {
      width: theme.spacing.s,
      height: theme.spacing.s,
      borderRadius: theme.spacing.s / 2,
    },
    figure: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: theme.spacing.s,
    },
  });
