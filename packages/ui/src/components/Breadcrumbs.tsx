import React, { useMemo } from "react";
import { View, Text, Pressable, StyleSheet, Platform } from "react-native";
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
  /**
   * `"link"` draws the items that open something as links in the primary
   * colour, an icon of 18 px before its label, 10 px between an item and its
   * separator, the current item in the medium weight. Defaults to `"quiet"`.
   */
  look?: "quiet" | "link";
}

const ELLIPSIS_ID = "__ellipsis__";

const Breadcrumbs = ({
  items,
  separator = "chevron-right",
  separatorText,
  maxItems,
  look = "quiet",
}: BreadcrumbsProps) => {
  const link = look === "link";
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
      style={styles.container}
      role="navigation"
      accessibilityLabel="Breadcrumbs"
    >
      {visibleItems.map((item, index) => {
        const isLast = index === visibleItems.length - 1;
        const isEllipsis = item.id === ELLIPSIS_ID;
        const pressable = !isLast && !isEllipsis && !!item.onPress;

        return (
          <React.Fragment key={item.id}>
            <Pressable
              onPress={pressable ? item.onPress : undefined}
              disabled={!pressable}
              accessibilityRole={pressable ? "link" : "text"}
              accessibilityLabel={item.label}
              // The last item is where the user is ("link" maps selected to
              // aria-current="page"), pressable or not.
              {...a11yState("link", isLast ? { selected: true } : undefined)}
              style={[styles.item, pressable && styles.itemPressable]}
            >
              {({ hovered }: PressableState) => (
                <>
                  {!!item.icon && (
                    <Icons
                      name={item.icon}
                      size={link ? 18 : 16}
                      color={
                        isLast
                          ? theme.colors.onSurface
                          : link && pressable
                            ? theme.colors.primary
                            : theme.colors.onSurfaceVariant
                      }
                      style={link ? styles.linkIcon : styles.itemIcon}
                    />
                  )}
                  <Text
                    style={[
                      theme.typography.bodyMedium,
                      {
                        color: isLast
                          ? theme.colors.onSurface
                          : (hovered || link) && pressable
                            ? theme.colors.primary
                            : theme.colors.onSurfaceVariant,
                      },
                      isLast &&
                        (link ? styles.linkCurrent : styles.currentLabel),
                      hovered &&
                        pressable && {
                          textDecorationLine: "underline",
                        },
                    ]}
                    numberOfLines={1}
                  >
                    {item.label}
                  </Text>
                </>
              )}
            </Pressable>

            {!isLast && separatorText != null ? (
              <Text
                aria-hidden
                style={[
                  theme.typography.bodyMedium,
                  link ? styles.linkSeparator : styles.separator,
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
    linkIcon: { marginRight: 6 },
    linkCurrent: { fontWeight: "500" },
    linkSeparator: { marginHorizontal: 10 },
  });
