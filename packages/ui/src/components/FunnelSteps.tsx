import { useMemo } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import MetricTile from "./MetricTile";
import type { ThemeColor } from "./internal/themeColor";

export interface FunnelStep {
  /** What `onSelect` reports and `selected` names. */
  key: string;
  label: string;
  value: number;
  color: ThemeColor;
  /** The line under the first step, which has no step before it to drop from: «of 3,752 recipients». */
  caption?: string;
}

export interface FunnelStepsProps {
  steps: FunnelStep[];
  /** The `key` of the step that is on. `null` or left out, none. */
  selected?: string | null;
  /** Called with the pressed step's `key`, or with `null` when it is the one already on. Left out, the row is read only. */
  onSelect?: (key: string | null) => void;
  /**
   * The fall from one step to the next that is flagged in the error colour,
   * as a share of the first step. A step that loses more than
   * `dropWarning × first.value` is flagged. Defaults to `0.3`.
   */
  dropWarning?: number;
  /**
   * The line under every step after the first, from what was lost and the
   * step before. Left out, it is the lost count with a minus sign.
   */
  formatDrop?: (lost: number, previous: FunnelStep) => string;
  /** The locale the figures are formatted in. Defaults to the device's. */
  locale?: string;
  /** Draws the tiles closer (`MetricTile`'s `compact`). Defaults to `false`. */
  compact?: boolean;
  /** Writes a figure (a step's value, and the lost count of the default drop line), in place of `Intl`'s. */
  formatValue?: (value: number) => string;
  style?: ViewStyle;
  testID?: string;
}

/**
 * A funnel as a row of `MetricTile`s. Each step shows its share of the step
 * before (rounded to a whole percent), a bar of its share of the first step,
 * and what was lost on the way, in the error colour when the fall is past
 * `dropWarning`. Pressing a step selects it, pressing it again clears.
 */
const FunnelSteps = ({
  steps,
  selected = null,
  onSelect,
  dropWarning = 0.3,
  formatDrop,
  locale,
  formatValue,
  compact = false,
  style,
  testID,
}: FunnelStepsProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const intl = useMemo(() => new Intl.NumberFormat(locale), [locale]);
  const number = { format: formatValue ?? intl.format };
  const first = steps[0]?.value ?? 0;

  return (
    <View style={[styles.row, style]} testID={testID}>
      {steps.map((step, index) => {
        const previous = index === 0 ? undefined : steps[index - 1];
        const lost = previous ? previous.value - step.value : 0;
        const on = selected === step.key;
        return (
          <View key={step.key} style={styles.cell}>
            {index > 0 && (
              <View
                style={[
                  styles.divider,
                  { backgroundColor: theme.colors.outlineVariant },
                ]}
              />
            )}
            <MetricTile
              testID={testID && `${testID}-${step.key}`}
              style={styles.tile}
              color={step.color}
              label={step.label}
              value={number.format(step.value)}
              share={
                previous && previous.value > 0
                  ? `${Math.round((step.value / previous.value) * 100)}%`
                  : undefined
              }
              bar={first > 0 ? Math.min(1, step.value / first) : 0}
              drop={
                previous
                  ? (formatDrop?.(lost, previous) ?? `−${number.format(lost)}`)
                  : step.caption
              }
              dropWarning={!!previous && lost > first * dropWarning}
              selected={on}
              compact={compact}
              onPress={onSelect && (() => onSelect(on ? null : step.key))}
            />
          </View>
        );
      })}
    </View>
  );
};

export default FunnelSteps;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { flexDirection: "row", alignItems: "stretch" },
    cell: { flex: 1, minWidth: 0, flexDirection: "row", alignItems: "stretch" },
    tile: { flex: 1 },
    divider: {
      width: 1,
      marginVertical: theme.spacing.m,
    },
  });
