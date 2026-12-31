import React, { useMemo } from "react";
import { View, StyleSheet, StyleProp, ViewStyle } from "react-native";
import { useTheme, Theme, getGlowStyles } from "../providers/ThemeProvider";
import { elevationStyle } from "./internal/elevation";

export interface PaperProps {
  children: React.ReactNode;
  elevation?: number;
  style?: StyleProp<ViewStyle>;
  outline?: boolean;
  glow?: boolean;
  /** Finds the surface in tests (its root view). */
  testID?: string;
}

const Paper = ({
  children,
  elevation = 1, // 0 to 5 (M3 standards)
  style,
  outline = false,
  glow = false,
  testID,
}: PaperProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  // The tone and the shadow of the level come from the one table every
  // elevated surface reads. Paper had a copy of it, and the copy kept
  // surfaceDim at level 5 after the table had dropped it.
  const { backgroundColor, ...shadow } = useMemo(
    () => elevationStyle(theme, elevation),
    [theme, elevation],
  );

  return (
    <View
      testID={testID}
      style={[
        styles.paper,
        { backgroundColor },
        outline && styles.outlined,
        !glow && shadow,
        glow && getGlowStyles(theme, true),
        style,
      ]}
    >
      {children}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    paper: {
      borderRadius: theme.shape.large,
      backgroundColor: theme.colors.surface,
      padding: theme.spacing.m,
    },
    outlined: {
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },
  });

export default Paper;
