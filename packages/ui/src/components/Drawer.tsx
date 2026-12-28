import React, { createContext, useContext, useMemo, useState } from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import type { StyleProp, ViewStyle } from "react-native";
import { useTheme, Theme } from "../providers/ThemeProvider";
import { useDensity, type Density } from "../providers/Density";
import Collapse from "./Collapse";
import Divider from "./Divider";
import Icon from "./Icon";
import IconButton from "./IconButton";
import Typography from "./Typography";
import SideOverlay from "./internal/SideOverlay";
import { elevationStyle } from "./internal/elevation";
import type { MaterialCommunityIconsGlyphs, PressableState } from "./types";
import { activeGlyph } from "./internal/activeGlyph";
import { a11yState } from "./internal/a11yState";
import { focusVisible } from "./internal/focusVisible";
import { linkPressProps, useNavigateHandler } from "../providers/LinkProvider";
import { gradientStyle } from "../providers/gradient";

// M3 navigation drawer: up to 360dp wide, 56dp items with a full-width pill
// indicator inset 12dp from the container edges.
const DRAWER_WIDTH = 360;
// Top and bottom drawers: the tallest they grow before their content scrolls.
const DRAWER_HEIGHT = 360;
// `dense` packs a long menu for a mouse: a row every 36 px, about 20 in 800 px
// instead of 12. Its 32 px pill keeps 2 px above and below (`gap`), so a hovered
// item does not run into the selected one. `rail` is the width when collapsed.
const SIZES = {
  normal: { item: 56, gap: 0, inset: 12, indent: 16, icon: 24, rail: 72 },
  dense: { item: 32, gap: 2, inset: 8, indent: 12, icon: 20, rail: 56 },
};
// Icons only: the width of a navigation rail at the normal density (56 when dense).
export const DRAWER_COLLAPSED_WIDTH = SIZES.normal.rail;

// Internal: how deep an item sits, whether the drawer shows icons only and
// whether it is dense (the Drawer's resolved density, kept off the global
// DensityContext so the content of a side sheet does not change with it).
const LevelContext = createContext(0);
const CollapsedContext = createContext(false);
const SelectedStyleContext = createContext<"tonal" | "brand">("tonal");
const DenseContext = createContext(false);

export interface DrawerItemProps {
  label: string;
  /** Leading glyph. The active state strips an "-outline" suffix. */
  icon?: MaterialCommunityIconsGlyphs;
  /** Whether this is the current destination. */
  selected?: boolean;
  /** Trailing text, e.g. an unread count: `24`, `"100+"`. */
  badge?: string | number;
  /** Optional for an item with `children`, whose press opens and closes them. */
  onClick?: () => void;
  /**
   * Where the item goes: a real anchor on the web (its URL on hover, Ctrl or
   * middle click for a new tab). A plain click runs `onClick` and then the
   * `LinkProvider`'s `navigate`; with neither, the browser follows the link.
   * On iOS and Android a press runs both. A group (an item with `children`)
   * opens and closes instead, unless the drawer is `collapsed`.
   */
  href?: string;
  /**
   * Sub-items (`DrawerItem`s): makes this a group. Pressing it toggles them,
   * and they are indented one level. Hidden while the drawer is `collapsed`.
   */
  children?: React.ReactNode;
  /** For a group: start open. Defaults to `false`. */
  defaultExpanded?: boolean;
  /** For a group: called with the new state after the user toggles it. */
  onToggle?: (expanded: boolean) => void;
  disabled?: boolean;
  testID?: string;
}

