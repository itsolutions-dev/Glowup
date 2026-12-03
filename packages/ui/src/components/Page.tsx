import React, { useMemo, type ReactNode } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Box from "./Layout/Box";
import { resolveSpacing, type SpacingValue } from "./Layout/tokens";

export interface PageProps {
  children: ReactNode;
  /** Scrolls the content: the page is a `ScrollView` and the padding goes inside it. */
  scroll?: boolean;
  /** Space around the content, a spacing token or px. Defaults to `"m"`. */
  padding?: SpacingValue;
  testID?: string;
}

/**
 * The root of a screen: fills its parent on the `background` colour and pads
 * its content. With `scroll` it is a `ScrollView` whose content carries the
 * padding, so the scrollbar stays at the edge.
 */
const Page = ({
  children,
  scroll = false,
  padding = "m",
  testID,
}: PageProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const space = resolveSpacing(theme, padding);

  if (scroll) {
    return (
      <ScrollView
        testID={testID}
        style={styles.page}
        contentContainerStyle={[styles.content, { padding: space }]}
      >
        {children}
      </ScrollView>
    );
  }

  return (
    <Box testID={testID} padding={space} style={styles.page}>
      {children}
    </Box>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: theme.colors.background },
    // Lets a short page's content still fill the height, as without `scroll`.
    content: { flexGrow: 1 },
  });

export default Page;
