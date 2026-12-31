import React, { useMemo } from "react";
import { StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import { Theme, useTheme } from "../../providers/ThemeProvider";

export interface CardContentProps {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Finds this part of the card in tests (its root view). */
  testID?: string;
}

/** The body of a `Card`: vertical rhythm between the header and the actions. */
const CardContent = ({ children, style, testID }: CardContentProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View testID={testID} style={[styles.content, style]}>
      {children}
    </View>
  );
};

export default CardContent;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    content: {
      gap: theme.spacing.s,
      paddingTop: theme.spacing.s,
    },
  });