/** One destination in a `Drawer`. */
export const DrawerItem = ({
  label,
  icon,
  selected = false,
  badge,
  onClick,
  href,
  children,
  defaultExpanded = false,
  onToggle,
  disabled = false,
  testID,
}: DrawerItemProps) => {
  const { theme } = useTheme();
  const level = useContext(LevelContext);
  const collapsed = useContext(CollapsedContext);
  const selectedStyle = useContext(SelectedStyleContext);
  const dense = useContext(DenseContext);
  const size = SIZES[dense ? "dense" : "normal"];
  const [expanded, setExpanded] = useState(defaultExpanded);
  // Collapsed, the children are hidden: a group is a plain item then, with no
  // open state to flip or announce.
  const isGroup = !collapsed && React.Children.toArray(children).length > 0;
  const styles = useMemo(() => makeStyles(theme, dense), [theme, dense]);
  // The brand fill needs the palette's gradient: without one the item stays tonal.
  const brand = selected && selectedStyle === "brand" && theme.gradient != null;
  const content = brand
    ? theme.gradient!.on
    : selected
      ? theme.colors.onSecondaryContainer
      : theme.colors.onSurfaceVariant;
  const glyph = icon && activeGlyph(icon, selected);

  const navigate = useNavigateHandler();
  const toggle = () => {
    const next = !expanded;
    setExpanded(next);
    onToggle?.(next);
    onClick?.();
  };
  const press = isGroup
    ? { onPress: toggle }
    : linkPressProps(href, onClick, navigate);

  const row = (
    <Pressable
      {...press}
      disabled={disabled}
      accessibilityRole={isGroup ? "button" : "link"}
      accessibilityLabel={label}
      {...a11yState(isGroup ? "button" : "link", {
        selected,
        disabled,
        expanded: isGroup ? expanded : undefined,
      })}
      testID={testID}
      style={({ hovered, pressed, focused }: PressableState) => [
        styles.item,
        !collapsed &&
          level > 0 && { paddingStart: theme.spacing.m + level * size.indent },
        collapsed && styles.itemCollapsed,
        selected &&
          (brand
            ? gradientStyle(theme.gradient!.from, theme.gradient!.to)
            : { backgroundColor: theme.colors.secondaryContainer }),
        !selected &&
          (hovered || pressed) && {
            backgroundColor: theme.colors.surfaceContainerHigh,
          },
        Platform.OS === "web" && focusVisible(focused) && styles.focused,
        disabled && styles.disabled,
      ]}
    >
      {glyph ? (
        <Icon source={glyph} size={size.icon} color={content} />
      ) : (
        // Icons only and no icon given: the first letter of the label stands in.
        collapsed && (
          <Typography variant="titleMedium" style={{ color: content }}>
            {label.charAt(0).toUpperCase()}
          </Typography>
        )
      )}
      {!collapsed && (
        <Typography
          variant="labelLarge"
          numberOfLines={1}
          style={[styles.itemLabel, { color: content }]}
        >
          {label}
        </Typography>
      )}
      {!collapsed && badge != null && badge !== "" && (
        <Typography variant="labelLarge" style={{ color: content }}>
          {String(badge)}
        </Typography>
      )}
      {!collapsed && isGroup && (
        <Icon
          source={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={content}
        />
      )}
    </Pressable>
  );

  if (!isGroup) return row;
  return (
    <>
      {row}
      {!collapsed && (
        <LevelContext.Provider value={level + 1}>
          <Collapse open={expanded}>{children}</Collapse>
        </LevelContext.Provider>
      )}
    </>
  );
};

export interface DrawerSectionProps {
  /** Section headline. */
  title?: string;
  children: React.ReactNode;
  /** Draws a divider above the section — between it and the one before. */
  showDivider?: boolean;
  /** Makes the title a button that opens and closes the items. Needs a `title`. */
  collapsible?: boolean;
  /** For a collapsible section: start open. Defaults to `true`. */
  defaultExpanded?: boolean;
  /** For a collapsible section: called with the new state after the user toggles it. */
  onToggle?: (expanded: boolean) => void;
}

/** A titled group of `DrawerItem`s. */
export const DrawerSection = ({
  title,
  children,
  showDivider = false,
  collapsible = false,
  defaultExpanded = true,
  onToggle,
}: DrawerSectionProps) => {
  const { theme } = useTheme();
  const dense = useContext(DenseContext);
  const styles = useMemo(() => makeStyles(theme, dense), [theme, dense]);
  const collapsed = useContext(CollapsedContext);
  const [expanded, setExpanded] = useState(defaultExpanded);
  const canCollapse = collapsible && !!title && !collapsed;

  let heading: React.ReactNode = null;
  if (!!title && !collapsed) {
    heading = canCollapse ? (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={title}
        {...a11yState("header", { expanded })}
        onPress={() => {
          setExpanded(!expanded);
          onToggle?.(!expanded);
        }}
        style={[
          styles.sectionTitleRow,
          Platform.select({ web: { cursor: "pointer" } }),
        ]}
      >
        <Typography
          variant="titleSmall"
          accessibilityRole="header"
          style={styles.sectionTitleText}
        >
          {title}
        </Typography>
        <Icon
          source={expanded ? "chevron-up" : "chevron-down"}
          size={20}
          color={theme.colors.onSurfaceVariant}
        />
      </Pressable>
    ) : (
      <Typography
        variant="titleSmall"
        accessibilityRole="header"
        style={styles.sectionTitle}
      >
        {title}
      </Typography>
    );
  }

  return (
    <View style={styles.section}>
      {showDivider && <Divider style={styles.divider} />}
      {heading}
      {canCollapse ? <Collapse open={expanded}>{children}</Collapse> : children}
    </View>
  );
};

export interface DrawerProps {
  /**
   * `"static"` is a permanent panel in the layout, beside the content, with no
   * scrim. `"swipeable"` slides over the content on a scrim, and a drag toward
   * its edge, the scrim, Android back and Escape (web) close it.
   * Defaults to `"static"`.
   */
  variant?: "static" | "swipeable";
  /**
   * The window edge it is attached to: `"left"` and `"right"` are columns of
   * `width`, `"top"` and `"bottom"` span the full width and are as tall as
   * their content, up to `height`. The edges are physical, not mirrored in
   * right-to-left layouts. Defaults to `"left"`.
   */
  position?: "left" | "right" | "top" | "bottom";
  /** Swipeable only: whether the drawer is open. */
  visible?: boolean;
  /**
   * Called by the close button, and by a swipeable drawer's scrim, closing
   * drag, Android back and Escape (web).
   */
  onClose?: () => void;
  /**
   * The level of the surface, 0 to 5: the tone it is painted in and, on iOS
   * and Android, its shadow. Defaults to `0` when static and `1` when
   * swipeable.
   */
  elevation?: number;
  /** Pinned above the scrolling items: a logo, a site picker. */
  header?: React.ReactNode;
  /**
   * Icons only, 72 wide: labels, badges, titles and sub-items are hidden (an
   * item without an icon shows its first letter). Defaults to `false`.
   */
  collapsed?: boolean;
  /**
   * How the selected item is drawn: `"tonal"` is the secondary container,
   * `"brand"` the palette's gradient with its own content colour. A palette
   * without a `gradient` stays tonal. Defaults to `"tonal"`.
   */
  selectedStyle?: "tonal" | "brand";
  /**
   * `"dense"` fits a long menu: a row every 36 px instead of 56 (a 32 px
   * pill with a little space around it, so they do not touch), 20 px icons,
   * tighter section titles and a 56 px rail when `collapsed`. Sections and
   * groups still open and close. Defaults to the `ThemeProvider`'s density,
   * else `"normal"`. A side sheet's header, content and actions do not change.
   */
  density?: Density;
  /**
   * Headline at the top of the drawer. With a close button, a back button or
   * `actions` it is the title of a header row instead, in a larger type.
   */
  title?: string;
  /**
   * `DrawerSection`s and/or `DrawerItem`s, or any content when the drawer is a
   * side sheet (a form, filters, details).
   */
  children: React.ReactNode;
  /** Pinned below the scrolling items. */
  footer?: React.ReactNode;
  /** A row of buttons at the bottom, below a divider. */
  actions?: React.ReactNode;
  /** Adds a close button to the header row, which calls `onClose`. Defaults to `false`. */
  showCloseButton?: boolean;
  /**
   * Accessible name of the close button, and of the scrim of a swipeable
   * drawer. Defaults to `"Close"` (the scrim's to `"Close drawer"`).
   */
  closeText?: string;
  /** Shows a back button before the title, for a drawer with sub-pages. */
  onBack?: () => void;
  /** Accessible name of the back button. Defaults to `"Back"`. */
  backText?: string;
  /** Left and right: defaults to 360 (M3), capped at the window width when swipeable. */
  width?: number;
  /** Top and bottom: the largest height, defaults to 360. */
  height?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * The Material 3 navigation drawer, which doubles as a side sheet: with
 * `position`, any content as `children` and a close button, it holds filters,
 * details or a form on any edge of the window. Presentational and
 * navigator-agnostic: it lays out destinations and reports presses; the app's
 * router owns the rest.
 */
const Drawer = ({
  variant = "static",
  position = "left",
  visible = false,
  onClose,
  elevation: elevationProp,
  header,
  collapsed = false,
  selectedStyle = "tonal",
  density,
  title,
  children,
  footer,
  actions,
  showCloseButton = false,
  closeText,
  onBack,
  backText = "Back",
  width: widthProp = DRAWER_WIDTH,
  height = DRAWER_HEIGHT,
  style,
  testID,
}: DrawerProps) => {
  const { theme } = useTheme();
  const dense = useDensity(density) === "dense";
  const styles = useMemo(() => makeStyles(theme, dense), [theme, dense]);
  const swipeable = variant === "swipeable";
  const vertical = position === "top" || position === "bottom";
  const width = collapsed ? SIZES[dense ? "dense" : "normal"].rail : widthProp;
  const surface = elevationStyle(theme, elevationProp ?? (swipeable ? 1 : 0));
  // A header row or actions make it a sheet of arbitrary content, not a
  // navigation landmark.
  const sheet = showCloseButton || !!onBack || actions != null;
  const headerRow = sheet && !collapsed;

  const body = (
    <View
      style={vertical ? styles.bodyFit : styles.body}
      role={sheet ? undefined : "navigation"}
    >
      {headerRow && (
        <View style={styles.sheetHeader}>
          {onBack && (
            <IconButton
              icon="arrow-left"
              accessibilityLabel={backText}
              onClick={onBack}
            />
          )}
          <Typography
            variant="titleLarge"
            accessibilityRole="header"
            numberOfLines={1}
            style={[styles.sheetTitle, !onBack && styles.sheetTitleStart]}
          >
            {title ?? ""}
          </Typography>
          {showCloseButton && (
            <IconButton
              icon="close"
              accessibilityLabel={closeText ?? "Close"}
              onClick={onClose}
              testID={testID ? `${testID}-close` : undefined}
            />
          )}
        </View>
      )}
      {header != null && <View style={styles.header}>{header}</View>}
      <ScrollView
        style={vertical ? styles.scrollFit : undefined}
        // Icons only, a 10px scrollbar took its width from a 72px rail and the
        // icons sat 5px left of centre, under a centred logo.
        showsVerticalScrollIndicator={!collapsed}
        contentContainerStyle={[
          sheet ? styles.scrollSheet : styles.scroll,
          collapsed && styles.scrollCollapsed,
        ]}
      >
        {!!title && !collapsed && !headerRow && (
          <Typography
            variant="titleSmall"
            accessibilityRole="header"
            style={styles.headline}
          >
            {title}
          </Typography>
        )}
        {children}
      </ScrollView>
      {footer != null && <View style={styles.footer}>{footer}</View>}
      {actions != null && (
        <>
          <Divider />
          <View style={styles.actions}>{actions}</View>
        </>
      )}
    </View>
  );

  const withContext = (node: React.ReactNode) => (
    <CollapsedContext.Provider value={collapsed}>
      <DenseContext.Provider value={dense}>
        <SelectedStyleContext.Provider value={selectedStyle}>
          {node}
        </SelectedStyleContext.Provider>
      </DenseContext.Provider>
    </CollapsedContext.Provider>
  );

  if (swipeable) {
    return withContext(
      <SideOverlay
        visible={visible}
        onClose={onClose}
        position={position}
        width={width}
        height={height}
        scrimLabel={closeText ?? "Close drawer"}
        panelStyle={[surface, style]}
        testID={testID}
      >
        {body}
      </SideOverlay>,
    );
  }

  return withContext(
    <View
      style={[
        styles.static,
        surface,
        styles[`edge_${position}` as const],
        vertical ? { maxHeight: height } : { width },
        style,
      ]}
      testID={testID}
    >
      {body}
    </View>,
  );
};

export default Drawer;

const makeStyles = (theme: Theme, dense: boolean) => {
  const size = SIZES[dense ? "dense" : "normal"];
  // Section titles and the gaps between sections: half as tall when dense.
  const titleGap = dense ? theme.spacing.s : theme.spacing.m;
  const sectionGap = dense ? theme.spacing.xs : theme.spacing.s;
  return StyleSheet.create({
    static: { alignSelf: "stretch", maxWidth: "100%" },
    // A hairline on the edge that faces the content.
    edge_left: {
      borderRightWidth: 1,
      borderRightColor: theme.colors.outlineVariant,
    },
    edge_right: {
      borderLeftWidth: 1,
      borderLeftColor: theme.colors.outlineVariant,
    },
    edge_top: {
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outlineVariant,
    },
    edge_bottom: {
      borderTopWidth: 1,
      borderTopColor: theme.colors.outlineVariant,
    },
    body: { flex: 1 },
    // Top and bottom: as tall as the content, up to the panel's largest height.
    bodyFit: { flexShrink: 1 },
    scrollFit: { flexGrow: 0, flexShrink: 1 },
    sheetHeader: {
      flexDirection: "row",
      alignItems: "center",
      minHeight: 72,
      paddingHorizontal: theme.spacing.s,
      paddingTop: theme.spacing.s,
    },
    sheetTitle: { flex: 1 },
    // The title starts where the content does (the header's 8 + 16 = the
    // body's 24): it sat 8px to the left of everything under it.
    sheetTitleStart: { paddingStart: theme.spacing.m },
    scrollSheet: {
      paddingHorizontal: theme.spacing.l,
      paddingBottom: theme.spacing.l,
    },
    actions: {
      flexDirection: "row",
      justifyContent: "flex-end",
      gap: theme.spacing.s,
      // A Button carries a 4px margin of its own: less of it here, so the
      // buttons' edges line up with the content's 24 instead of 28.
      paddingHorizontal: theme.spacing.l - theme.spacing.xs,
      paddingVertical: theme.spacing.m,
    },
    header: { paddingHorizontal: size.inset, paddingTop: size.inset },
    scrollCollapsed: { paddingHorizontal: theme.spacing.s },
    scroll: {
      paddingHorizontal: size.inset,
      paddingVertical: size.inset,
    },
    headline: {
      color: theme.colors.onSurfaceVariant,
      paddingHorizontal: theme.spacing.m,
      paddingVertical: titleGap,
    },
    section: { paddingBottom: sectionGap },
    sectionTitle: {
      color: theme.colors.onSurfaceVariant,
      paddingHorizontal: theme.spacing.m,
      paddingVertical: titleGap,
    },
    sectionTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      paddingHorizontal: theme.spacing.m,
      paddingVertical: titleGap,
    },
    sectionTitleText: { color: theme.colors.onSurfaceVariant },
    divider: {
      marginHorizontal: theme.spacing.m,
      marginBottom: sectionGap,
    },
    item: {
      flexDirection: "row",
      alignItems: "center",
      gap: dense ? theme.spacing.s : theme.spacing.s + theme.spacing.xs,
      minHeight: size.item,
      marginVertical: size.gap,
      paddingStart: theme.spacing.m,
      paddingEnd: dense ? theme.spacing.m : theme.spacing.l,
      borderRadius: size.item / 2,
      ...Platform.select({ web: { cursor: "pointer" } }),
    },
    itemLabel: { flex: 1 },
    itemCollapsed: {
      justifyContent: "center",
      paddingStart: 0,
      paddingEnd: 0,
      gap: 0,
    },
    // Drawn inside the pill: a section's Collapse clips anything outside it,
    // which cut the ring off at the sides.
    focused: Platform.select({
      web: {
        boxShadow: `inset 0 0 0 1px ${theme.colors.primary}, inset 0 0 0 4px ${theme.colors.primary}33`,
      },
      default: {},
    }),
    disabled: { opacity: 0.38 },
    footer: {
      paddingHorizontal: size.inset,
      paddingVertical: theme.spacing.s,
    },
  });
};
