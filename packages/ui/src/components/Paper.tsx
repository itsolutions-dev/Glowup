import React, { useMemo } from "react";
import { View, StyleSheet, Platform, StyleProp, ViewStyle } from "react-native";
import { useTheme, Theme, getGlowStyles } from "../providers/ThemeProvider";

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

  const elev = elevation < 0 ? 0 : elevation > 5 ? 5 : elevation;

  // Each level's role is a token (`theme.components.paper.surface`): a palette
  // can draw its low levels on `surface` and let the shadow lift them.
  const backgroundColor =
    theme.colors[theme.components.paper.surface[elev]] ?? theme.colors.surface;

  return (
    <View
      testID={testID}
      style={[
        styles.paper,
        { backgroundColor: backgroundColor },
        outline && styles.outlined,
        elev > 0 && !glow && styles[`elevation${elev as 1 | 2 | 3 | 4 | 5}`],
        glow && getGlowStyles(theme, true),
        style,
      ]}
    >
      {children}
    </View>
  );
};

/**
 * A level's web shadow, from `theme.components.paper.shadow`: nothing when the
 * token is `"none"`, so a palette without shadows draws as it always did.
 */
const webShadow = (theme: Theme, level: number): ViewStyle => {
  const shadow = theme.components.paper.shadow[level];
  return shadow && shadow !== "none"
    ? ({ boxShadow: shadow } as ViewStyle)
    : {};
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
    // A shadow per level: native on iOS and Android, the theme's token on the web.
    elevation1: {
      ...Platform.select({
        ios: {
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.1,
          shadowRadius: 1,
        },
        android: { elevation: 1 },
        web: webShadow(theme, 1),
      }),
    },
    elevation2: {
      // Add this
      ...Platform.select({
        ios: {
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.12,
          shadowRadius: 3,
        },
        android: { elevation: 2 },
        web: webShadow(theme, 2),
      }),
    },
    elevation3: {
      ...Platform.select({
        ios: {
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 6,
        },
        android: { elevation: 6 },
        web: webShadow(theme, 3),
      }),
    },
    elevation4: {
      // Add this
      ...Platform.select({
        ios: {
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 6 },
          shadowOpacity: 0.2,
          shadowRadius: 8,
        },
        android: { elevation: 8 },
        web: webShadow(theme, 4),
      }),
    },
    elevation5: {
      // Add this
      ...Platform.select({
        ios: {
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.25,
          shadowRadius: 10,
        },
        android: { elevation: 12 },
        web: webShadow(theme, 5),
      }),
    },
  });

export default Paper;
