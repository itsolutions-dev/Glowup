import { useMemo } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import { resolveColor, type ThemeColor } from "./internal/themeColor";
import { a11yState } from "./internal/a11yState";

export interface SegmentedProgressProps {
  /** How many segments there are: the steps to take, the criteria to answer. */
  total: number;
  /** How many are done, counted from the start. Clamped to `0..total`. */
  filled: number;
  /** A theme colour token or a colour string for the done segments. Defaults to `primary`. */
  color?: ThemeColor;
  /**
   * The colour of each segment by place, for answers that carry their own (yes green, no red): a place
   * left out, `null` or `undefined` is a segment still to do. Replaces `filled` and `color`.
   */
  segments?: (ThemeColor | null | undefined)[];
  /** The height of the segments in px. Defaults to 4. */
  thickness?: number;
  style?: ViewStyle;
  testID?: string;
}

/**
 * A progress bar cut in equal segments, one per step: «5 of 5 criteria». The
 * done ones take `color`, the rest the track colour.
 */
const SegmentedProgress = ({
  total,
  filled,
  color = "primary",
  segments,
  thickness,
  style,
  testID,
}: SegmentedProgressProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const count = Math.max(0, Math.floor(total));
  const done = Math.min(count, Math.max(0, Math.floor(filled)));
  const fill = resolveColor(theme, color);
  const paint = (index: number) => {
    const own = segments ? segments[index] : undefined;
    if (segments) {
      return own
        ? resolveColor(theme, own)
        : theme.colors.surfaceContainerHighest;
    }
    return index < done ? fill : theme.colors.surfaceContainerHighest;
  };

  return (
    <View
      testID={testID}
      accessibilityRole="progressbar"
      {...a11yState("progressbar", undefined, {
        min: 0,
        max: count,
        now: segments ? segments.filter(Boolean).length : done,
      })}
      style={[styles.row, style]}
    >
      {Array.from({ length: count }, (_, index) => (
        <View
          key={index}
          testID={testID && `${testID}-segment`}
          style={[
            styles.segment,
            {
              backgroundColor: paint(index),
              ...(thickness !== undefined && {
                height: thickness,
                borderRadius: thickness / 2,
              }),
            },
          ]}
        />
      ))}
    </View>
  );
};

export default SegmentedProgress;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { flexDirection: "row", gap: theme.spacing.xs },
    segment: {
      flex: 1,
      height: theme.spacing.xs,
      borderRadius: theme.spacing.xs / 2,
    },
  });
