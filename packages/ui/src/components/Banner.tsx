import React, { useEffect, useMemo, useRef } from "react";
import {
  AccessibilityInfo,
  View,
  Text,
  Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import { rgba } from "polished";
import Icons from "./Glyph";
import { useTheme, Theme, getStateColor } from "../providers/ThemeProvider";
import Button from "./Button";
import { MaterialCommunityIconsGlyphs, PressableState } from "./types";

export interface BannerAction {
  label: string;
  onPress: () => void;
}

/** One line of a banner's list: a problem to fix, a place to go. */
export interface BannerItem {
  text: string;
  /** Makes the line a link. */
  onPress?: () => void;
}

type BannerType = "default" | "info" | "success" | "warning" | "error";

export interface BannerProps {
  visible: boolean;
  message: string;
  /** A heading over the message, in the label type: what the banner says, before how. */
  title?: string;
  icon?: MaterialCommunityIconsGlyphs;
  /** Up to two actions, rendered right-aligned below the message. */
  actions?: BannerAction[];
  type?: BannerType;
  /** A list of lines under the message; those with `onPress` are links. */
  items?: BannerItem[];
  /** Compact: 8 dp padding, the message in `bodySmall` and a 20 dp icon. */
  dense?: boolean;
  /**
   * What the banner sits on. `"primary"` draws it for a primary-coloured
   * parent: a rounded tint of `onPrimary` with `onPrimary` text, whatever
   * its `type` (which then only picks the icon and its colour). Defaults to
   * `"default"`.
   */
  surface?: "default" | "primary";
  /**
   * The colour of the icon on a primary surface. `"soft"` draws it in the type's container colour, a light tint that
   * reads on the primary (the pin of a warning on a card on the brand colour), where the accent of an
   * `error` or a `warning` is too dark to. Only a banner with `surface="primary"` and a type of its own takes it.
   * Defaults to `"accent"`.
   */
  iconTone?: "accent" | "soft";
  /**
   * `"solid"` fills the banner with the type's own colour and sets its text and icon in the colour
   * that reads on it, with rounded corners and no line under it: a closed state that takes the page
   * over (converted, disqualified). Defaults to `"soft"`, the tinted container. The `default` type has
   * no colour of its own and stays tinted.
   */
  tone?: "soft" | "solid";
  /**
   * `"strip"` draws a one-line tinted strip for a narrow card: rounded, with no
   * line under it, and the `actions` on the message's own row at its end, in
   * the type's text colour (readable on its tint). `"band"` is a tinted band across a pane: square
   * corners and no line under it, the icon and the actions at the top of the row (a `title` and
   * a message that runs to several lines keep the action level with the title). Defaults to `"banner"`.
   */
  layout?: "banner" | "strip" | "band";
  /**
   * The tint drawn at this opacity (0 to 1) over what is behind, a paler band; the text and the
   * icon keep their colours. The counterpart of `Chip toneOpacity`; a solid banner and one on
   * a primary parent ignore it.
   */
  toneOpacity?: number;
  /**
   * `"compact"` tightens a `"band"` into a strip over a pane: a 16 dp icon, the title in `labelMedium` and the
   * links in the type's own colour (its icon colour, not the text on its tint), 10/20 padding and a hairline
   * under it in that colour at 28%. Only a band takes it. Defaults to `"default"`.
   */
  look?: "default" | "compact";
  /**
   * A part of `message` drawn in bold: its first occurrence, a figure in a sentence («Already in this list at
   * **412,00 €**»). Left out, or not found in the message, the message is plain text.
   */
  emphasis?: string;
  /** Show a close (X) button; requires onDismiss. */
  dismissable?: boolean;
  onDismiss?: () => void;
}

const DEFAULT_ICONS: Record<BannerType, MaterialCommunityIconsGlyphs | null> = {
  default: null,
  info: "information-outline",
  success: "check-circle-outline",
  warning: "alert-outline",
  error: "alert-circle-outline",
};

/** The message with the first occurrence of `emphasis` in bold. */
const withEmphasis = (message: string, emphasis?: string) => {
  const at = emphasis ? message.indexOf(emphasis) : -1;
  if (!emphasis || at < 0) return message;
  return (
    <>
      {message.slice(0, at)}
      <Text style={{ fontWeight: "700" }}>{emphasis}</Text>
      {message.slice(at + emphasis.length)}
    </>
  );
};

const Banner = ({
  visible,
  message,
  title,
  icon,
  actions,
  items,
  dense = false,
  surface = "default",
  iconTone = "accent",
  layout = "banner",
  tone = "soft",
  toneOpacity,
  look = "default",
  emphasis,
  type = "default",
  dismissable,
  onDismiss,
}: BannerProps) => {
  const { theme } = useTheme();
  const solid = tone === "solid" && type !== "default";
  // A solid banner reads as a strip: its actions sit on the message's row, in its text colour.
  const band = layout === "band" && !solid;
  const compactBand = band && look === "compact";
  const strip = layout === "strip" || solid || band;
  const { styles, iconColor } = useMemo(
    () =>
      makeStyles(
        theme,
        type,
        dense,
        surface === "primary",
        strip,
        solid,
        band,
        toneOpacity,
        compactBand,
        iconTone === "soft",
      ),
    [
      theme,
      type,
      dense,
      surface,
      strip,
      solid,
      band,
      toneOpacity,
      compactBand,
      iconTone,
    ],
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
      role={isWeb ? "status" : undefined}
      accessibilityRole={isWeb ? undefined : "alert"}
      accessibilityLiveRegion="polite"
    >
      <View style={styles.messageRow}>
        {!!iconName && (
          <Icons
            name={iconName}
            size={iconSize(dense, compactBand)}
            color={iconColor}
            style={styles.leadingIcon}
          />
        )}
        {title ? (
          <View style={styles.messageColumn}>
            <Text
              style={[
                theme.typography[compactBand ? "labelMedium" : "labelLarge"],
                styles.titleText,
              ]}
            >
              {title}
            </Text>
            <Text
              style={[
                theme.typography[dense ? "bodySmall" : "bodyMedium"],
                styles.messageText,
              ]}
            >
              {withEmphasis(message, emphasis)}
            </Text>
          </View>
        ) : (
          <Text
            style={[
              theme.typography[dense ? "bodySmall" : "bodyMedium"],
              styles.messageText,
            ]}
          >
            {withEmphasis(message, emphasis)}
          </Text>
        )}
        {strip &&
          actions?.slice(0, 2).map((action) => (
            <Pressable
              key={action.label}
              accessibilityRole="button"
              accessibilityLabel={action.label}
              onPress={action.onPress}
              style={styles.stripAction}
            >
              <Text
                style={[
                  theme.typography[dense ? "bodySmall" : "bodyMedium"],
                  styles.stripActionText,
                ]}
              >
                {action.label}
              </Text>
            </Pressable>
          ))}
        {dismissable && onDismiss && (
          <Pressable
            onPress={onDismiss}
            accessibilityRole="button"
            accessibilityLabel="Dismiss banner"
            style={({ pressed, hovered }: PressableState) => [
              styles.closeButton,
              { opacity: pressed ? 0.7 : hovered ? 0.5 : 1 },
            ]}
          >
            <Icons name="close" size={20} color={iconColor} />
          </Pressable>
        )}
      </View>

      {items && items.length > 0 && (
        <View style={[styles.items, !!iconName && styles.itemsIndent]}>
          {items.map((item, index) => (
            <Pressable
              key={index}
              disabled={!item.onPress}
              onPress={item.onPress}
              accessibilityRole={item.onPress ? "link" : undefined}
              style={styles.item}
            >
              <Text
                style={[
                  theme.typography[dense ? "bodySmall" : "bodyMedium"],
                  item.onPress ? styles.itemLink : styles.messageText,
                ]}
              >
                {item.text}
              </Text>
            </Pressable>
          ))}
        </View>
      )}

      {!strip && actions && actions.length > 0 && (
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

/** The leading icon's size, 24 dp (20 when dense). */
const iconSize = (dense: boolean, compact = false) =>
  compact ? 16 : dense ? 20 : 24;

/** The gap after the icon, which the list of items lines up behind. */
const iconGap = (theme: Theme, dense: boolean, compact = false) =>
  compact
    ? theme.spacing.s
    : dense
      ? theme.spacing.s + theme.spacing.xs
      : theme.spacing.m;

const makeStyles = (
  theme: Theme,
  type: BannerType,
  dense: boolean,
  onPrimary: boolean,
  strip: boolean,
  solid: boolean,
  band = false,
  toneOpacity?: number,
  compactBand = false,
  softIcon = false,
) => {
  let backgroundColor = theme.colors.surfaceContainerLow;
  let textColor = theme.colors.onSurface;
  let iconColor = theme.colors.primary;

  if (type === "error") {
    backgroundColor = theme.colors.errorContainer;
    textColor = theme.colors.onErrorContainer;
    iconColor = theme.colors.error;
  } else if (type === "warning") {
    backgroundColor = theme.colors.warningContainer;
    textColor = theme.colors.onWarningContainer;
    iconColor = theme.colors.warning;
  } else if (type === "info") {
    backgroundColor = theme.colors.infoContainer;
    textColor = theme.colors.onInfoContainer;
    iconColor = theme.colors.info;
  } else if (type === "success") {
    backgroundColor = theme.colors.successContainer;
    textColor = theme.colors.onSuccessContainer;
    iconColor = theme.colors.success;
  }

  const containerColor = backgroundColor;

  // A solid banner is the type's own colour with the text that reads on it.
  const filled = solid && !onPrimary;
  if (filled) {
    const own: Record<Exclude<BannerType, "default">, [string, string]> = {
      error: [theme.colors.error, theme.colors.onError],
      warning: [theme.colors.warning, theme.colors.onWarning],
      info: [theme.colors.info, theme.colors.onInfo],
      success: [theme.colors.success, theme.colors.onSuccess],
    };
    [backgroundColor, textColor] = own[type as Exclude<BannerType, "default">];
    iconColor = textColor;
  }

  if (toneOpacity !== undefined && !filled && !onPrimary)
    backgroundColor = rgba(backgroundColor, toneOpacity);

  if (onPrimary) {
    // The library's pressed state layer: onPrimary over the primary parent.
    backgroundColor = getStateColor(
      theme.colors.primary,
      theme.colors.onPrimary,
      "press",
    );
    textColor = theme.colors.onPrimary;
    // The default type has no accent of its own: the icon reads as the text.
    if (type === "default") iconColor = theme.colors.onPrimary;
    // The type's container colour, a tint that reads on the primary.
    else if (softIcon) iconColor = containerColor;
  }

  const styles = StyleSheet.create({
    container: {
      width: "100%",
      backgroundColor,
      ...(compactBand
        ? {
            paddingHorizontal: theme.spacing.m + theme.spacing.xs,
            paddingVertical: theme.spacing.s + theme.spacing.xs / 2,
            borderBottomWidth: 1,
            borderBottomColor: rgba(iconColor, 0.28),
          }
        : band
          ? {
              paddingHorizontal: theme.spacing.m,
              paddingVertical: theme.spacing.s + theme.spacing.xs,
            }
          : onPrimary || strip || filled
            ? {
                borderRadius: filled ? theme.shape.medium : theme.shape.small,
                paddingHorizontal: filled
                  ? theme.spacing.m
                  : theme.spacing.s + theme.spacing.xs,
                paddingVertical: filled
                  ? theme.spacing.s + theme.spacing.xs
                  : theme.spacing.s,
              }
            : {
                paddingHorizontal: dense
                  ? theme.spacing.s + theme.spacing.xs
                  : 16,
                paddingTop: dense ? theme.spacing.s : 16,
                paddingBottom: 8,
                borderBottomWidth: 1,
                borderBottomColor: theme.colors.outlineVariant,
              }),
    },
    messageRow: {
      flexDirection: "row",
      alignItems: strip && !band ? "center" : "flex-start",
    },
    messageColumn: { flex: 1, gap: theme.spacing.xs / 2 },
    titleText: { color: compactBand ? iconColor : textColor },
    stripAction: { marginLeft: theme.spacing.s },
    stripActionText: {
      color: textColor,
      textDecorationLine: "underline",
    },
    leadingIcon: {
      marginRight: iconGap(theme, dense, compactBand),
    },
    messageText: {
      color: textColor,
      flex: 1,
    },
    items: {
      marginTop: compactBand ? 0 : theme.spacing.xs,
    },
    // Under the message, not under the icon.
    itemsIndent: {
      marginStart:
        iconSize(dense, compactBand) + iconGap(theme, dense, compactBand),
    },
    item: {
      paddingVertical: compactBand ? theme.spacing.xs / 4 : theme.spacing.xs,
    },
    itemLink: {
      color: onPrimary
        ? theme.colors.onPrimary
        : compactBand
          ? iconColor
          : theme.colors.primary,
      textDecorationLine: "underline",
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
