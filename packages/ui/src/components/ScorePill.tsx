import { useMemo } from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import { tintOf } from "./internal/tintOf";
import type { ThemeColor } from "./internal/themeColor";

export interface ScoreBand {
  /** The band's name: «High». */
  label: string;
  /** The band's colour: a theme colour token or a colour string. */
  color: ThemeColor;
}

export interface ScorePillProps {
  /** The score, pre-formatted if it is a string. */
  score: number | string;
  /** The model the score comes from: `"v4"`. */
  version?: string;
  /** The band the score falls in; it sets the colour. */
  band: ScoreBand;
  /**
   * `"sm"` is a pill for a list row: the version and the score. `"lg"` is a
   * circle with the score and, beside it, a caption over the band's name.
   */
  size: "sm" | "lg";
  /** `"lg"` only: the word before the version in the caption («Score»). */
  caption?: string;
  /**
   * `"sm"` only: draws the version in a small rounded box on `surface`, before the score, in place of the bare
   * text. The pill is then centred on its line. Defaults to `false`.
   */
  versionBadge?: boolean;
  /** With `versionBadge`: the box and its text greyed, for a model that is not the current one. Defaults to `false`. */
  versionMuted?: boolean;
  style?: ViewStyle;
  testID?: string;
}

/** A score tinted by the band it falls in: «v4 89» in a row, a circle on a detail page. */
const ScorePill = ({
  score,
  version,
  band,
  size,
  caption,
  versionBadge = false,
  versionMuted = false,
  style,
  testID,
}: ScorePillProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const tint = tintOf(theme, band.color);
  const name = [caption, version, String(score), band.label]
    .filter(Boolean)
    .join(" ");

  if (size === "sm") {
    return (
      <View
        testID={testID}
        accessibilityLabel={name}
        style={[
          styles.pill,
          versionBadge && styles.pillBadged,
          { backgroundColor: tint.background },
          style,
        ]}
      >
        {!!version && versionBadge && (
          <View
            style={[
              styles.badge,
              {
                backgroundColor: versionMuted
                  ? theme.colors.surfaceContainerHighest
                  : theme.colors.surface,
              },
            ]}
          >
            <Text
              style={[
                theme.typography.labelSmall,
                {
                  color: versionMuted
                    ? theme.colors.onSurfaceVariant
                    : tint.foreground,
                },
              ]}
            >
              {version}
            </Text>
          </View>
        )}
        {!!version && !versionBadge && (
          <Text
            style={[theme.typography.labelSmall, { color: tint.foreground }]}
          >
            {version}
          </Text>
        )}
        <Text style={[theme.typography.titleSmall, { color: tint.foreground }]}>
          {score}
        </Text>
      </View>
    );
  }

  return (
    <View
      testID={testID}
      accessibilityLabel={name}
      style={[styles.large, style]}
    >
      <View style={[styles.circle, { backgroundColor: tint.background }]}>
        <Text style={[theme.typography.titleLarge, { color: tint.accent }]}>
          {score}
        </Text>
      </View>
      <View>
        {!!(caption || version) && (
          <Text
            style={[
              theme.typography.labelSmall,
              styles.caption,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {[caption, version].filter(Boolean).join(" ")}
          </Text>
        )}
        <Text style={[theme.typography.labelLarge, { color: tint.accent }]}>
          {band.label}
        </Text>
      </View>
    </View>
  );
};

export default ScorePill;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    pill: {
      alignSelf: "flex-start",
      flexDirection: "row",
      alignItems: "baseline",
      gap: theme.spacing.xs,
      paddingHorizontal: theme.spacing.s,
      paddingVertical: theme.spacing.xs,
      borderRadius: theme.shape.extraLarge,
    },
    // With the version in a box: the box sits close to the pill's start, the score has room at its end.
    pillBadged: {
      alignItems: "center",
      gap: theme.spacing.s - theme.spacing.xs / 2,
      paddingLeft: theme.spacing.xs + theme.spacing.xs / 4,
      paddingRight: theme.spacing.s + theme.spacing.xs / 2,
    },
    badge: {
      paddingHorizontal: theme.spacing.xs + theme.spacing.xs / 4,
      paddingVertical: theme.spacing.xs / 4,
      borderRadius: theme.spacing.xs,
    },
    large: {
      alignSelf: "flex-start",
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
    },
    circle: {
      width: theme.spacing.xl + theme.spacing.s,
      height: theme.spacing.xl + theme.spacing.s,
      borderRadius: (theme.spacing.xl + theme.spacing.s) / 2,
      alignItems: "center",
      justifyContent: "center",
    },
    caption: { textTransform: "uppercase" },
  });
