import React, { useMemo } from "react";
import { Platform, Pressable, StyleSheet, View } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { getFocusRing, useTheme, Theme } from "../providers/ThemeProvider";
import Badge from "./Badge";
import Icon from "./Icon";
import Typography from "./Typography";
import type { NavBarItem } from "./NavBar";
import type { PressableState } from "./types";
import { activeGlyph } from "./internal/activeGlyph";
import { a11yState, nameWithValue } from "./internal/a11yState";
import { focusVisible } from "./internal/focusVisible";
import { linkPressProps, useNavigateHandler } from "../providers/LinkProvider";

// M3 navigation rail: 80dp container, 56x32 active indicator, 56dp per item.
const RAIL_WIDTH = 80;
const INDICATOR_WIDTH = 56;
const INDICATOR_HEIGHT = 32;

export interface NavigationRailProps {
  /** Destinations, same shape as `NavBar`'s. Three to seven per M3. */
  items: NavBarItem[];
  /** `id` of the current destination. */
  activeId: string;
  /**
   * Called with the `id` of the pressed destination. Optional when every
   * item has an `href` under a `LinkProvider`.
   */
  onItemPress?: (id: string) => void;
  /**
   * `"always"` labels every destination, `"selected"` only the active one,
   * `"none"` none (the label is still the accessible name). Defaults to `"always"`.
   */
  showLabels?: "always" | "selected" | "none";
  /** Above the destinations: typically a menu `IconButton` and/or a `FAB`. */
  header?: React.ReactNode;
  /** Pinned to the bottom of the rail. */
  footer?: React.ReactNode;
  /** Where the destinations sit vertically. Defaults to `"top"`. */
  alignment?: "top" | "center";
  /** Names the rail for assistive tech ("Main"), to tell it from another. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * The Material 3 navigation rail: the side-mounted counterpart of
 * `NavBar` for medium and expanded windows. Presentational only — it
 * reports presses, and the app's router decides what they mean.
 */
const NavigationRail = ({
  items,
  activeId,
  onItemPress,
  showLabels = "always",
  header,
  footer,
  alignment = "top",
  accessibilityLabel,
  style,
  testID,
}: NavigationRailProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const navigate = useNavigateHandler();
  // Links (an item with `href`) make it a navigation landmark: a tab list
  // holds tabs only.
  const links = items.some((item) => item.href);

  return (
    <View
      style={[styles.container, style]}
      role={links ? "navigation" : undefined}
      accessibilityRole={links ? undefined : "tablist"}
      aria-orientation={links ? undefined : "vertical"}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      {header != null && <View style={styles.header}>{header}</View>}
      <View
        style={[
          styles.items,
          alignment === "center" && { justifyContent: "center" },
        ]}
      >
        {items.map((item) => {
          const active = item.id === activeId;
          const icon = activeGlyph(item.icon, active);
          const count =
            item.badgeCount && item.badgeCount > 0
              ? String(item.badgeCount)
              : undefined;
          const showLabel =
            showLabels === "always" || (showLabels === "selected" && active);
          const role = item.href ? "link" : links ? "button" : "tab";

          return (
            <Pressable
              key={item.id}
              {...linkPressProps(
                item.href,
                onItemPress && (() => onItemPress(item.id)),
                navigate,
                item.disabled,
              )}
              disabled={item.disabled}
              accessibilityRole={role}
              accessibilityLabel={nameWithValue(item.label, count)}
              {...a11yState(
                role,
                { selected: active, disabled: item.disabled },
                count ? { text: count } : undefined,
              )}
              style={[styles.item, item.disabled && styles.disabled]}
            >
              {({ hovered, pressed, focused }: PressableState) => (
                <>
                  <View
                    style={[
                      styles.indicator,
                      active && {
                        backgroundColor: theme.colors.secondaryContainer,
                      },
                      !active &&
                        (hovered || pressed) && {
                          backgroundColor: theme.colors.surfaceContainerHigh,
                        },
                      Platform.OS === "web" &&
                        focusVisible(focused) &&
                        styles.focused,
                    ]}
                  >
                    <Icon
                      source={icon}
                      size={24}
                      color={
                        active
                          ? theme.colors.onSecondaryContainer
                          : theme.colors.onSurfaceVariant
                      }
                    />
                    {!!count && (
                      <View style={styles.badge}>
                        <Badge count={item.badgeCount} />
                      </View>
                    )}
                  </View>
                  {showLabel && (
                    <Typography
                      variant="labelMedium"
                      numberOfLines={1}
                      style={{
                        color: active
                          ? theme.colors.onSurface
                          : theme.colors.onSurfaceVariant,
                      }}
                    >
                      {item.label}
                    </Typography>
                  )}
                </>
              )}
            </Pressable>
          );
        })}
      </View>
      {footer != null && <View style={styles.footer}>{footer}</View>}
    </View>
  );
};

export default NavigationRail;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      width: RAIL_WIDTH,
      alignSelf: "stretch",
      alignItems: "center",
      paddingVertical: theme.spacing.m,
      gap: theme.spacing.m,
      backgroundColor: theme.colors.surface,
    },
    header: {
      alignItems: "center",
      gap: theme.spacing.s,
    },
    items: {
      flex: 1,
      alignSelf: "stretch",
      alignItems: "center",
      gap: theme.spacing.s,
    },
    item: {
      alignSelf: "stretch",
      alignItems: "center",
      gap: theme.spacing.xs,
      minHeight: 56,
      paddingVertical: theme.spacing.xs,
      ...Platform.select({ web: { cursor: "pointer" } }),
    },
    indicator: {
      width: INDICATOR_WIDTH,
      height: INDICATOR_HEIGHT,
      borderRadius: INDICATOR_HEIGHT / 2,
      alignItems: "center",
      justifyContent: "center",
      ...Platform.select({
        web: {
          transitionProperty: "background-color" as any,
          transitionDuration: "150ms" as any,
        },
      }),
    },
    focused: getFocusRing(theme),
    disabled: { opacity: 0.38 },
    badge: {
      position: "absolute",
      top: -4,
      right: 4,
    },
    footer: {
      alignItems: "center",
      gap: theme.spacing.s,
    },
  });
