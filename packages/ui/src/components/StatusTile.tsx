import { useMemo } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import { colorRoleTokens, type ColorRole } from "./internal/colorRole";
import Button from "./Button";
import Chip from "./Chip";
import Paper from "./Paper";
import type { MaterialCommunityIconsGlyphs } from "./types";

export interface StatusTileAction {
  label: string;
  icon?: MaterialCommunityIconsGlyphs;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** The button in the palette's brand gradient, as a call to action that starts work. Defaults to `false`. */
  brand?: boolean;
}

export interface StatusTileProps {
  /** The colour role of the bar along the top: the tile's health. */
  accent: ColorRole;
  title: string;
  /** The state, as a chip at the right of the title, tinted in the role; with `look="compact"`, `solid` paints it in the role's own colour instead. */
  status: { label: string; tone: ColorRole; solid?: boolean };
  /** The big number, pre-formatted by the caller; `"—"` for none. */
  count: string;
  /** The small text after the number: «records processed». */
  unit?: string;
  /** One line under the number. */
  caption?: string;
  /** The colour role of the number. Defaults to `primary`. */
  countTone?: ColorRole;
  /** A button across the full width of the tile. */
  action: StatusTileAction;
  /**
   * `"compact"` is a tile for a row of several: 12/14 padding, the title in `labelLarge`, the state as a circular chip (tinted in the
   * role, or `status.solid` in its own colour), the number in `titleLarge`, the unit and the line under it in the small label type in the body's regular
   * weight, and a 12 px label on the button. Defaults to `"default"`.
   */
  look?: "default" | "compact";
  /** Makes the whole tile pressable (picking it filters what is beside it); the action keeps its own press. */
  onPress?: () => void;
  /** The tile is the one picked: a 2 px primary outline around it. */
  selected?: boolean;
  style?: ViewStyle;
  testID?: string;
}

/**
 * A status card: an accent bar, the title and a state chip, one big number with
 * its unit and a line of context, and one action across the foot. Lay several
 * out in a row to read the state of a set of things at a glance.
 */
const StatusTile = ({
  accent,
  title,
  status,
  count,
  unit,
  caption,
  countTone = "primary",
  action,
  look = "default",
  onPress,
  selected = false,
  style,
  testID,
}: StatusTileProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const compact = look === "compact";
  const regularFace = {
    fontFamily: theme.typography.bodySmall.fontFamily,
    fontWeight: theme.typography.bodySmall.fontWeight,
  } as const;

  const body = (
    <>
      <View
        testID={testID && `${testID}-accent`}
        style={[
          styles.accent,
          { backgroundColor: colorRoleTokens(theme, accent).main },
        ]}
      />
      <View style={[styles.body, compact && styles.bodyCompact]}>
        <View style={styles.head}>
          <Text
            numberOfLines={1}
            style={[
              compact
                ? theme.typography.labelLarge
                : theme.typography.titleMedium,
              styles.title,
              { color: theme.colors.onSurface },
            ]}
          >
            {title}
          </Text>
          {compact ? (
            <Chip
              label={status.label}
              size="xs"
              border="circular"
              {...(status.solid
                ? { color: status.tone }
                : { tone: status.tone })}
              labelStyle={regularFace}
            />
          ) : (
            <Chip label={status.label} size="xs" tone={status.tone} />
          )}
        </View>
        <View style={[styles.figure, compact && styles.figureCompact]}>
          <Text
            style={[
              compact
                ? theme.typography.titleLarge
                : theme.typography.headlineMedium,
              { color: colorRoleTokens(theme, countTone).main },
            ]}
          >
            {count}
          </Text>
          {!!unit && (
            <Text
              style={[
                compact
                  ? [theme.typography.labelSmall, regularFace]
                  : theme.typography.bodySmall,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              {unit}
            </Text>
          )}
        </View>
        {!!caption && (
          <Text
            style={[
              compact
                ? [theme.typography.labelSmall, regularFace]
                : theme.typography.bodySmall,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {caption}
          </Text>
        )}
        <Button
          fullWidth
          density="dense"
          brand={action.brand}
          iconName={action.icon}
          loading={action.loading}
          disabled={action.disabled}
          onClick={action.onPress}
          labelStyle={compact ? theme.typography.labelMedium : undefined}
          style={compact ? styles.actionCompact : undefined}
          testID={testID && `${testID}-action`}
        >
          {action.label}
        </Button>
      </View>
    </>
  );

  return (
    <Paper
      elevation={1}
      style={[styles.tile, compact && styles.tileCompact, style]}
      testID={testID}
    >
      {onPress ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={title}
          accessibilityState={{ selected }}
          onPress={onPress}
        >
          {body}
        </Pressable>
      ) : (
        body
      )}
      {selected && (
        <View
          pointerEvents="none"
          testID={testID && `${testID}-selected`}
          style={[
            StyleSheet.absoluteFill,
            styles.selected,
            { borderColor: theme.colors.primary },
          ]}
        />
      )}
    </Paper>
  );
};

export default StatusTile;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    tile: { overflow: "hidden", borderRadius: theme.shape.large },
    // A compact tile runs to its edges: the accent bar and the body carry their own spacing.
    tileCompact: { padding: 0 },
    // The outline sits over the tile, inside its edge: picking a tile moves nothing.
    selected: { borderWidth: 2, borderRadius: theme.shape.large },
    accent: { height: theme.spacing.xs },
    body: { padding: theme.spacing.m, gap: theme.spacing.s },
    bodyCompact: {
      gap: theme.spacing.s - theme.spacing.xs / 2,
      paddingVertical: theme.spacing.s + theme.spacing.xs,
      paddingHorizontal: theme.spacing.m - theme.spacing.xs / 2,
    },
    // The button sits flush with the text above it, without the margin a button keeps around itself.
    actionCompact: { margin: 0 },
    head: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.spacing.s,
    },
    title: { flex: 1, minWidth: 0 },
    figure: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: theme.spacing.s,
    },
    figureCompact: { gap: theme.spacing.s - theme.spacing.xs / 2 },
  });
