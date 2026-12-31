import React, { useEffect, useMemo, useRef } from "react";
import {
  AccessibilityInfo,
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import Icons from "./Glyph";
import { useTheme, Theme } from "../providers/ThemeProvider";
import Button from "./Button";
import { colorRoleTokens } from "./internal/colorRole";
import { MaterialCommunityIconsGlyphs, PressableState } from "./types";

export interface BannerAction {
  label: string;
  onPress: () => void;
}

type BannerType = "default" | "info" | "success" | "warning" | "error";

export interface BannerProps {
  visible: boolean;
  message: string;
  icon?: MaterialCommunityIconsGlyphs;
  /** Up to two actions, rendered right-aligned below the message. */
  actions?: BannerAction[];
  /**
   * What the message is about: it sets the colours and the default icon.
   * Defaults to `"default"`, the neutral surface with no icon.
   */
  type?: BannerType;
  /** Show a close (X) button; requires onDismiss. */
  dismissable?: boolean;
  onDismiss?: () => void;
  /** Accessible name of the close button. Defaults to `"Dismiss banner"`. */
  closeLabel?: string;
  /** Root testID. The close button gets `${testID}-close`. */
  testID?: string;
}

const DEFAULT_ICONS: Record<BannerType, MaterialCommunityIconsGlyphs | null> = {
  default: null,
  info: "information-outline",
  success: "check-circle-outline",
  warning: "alert-outline",
  error: "alert-circle-outline",
};

const Banner = ({
  visible,
  message,
  icon,
  actions,
  type = "default",
  dismissable,
  onDismiss,
  closeLabel = "Dismiss banner",
  testID,
}: BannerProps) => {
  const { theme } = useTheme();
  const { styles, iconColor } = useMemo(
    () => makeStyles(theme, type),
    [theme, type],
  );

  // iOS has no live region: VoiceOver hears a banner only when told. As with
  // Android's live region, one already up when the screen opens is not read out.
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (visible && message && Platform.OS === "ios") {
      AccessibilityInfo.announceForAccessibility(message);
    }
  }, [visible, message]);

  if (!visible) return null;

  const iconName = icon ?? DEFAULT_ICONS[type];
  // On the web an alert interrupts the moment it is inserted, even one drawn
  // with the page; a banner waits its turn.
  const isWeb = Platform.OS === "web";

  return (
    <View
      style={styles.container}
      testID={testID}
      role={isWeb ? "status" : undefined}
      accessibilityRole={isWeb ? undefined : "alert"}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.messageRow}>
        {!!iconName && (
          <Icons
            name={iconName}
            size={24}
            color={iconColor}
            style={styles.leadingIcon}
          />
        )}
        <Text style={[theme.typography.bodyMedium, styles.messageText]}>
          {message}
        </Text>
        {dismissable && onDismiss && (
          <Pressable
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel={closeLabel}
            testID={testID ? `${testID}-close` : undefined}
            style={({ pressed, hovered }: PressableState) => [
              styles.closeButton,
              { opacity: pressed ? 0.7 : hovered ? 0.5 : 1 },
            ]}
          >
            <Icons name="close" size={20} color={iconColor} />
          </Pressable>
        )}
      </View>

      {actions && actions.length > 0 && (
        <View style={styles.actionsRow}>
          {actions.slice(0, 2).map((action) => (
            <Button
              key={action.label}
              variant="text"
              onClick={action.onPress}
              style={styles.actionButton}
            >
              {action.label}
            </Button>
          ))}
        </View>
      )}
    </View>
  );
};

export default Banner;

const makeStyles = (theme: Theme, type: BannerType) => {
  const {
    main: iconColor,
    container: backgroundColor,
    onContainer: textColor,
  } = type === "default"
    ? {
        main: theme.colors.primary,
        container: theme.colors.surfaceContainerLow,
        onContainer: theme.colors.onSurface,
      }
    : colorRoleTokens(theme, type);

  const styles = StyleSheet.create({
    container: {
      width: "100%",
      backgroundColor,
      paddingHorizontal: 16,
      paddingTop: 16,
      paddingBottom: 8,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outlineVariant,
    },
    messageRow: {
      flexDirection: "row",
      alignItems: "flex-start",
    },
    leadingIcon: {
      marginRight: 16,
    },
    messageText: {
      color: textColor,
      flex: 1,
    },
    actionsRow: {
      flexDirection: "row",
      justifyContent: "flex-end",
      marginTop: 8,
      gap: 8,
    },
    actionButton: {
      paddingVertical: 6,
      paddingHorizontal: 12,
      minHeight: 32,
    },
    closeButton: {
      marginLeft: 8,
      padding: 4,
      ...Platform.select({
        web: { cursor: "pointer" },
      }),
    },
  });

  return { styles, iconColor };
};
