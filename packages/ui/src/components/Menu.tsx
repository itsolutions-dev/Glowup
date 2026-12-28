import React, { useMemo } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  StyleSheet,
  Platform,
} from "react-native";
import Icons from "./Glyph";
import { useTheme, Theme } from "../providers/ThemeProvider";

import Popover from "./Popover";
import Divider from "./Divider";
import OwnScroller from "./internal/OwnScroller";
import type { AnchorPosition } from "./internal/anchorPlacement";
import { MaterialCommunityIconsGlyphs, PressableState } from "./types";
import { colorRoleTokens, type ColorRole } from "./internal/colorRole";
import { a11yState, ariaDisabledRef } from "./internal/a11yState";

export interface MenuItem {
  id: string;
  label: string;
  icon?: MaterialCommunityIconsGlyphs;
  /** Trailing hint, e.g. a keyboard shortcut. */
  trailing?: string;
  disabled?: boolean;
  /** Renders label and icon in error color (e.g. "Delete"). */
  destructive?: boolean;
  /**
   * Renders label and icon in this role's accent (a `success` item that turns something back on). `destructive`
   * wins; a selected item keeps its own colour.
   */
  tone?: ColorRole;
  /**
   * Renders the icon alone in this role's accent, the label keeping its own colour (a coloured mark before a plain
   * label). `destructive` and a selected item win; with `tone` too, the tone colours the label as well.
   */
  iconTone?: ColorRole;
  /** Draws a divider above this item. */
  dividerAbove?: boolean;
  /** Called when the item is clicked, before the menu's own `onClick`. */
  onClick?: () => void;
}

export interface MenuProps {
  /** The element the menu opens from. */
  anchor: React.ReactElement;
  items: MenuItem[];
  /** Whether the menu is open. */
  visible: boolean;
  /** Called on a press outside the menu, on Android back, and after an item is clicked when `closeOnSelect` is on. */
  onClose: () => void;
  /** Close the menu automatically after an item is clicked. Default true. */
  closeOnSelect?: boolean;
  /**
   * Where the menu sits against its anchor: `vertical` is `"bottom"` (below
   * it), `"top"` (above it) or `"center"` (centred on it); `horizontal` lines
   * up the `"left"` edges, the `"right"` edges or the `"center"`s. It flips or
   * slides to stay on screen. Defaults to `{ vertical: "bottom", horizontal: "left" }`.
   */
  anchorPosition?: AnchorPosition;
  /** Draws a divider between every pair of items, on top of any `dividerAbove`. Defaults to `false`. */
  dividers?: boolean;
  /**
   * The `id`s of the items to draw as selected: a tinted row with a check
   * mark, and `accessibilityState.selected` set on it. Items are not marked
   * until you pass it, even as `[]`.
   */
  selected?: string[];
  /** Called with the clicked item, after the item's own `onClick`. */
  onClick?: (item: MenuItem) => void;
  /**
   * A menu of a list's row: the labels in `bodyMedium`, 8 above and below and
   * 16 at the sides of each, the card as wide as its widest label. Defaults to
   * `false`.
   */
  dense?: boolean;
}

