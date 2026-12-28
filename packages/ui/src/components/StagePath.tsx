import { useMemo } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import { a11yState } from "./internal/a11yState";
import { tintOf } from "./internal/tintOf";
import type { ThemeColor } from "./internal/themeColor";
import type { PressableState } from "./types";

export interface Stage {
  label: string;
  /** The stage's colour: a theme colour token or a colour string. */
  color: ThemeColor;
}

export interface StagePathProps {
  stages: Stage[];
  /** The index of the stage the record is in. Earlier ones are passed, later ones to come. */
  current: number;
  /**
   * Called with the index of a pressed stage. Left out, the path is read only:
   * nothing in it is a control.
   */
  onSelect?: (index: number) => void;
  /**
   * `"quiet"` is the slim path of a detail page: segments 28 px high and 4 px apart, only the current stage in
   * the medium weight with a dark dot, the passed ones regular with their colour as the dot, the ones to come
   * with every part faint. Defaults to `"default"`.
   */
  look?: "default" | "quiet";
  style?: ViewStyle;
  testID?: string;
}

/**
 * The stages of a pipeline as equal pill segments: the passed ones neutral
 * with their colour as a dot, the current one tinted in its own colour, the
 * ones to come dimmed. Without `onSelect` it is a read-only progress line.
 */
const StagePath = ({
  stages,
  current,
  onSelect,
  look = "default",
  style,
  testID,
}: StagePathProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const quiet = look === "quiet";

  return (
    <View style={[styles.row, quiet && styles.rowQuiet, style]} testID={testID}>
      {stages.map((stage, index) => {
        const state =
          index < current ? "passed" : index === current ? "current" : "next";
        const tint = tintOf(theme, stage.color);
        const content = (
          <>
            <View
              style={[
                styles.dot,
                {
                  backgroundColor: !quiet
                    ? tint.accent
                    : state === "current"
                      ? theme.colors.onSurface
                      : state === "passed"
                        ? tint.accent
                        : theme.colors.outlineVariant,
                },
              ]}
            />
            <Text
              numberOfLines={1}
              style={[
                quiet
                  ? state === "current"
                    ? theme.typography.labelMedium
                    : theme.typography.bodySmall
                  : state === "current"
                    ? theme.typography.labelLarge
                    : theme.typography.labelMedium,
                {
                  color: quiet
                    ? state === "current"
                      ? theme.colors.onSurface
                      : state === "passed"
                        ? theme.colors.onSurfaceVariant
                        : theme.colors.outlineVariant
                    : state === "current"
                      ? tint.foreground
                      : theme.colors.onSurface,
                },
              ]}
            >
              {stage.label}
            </Text>
          </>
        );
        const segment = [
          styles.segment,
          quiet && styles.segmentQuiet,
          {
            backgroundColor:
              state === "current"
                ? tint.background
                : quiet && state === "next"
                  ? theme.colors.surfaceContainerLow
                  : theme.colors.surfaceContainerHigh,
            opacity: state === "next" && !quiet ? 0.38 : 1,
          },
        ];
        return onSelect ? (
          <Pressable
            key={index}
            testID={testID && `${testID}-${index}`}
            onPress={() => onSelect(index)}
            accessibilityRole="button"
            accessibilityLabel={stage.label}
            {...a11yState("button", { selected: state === "current" })}
            style={({ hovered, pressed }: PressableState) => [
              segment,
              (hovered || pressed) && {
                backgroundColor: theme.colors.surfaceContainerHighest,
              },
            ]}
          >
            {content}
          </Pressable>
        ) : (
          <View
            key={index}
            testID={testID && `${testID}-${index}`}
            accessibilityLabel={stage.label}
            accessibilityState={{ selected: state === "current" }}
            style={segment}
          >
            {content}
          </View>
        );
      })}
    </View>
  );
};

export default StagePath;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { flexDirection: "row", gap: theme.spacing.s },
    rowQuiet: { gap: theme.spacing.xs },
    segment: {
      flex: 1,
      minWidth: 0,
      height: theme.spacing.xl,
      borderRadius: theme.shape.extraLarge,
      paddingHorizontal: theme.spacing.m,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.s,
    },
    segmentQuiet: {
      height: theme.spacing.l + theme.spacing.xs,
      paddingHorizontal: theme.spacing.xs,
      gap: theme.spacing.s - theme.spacing.xs / 2,
    },
    dot: {
      width: theme.spacing.s,
      height: theme.spacing.s,
      borderRadius: theme.spacing.s / 2,
    },
  });
