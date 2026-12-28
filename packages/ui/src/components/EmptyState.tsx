import React, { useMemo } from "react";
import { View, StyleSheet } from "react-native";
import Icons from "./Glyph";
import { useTheme, Theme } from "../providers/ThemeProvider";
import Typography from "./Typography";
import Button from "./Button";
import { MaterialCommunityIconsGlyphs } from "./types";

interface EmptyStateAction {
  label: string;
  onPress: () => void;
  iconName?: MaterialCommunityIconsGlyphs;
}

export interface EmptyStateProps {
  icon?: MaterialCommunityIconsGlyphs;
  title: string;
  description?: string;
  action?: EmptyStateAction;
  /**
   * `"plain"` is the quiet state of a list that is empty because of its filters: the bare icon with no disc,
   * the message in `onSurfaceVariant` and an outlined action. Defaults to `"default"`.
   */
  variant?: "default" | "plain";
  /**
   * `"large"` is the invitation that fills a pane: a 90 px icon, the message
   * in `bodyLarge`, 16 between them. Defaults to `"default"`.
   */
  size?: "default" | "large";
}

const EmptyState = ({
  icon = "inbox-outline",
  title,
  description,
  action,
  variant = "default",
  size = "default",
}: EmptyStateProps) => {
  const large = size === "large";
  const plain = variant === "plain";
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={styles.container}>
      <View
        style={
          plain
            ? [styles.iconBare, large && { marginBottom: theme.spacing.m }]
            : styles.iconCircle
        }
      >
        <Icons
          name={icon}
          size={large ? 90 : 40}
          color={plain ? theme.colors.outline : theme.colors.onSurfaceVariant}
        />
      </View>

      <Typography
        variant={large ? "bodyLarge" : plain ? "bodyMedium" : "titleMedium"}
        style={[
          styles.title,
          plain && { color: theme.colors.onSurfaceVariant },
        ]}
      >
        {title}
      </Typography>

      {!!description && (
        <Typography variant="bodyMedium" style={styles.description}>
          {description}
        </Typography>
      )}

      {action && (
        <Button
          variant={plain ? "outlined" : "tonal"}
          onClick={action.onPress}
          iconName={action.iconName}
          style={styles.actionButton}
        >
          {action.label}
        </Button>
      )}
    </View>
  );
};

export default EmptyState;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: theme.spacing.xl,
      paddingHorizontal: theme.spacing.l,
      width: "100%",
    },
    iconCircle: {
      width: 80,
      height: 80,
      borderRadius: 40,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: theme.colors.surfaceContainerHigh,
      marginBottom: theme.spacing.m,
    },
    iconBare: {
      marginBottom: theme.spacing.s,
    },
    title: {
      color: theme.colors.onSurface,
      textAlign: "center",
      marginBottom: theme.spacing.xs,
    },
    description: {
      color: theme.colors.onSurfaceVariant,
      textAlign: "center",
      maxWidth: 360,
      marginBottom: theme.spacing.m,
    },
    actionButton: {
      marginTop: theme.spacing.xs,
    },
  });
