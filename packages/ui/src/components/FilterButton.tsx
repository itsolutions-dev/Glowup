import { Pressable, StyleSheet, Text, View } from "react-native";
import type { ViewStyle } from "react-native";
import Button from "./Button";
import Icon from "./Icon";
import { useTheme } from "../providers/ThemeProvider";

// The strong look's count pill, in dp.
const PILL_WIDTH = 30;
const PILL_HEIGHT = 20;
const GLYPH = 18;

export interface FilterButtonProps {
  /** The button's text: «Filters». */
  label: string;
  /** How many filters are on. Left out or `0`, the button is at rest. */
  count?: number;
  onPress: () => void;
  disabled?: boolean;
  /**
   * `strong` is a pill with the label at the start and the funnel at the end, in the primary colour: outlined at rest, filled
   * while filtering with the count in a pill of its own. Defaults to `"default"`.
   */
  look?: "default" | "strong";
  /** With `look="strong"`, a fixed width in dp, so the button keeps its size at rest and filtering. */
  width?: number;
  style?: ViewStyle;
  testID?: string;
}

/**
 * The button that opens a list's filters: outlined at rest, filled (tonal) and
 * carrying the number of active filters while the list is filtered.
 */
const FilterButton = ({
  label,
  count,
  onPress,
  disabled = false,
  look = "default",
  width,
  style,
  testID,
}: FilterButtonProps) => {
  const { theme } = useTheme();
  const filtering = !!count && count > 0;
  if (look === "strong") {
    const ink = filtering ? theme.colors.onPrimary : theme.colors.primary;
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={filtering ? `${label}, ${count}` : label}
        disabled={disabled}
        onPress={onPress}
        style={[
          styles.strong,
          {
            width,
            gap: theme.spacing.s,
            paddingVertical: theme.spacing.s - theme.spacing.xs / 2,
            paddingHorizontal: theme.spacing.s,
            borderRadius: theme.shape.extraLarge,
            borderColor: theme.colors.primary,
            backgroundColor: filtering ? theme.colors.primary : "transparent",
          },
          disabled && styles.disabled,
          style,
        ]}
        testID={testID}
      >
        <Text
          style={[theme.typography.bodyMedium, styles.label, { color: ink }]}
        >
          {label}
        </Text>
        {filtering ? (
          <View
            style={[styles.pill, { backgroundColor: theme.colors.onPrimary }]}
          >
            <Text
              style={[
                theme.typography.bodyMedium,
                { color: theme.colors.primary },
              ]}
            >
              {count}
            </Text>
          </View>
        ) : (
          <Icon source="filter" size={GLYPH} color={ink} />
        )}
      </Pressable>
    );
  }
  return (
    <Button
      variant={filtering ? "tonal" : "outlined"}
      density="dense"
      iconName="filter-variant"
      iconPosition="end"
      badge={filtering ? count : undefined}
      badgeColor="primary"
      disabled={disabled}
      onClick={onPress}
      style={{ borderRadius: theme.shape.extraLarge, ...style }}
      testID={testID}
    >
      {label}
    </Button>
  );
};

const styles = StyleSheet.create({
  strong: { flexDirection: "row", alignItems: "center", borderWidth: 1 },
  label: { flex: 1, lineHeight: GLYPH },
  pill: {
    width: PILL_WIDTH,
    height: PILL_HEIGHT,
    borderRadius: PILL_HEIGHT / 2,
    alignItems: "center",
    justifyContent: "center",
  },
  disabled: { opacity: 0.38 },
});

export default FilterButton;
