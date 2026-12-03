import React, { useMemo, type ReactNode } from "react";
import { StyleSheet } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import IconButton from "./IconButton";
import Paper from "./Paper";
import Typography from "./Typography";
import { HStack, VStack } from "./Layout/Stack";

export interface PageHeaderProps {
  /** The page's name, drawn `headlineSmall` in `primary`. */
  title: string;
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
 * detail page opens.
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
      <HStack spacing="m" align="center">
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
          <HStack spacing="s" align="center" wrap>
            <Typography
              variant="headlineSmall"
              color="primary"
              accessibilityRole="header"
              testID="page-title"
            >
              {title}
            </Typography>
            {status}
          </HStack>
        </VStack>
        {actions != null && (
          <HStack spacing="s" align="center">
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
    <VStack spacing="s" testID={testID} style={styles.band}>
      {content}
    </VStack>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    band: {
      paddingHorizontal: theme.spacing.l,
      paddingVertical: theme.spacing.m,
    },
    // Takes the free width, and lets a long title wrap instead of pushing the actions out.
    heading: { flex: 1, minWidth: 0 },
  });

export default PageHeader;
