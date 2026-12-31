import React, { useMemo } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import Icons from "./Glyph";
import { useTheme, Theme } from "../providers/ThemeProvider";
import { MaterialCommunityIconsGlyphs, PressableState } from "./types";
import { a11yState } from "./internal/a11yState";

export interface BreadcrumbItem {
  id: string;
  label: string;
  icon?: MaterialCommunityIconsGlyphs;
  onPress?: () => void;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  /** The glyph between two items. Defaults to `"chevron-right"`. */
  separator?: MaterialCommunityIconsGlyphs;
  /**
   * Text between two items instead of the `separator` glyph (`"›"`, `"/"`),
   * part of the line's text as a path reads.
   */
  separatorText?: string;
  /** Collapse middle items behind an ellipsis when exceeding this count. */
  maxItems?: number;
  /** Names the landmark for assistive tech. Defaults to `"Breadcrumbs"`. */
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  /** Finds the breadcrumbs in tests (their root view). */
  testID?: string;
}

const ELLIPSIS_ID = "__ellipsis__";

const Breadcrumbs = ({
  items,
  separator = "chevron-right",
  separatorText,
  maxItems,
  accessibilityLabel = "Breadcrumbs",
  style,
  testID,
}: BreadcrumbsProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const visibleItems = useMemo(() => {
    if (!maxItems || items.length <= maxItems || items.length < 3) {
      return items;
    }
    const tailCount = Math.max(1, maxItems - 2);
    return [
      items[0],
      { id: ELLIPSIS_ID, label: "…" } as BreadcrumbItem,
      ...items.slice(items.length - tailCount),
    ];
  }, [items, maxItems]);

  return (
    <View
      testID={testID}
      style={[styles.container, style]}
      role="navigation"
      accessibilityLabel={accessibilityLabel}
    >
      {visibleItems.map((item, index) => {
        const isLast = index === visibleItems.length - 1;
        const isEllipsis = item.id === ELLIPSIS_ID;
        const pressable = !isLast && !isEllipsis && !!item.onPress;

        const content = (hovered?: boolean) => (
          <>
            {!!item.icon && (
              <Icons
                name={item.icon}
                size={16}
                color={
                  isLast
                    ? theme.colors.onSurface
                    : theme.colors.onSurfaceVariant
                }
                style={styles.itemIcon}
              />
            )}
            <Text
              style={[
                theme.typography.bodyMedium,
                {
                  color: isLast
                    ? theme.colors.onSurface
                    : hovered
                      ? theme.colors.primary
                      : theme.colors.onSurfaceVariant,
                },
                isLast && styles.currentLabel,
                hovered && { textDecorationLine: "underline" },
              ]}
              numberOfLines={1}
            >
              {item.label}
            </Text>
          </>
        );

        return (
          <React.Fragment key={item.id}>
            {pressable ? (
              <Pressable
                onPress={item.onPress}
                accessibilityRole="link"
                accessibilityLabel={item.label}
                style={[styles.item, styles.itemPressable]}
              >
                {({ hovered }: PressableState) => content(hovered)}
              </Pressable>
            ) : (
              // Plain text, not a disabled Pressable: that reads the current
              // page as a control that is switched off.
              <View
                accessible
                accessibilityRole="text"
                accessibilityLabel={item.label}
                // The last item is where the user is: "link" maps selected to
                // aria-current="page".
                {...a11yState("link", isLast ? { selected: true } : undefined)}
                style={styles.item}
              >
                {content()}
              </View>
            )}

            {!isLast && separatorText != null ? (
              <Text
                aria-hidden
                style={[
                  theme.typography.bodyMedium,
                  styles.separator,
                  { color: theme.colors.onSurfaceVariant },
                ]}
              >
                {separatorText}
              </Text>
            ) : (
              !isLast && (
                <Icons
                  name={separator}
                  size={16}
                  color={theme.colors.onSurfaceVariant}
                  style={styles.separator}
                />
              )
            )}
          </React.Fragment>
        );
      })}
    </View>
  );
};

export default Breadcrumbs;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      flexDirection: "row",
      alignItems: "center",
      flexWrap: "wrap",
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: 4,
    },
    itemPressable: {
      ...Platform.select({
        web: { cursor: "pointer" },
      }),
    },
    itemIcon: {
      marginRight: 4,
    },
    currentLabel: {
      fontWeight: "600",
    },
    separator: {
      marginHorizontal: 4,
    },
  });