const Menu = ({
  anchor,
  items,
  visible,
  onClose,
  closeOnSelect = true,
  anchorPosition,
  dividers = false,
  selected,
  onClick,
  dense = false,
}: MenuProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const handleItemPress = (item: MenuItem) => {
    if (closeOnSelect) onClose();
    item.onClick?.();
    onClick?.(item);
  };

  return (
    <Popover
      visible={visible}
      onDismiss={onClose}
      anchor={anchor}
      anchorPosition={anchorPosition}
    >
      <View style={[styles.menuContent, dense && styles.menuContentDense]}>
        {/* Virtualized past 100 items, where a menu of hundreds draws about a
            screen of them; up to 100 every item is drawn at once. */}
        <OwnScroller>
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            bounces={false}
            style={{ maxHeight: 320 }}
            nestedScrollEnabled
            initialNumToRender={items.length > 100 ? 12 : 100}
            renderItem={({ item, index }) => {
              const isSelected = !!selected?.includes(item.id);
              const accent =
                item.tone && !isSelected
                  ? colorRoleTokens(theme, item.tone).main
                  : undefined;
              const contentColor = item.destructive
                ? theme.colors.error
                : isSelected
                  ? theme.colors.onSecondaryContainer
                  : (accent ?? theme.colors.onSurface);
              const markAccent =
                item.iconTone && !isSelected
                  ? colorRoleTokens(theme, item.iconTone).main
                  : undefined;
              const iconColor = item.destructive
                ? theme.colors.error
                : isSelected
                  ? theme.colors.onSecondaryContainer
                  : (accent ?? markAccent ?? theme.colors.onSurfaceVariant);

              return (
                <React.Fragment key={item.id}>
                  {(item.dividerAbove || (dividers && index > 0)) && (
                    <Divider contentSpacing={0} />
                  )}
                  <Pressable
                    // Not `disabled`: a disabled Pressable lets the touch through
                    // to the popover's backdrop, which would close the menu.
                    onPress={() => !item.disabled && handleItemPress(item)}
                    ref={ariaDisabledRef(item.disabled)}
                    accessibilityLabel={item.label}
                    // A menu with a selection is a group of radio items on the web.
                    accessibilityRole={
                      (Platform.OS === "web"
                        ? selected
                          ? "menuitemradio"
                          : "menuitem"
                        : "button") as any
                    }
                    {...a11yState(selected ? "menuitemradio" : "menuitem", {
                      disabled: item.disabled,
                      selected: selected ? isSelected : undefined,
                    })}
                    style={({ hovered, pressed }: PressableState) => [
                      styles.item,
                      dense && styles.itemDense,
                      item.disabled && { opacity: 0.38 },
                      {
                        backgroundColor:
                          !item.disabled && pressed
                            ? theme.colors.primaryContainer
                            : !item.disabled && hovered
                              ? theme.colors.surfaceContainerHigh
                              : isSelected
                                ? theme.colors.secondaryContainer
                                : "transparent",
                      },
                    ]}
                    {...(Platform.OS === "android" && {
                      android_ripple: { color: theme.colors.onPrimary },
                    })}
                  >
                    <View style={styles.itemRow}>
                      {!!item.icon && (
                        <Icons
                          name={item.icon}
                          size={20}
                          color={iconColor}
                          style={styles.leadingIcon}
                        />
                      )}
                      <Text
                        style={[
                          dense
                            ? theme.typography.bodyMedium
                            : theme.typography.bodyLarge,
                          styles.label,
                          { color: contentColor },
                        ]}
                        numberOfLines={1}
                      >
                        {item.label}
                      </Text>
                      {item.trailing && (
                        <Text
                          style={[
                            theme.typography.labelSmall,
                            { color: theme.colors.onSurfaceVariant },
                          ]}
                        >
                          {item.trailing}
                        </Text>
                      )}
                      {isSelected && (
                        <Icons
                          name="check"
                          size={18}
                          color={iconColor}
                          style={styles.check}
                        />
                      )}
                    </View>
                  </Pressable>
                </React.Fragment>
              );
            }}
          />
        </OwnScroller>
      </View>
    </Popover>
  );
};

export default Menu;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    menuContent: {
      minWidth: 180,
      paddingVertical: 4,
    },
    menuContentDense: { minWidth: 0, paddingVertical: theme.spacing.s },
    itemDense: {
      paddingHorizontal: theme.spacing.m,
      paddingVertical: theme.spacing.s,
      marginHorizontal: 0,
      borderRadius: 0,
    },
    item: {
      paddingHorizontal: 12,
      paddingVertical: 12,
      marginHorizontal: 4,
      borderRadius: 8,
      ...Platform.select({
        web: {
          cursor: "pointer",
          transitionProperty: "background-color" as any,
          transitionDuration: "150ms" as any,
        },
      }),
    },
    itemRow: {
      flexDirection: "row",
      alignItems: "center",
    },
    leadingIcon: {
      marginRight: 12,
    },
    check: {
      marginLeft: 12,
    },
    // Not `flex: 1`: its zero basis lets the shrink-wrapped popover size
    // itself without the labels, which then truncate.
    label: {
      flexGrow: 1,
      flexShrink: 1,
      marginRight: 12,
    },
  });
