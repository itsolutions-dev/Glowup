import React, { useMemo, type ReactNode } from "react";
import { StyleSheet } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import IconButton from "./IconButton";
import Paper from "./Paper";
import Typography from "./Typography";
import { HStack, VStack } from "./Layout/Stack";

export interface PageHeaderProps {
  /** The page's name, drawn `headlineSmall` in `primary`. Left out, no heading is drawn. */
  title?: string;
  /** A short caption above the title (`labelMedium`), such as the kind of record. */
  overline?: string;
  /** Drawn beside the title, usually a `StatusBadge`. */
  status?: ReactNode;
  /** Drawn before the title block, usually an `Avatar`. */
  avatar?: ReactNode;
  /** Draws a back arrow before the title and calls this when it is pressed. */
  onBack?: () => void;
  /** Accessible name of the back arrow. Defaults to `"Back"`. */
  backLabel?: string;
  /** The page's actions, at the end of the title row. */
  actions?: ReactNode;
  /** A row below the title, such as filters or tabs. */
  toolbar?: ReactNode;
  /** Draws the header as a detail page's hero: everything inside an elevation-2 `Paper`. */
  hero?: boolean;
  testID?: string;
}

/**
 * The head of a page: an optional back arrow and avatar, the title with an
 * overline and a status beside it, the actions at the end of the row and a
 * toolbar below. `hero` puts it all in an elevation-2 `Paper`, as a record's
 * detail page opens. Without `hero` it takes no outer padding but a gap of
 * `m` below: put it in a `Page`, whose padding is the inset of both the header
 * and the content.
 */
const PageHeader = ({
  title,
  overline,
  status,
  avatar,
  onBack,
  backLabel = "Back",
  actions,
  toolbar,
  hero = false,
  testID,
}: PageHeaderProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const content = (
    <>
      <HStack spacing="m" align="center" wrap>
        <HStack spacing="m" align="center" style={styles.lead}>
          {onBack && (
            <IconButton
              icon="arrow-left"
              accessibilityLabel={backLabel}
              onClick={onBack}
            />
          )}
          {avatar}
          <VStack spacing="xs" style={styles.heading}>
            {overline ? (
              <Typography variant="labelMedium" color="onSurfaceVariant">
                {overline}
              </Typography>
            ) : null}
            {title || status ? (
              <HStack spacing="s" align="center" wrap>
                {title ? (
                  <Typography
                    variant="headlineSmall"
                    color="primary"
                    accessibilityRole="header"
                    testID="page-title"
                    nowrap
                    style={styles.title}
                  >
                    {title}
                  </Typography>
                ) : null}
                {status}
              </HStack>
            ) : null}
          </VStack>
        </HStack>
        {actions != null && (
          <HStack
            spacing="s"
            align="center"
            justify="flex-end"
            wrap
            style={styles.actions}
          >
            {actions}
          </HStack>
        )}
      </HStack>
      {toolbar}
    </>
  );

  if (hero) {
    return (
      <Paper elevation={2} testID={testID} style={styles.band}>
        <VStack spacing="s">{content}</VStack>
      </Paper>
    );
  }

  return (
    <VStack spacing="s" testID={testID} style={styles.plain}>
      {content}
    </VStack>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    // The hero is a card of its own, so it pads itself.
    band: {
      paddingHorizontal: theme.spacing.l,
      paddingVertical: theme.spacing.m,
    },
    // Without `hero` the Page's padding is the inset: only the gap to the
    // content below belongs to the header.
    plain: { paddingBottom: theme.spacing.m },
    // At its natural width it shares the row with the actions; when both no
    // longer fit the actions wrap below, and alone on its line it gives way.
    lead: { flexGrow: 1, flexShrink: 1, flexBasis: "auto", minWidth: 0 },
    heading: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
    // One line, ellipsized like AppBar's title, rather than overflowing with a long word.
    title: { flexShrink: 1, minWidth: 0 },
    // At the end of the title row, or of their own line once wrapped.
    actions: { flexGrow: 1 },
  });

export default PageHeader;
