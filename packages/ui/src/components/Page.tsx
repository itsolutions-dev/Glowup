import React, { useMemo, type ReactNode } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Box from "./Layout/Box";
import { resolveSpacing, type SpacingValue } from "./Layout/tokens";

export interface PageProps {
  children: ReactNode;
  /** Scrolls the content: the page is a `ScrollView` and the padding goes inside it. */
  scroll?: boolean;
  /** Space around the content, a spacing token or px. Defaults to `"m"`. */
  padding?: SpacingValue;
  /**
   * The widest the content gets, in px: it is centred and takes the full width
   * up to it. Leave it out and the content fills the page.
   */
  maxWidth?: number;
  testID?: string;
}

/**
 * The root of a screen: fills its parent on the `background` colour and pads
 * its content. With `scroll` it is a `ScrollView` whose content carries the
 * padding, so the scrollbar stays at the edge. `maxWidth` centres the content
 * and caps its width.
 */
const Page = ({
  children,
  scroll = false,
  padding = "m",
  maxWidth,
  testID,
}: PageProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const space = resolveSpacing(theme, padding);
  const content =
    maxWidth == null ? (
      children
    ) : (
      <View style={[styles.column, { maxWidth }]}>{children}</View>
    );

  if (scroll) {
    return (
      <ScrollView
        testID={testID}
        style={styles.page}
        contentContainerStyle={[styles.content, { padding: space }]}
      >
        {content}
      </ScrollView>
    );
  }

  return (
    <Box testID={testID} padding={space} style={styles.page}>
      {content}
    </Box>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    page: { flex: 1, backgroundColor: theme.colors.background },
    // Lets a short page's content still fill the height, as without `scroll`.
    content: { flexGrow: 1 },
    // Centred, and as wide as the page up to its `maxWidth`.
    column: { flexGrow: 1, flexShrink: 1, width: "100%", alignSelf: "center" },
  });

export default Page;
