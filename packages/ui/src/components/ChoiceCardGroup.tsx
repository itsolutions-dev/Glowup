import { createContext, useMemo } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";

/** What a `ChoiceCard` inside a group reads: the chosen value and how to choose. */
export const ChoiceCardGroupContext = createContext<{
  value: string | null | undefined;
  onChange: (value: string) => void;
} | null>(null);

export interface ChoiceCardGroupProps {
  /** The chosen card's `value`. */
  value?: string | null;
  onChange: (value: string) => void;
  /** `"row"` gives the cards equal widths side by side, `"column"` stacks them. Defaults to `"row"`. */
  direction?: "row" | "column";
  /** Names the group for a screen reader. */
  accessibilityLabel?: string;
  /** The `ChoiceCard`s, each with a `value`. */
  children: React.ReactNode;
  style?: ViewStyle;
  testID?: string;
}

/**
 * Lays out `ChoiceCard`s as one single choice: the card whose `value` is the
 * group's `value` is selected, pressing another reports its value.
 */
const ChoiceCardGroup = ({
  value,
  onChange,
  direction = "row",
  accessibilityLabel,
  children,
  style,
  testID,
}: ChoiceCardGroupProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const context = useMemo(() => ({ value, onChange }), [value, onChange]);

  return (
    <ChoiceCardGroupContext.Provider value={context}>
      <View
        testID={testID}
        accessibilityRole="radiogroup"
        accessibilityLabel={accessibilityLabel}
        style={[
          styles.group,
          direction === "row" ? styles.row : styles.column,
          style,
        ]}
      >
        {children}
      </View>
    </ChoiceCardGroupContext.Provider>
  );
};

export default ChoiceCardGroup;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    group: { gap: theme.spacing.s },
    row: { flexDirection: "row", alignItems: "stretch" },
    column: { flexDirection: "column" },
  });
