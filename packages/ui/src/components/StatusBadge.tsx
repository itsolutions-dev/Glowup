import React, { useMemo } from "react";
import { View, Text, StyleSheet } from "react-native";
import Icons from "./Glyph";
import { useTheme } from "../providers/ThemeProvider";
import { toneFrom as resolveTone } from "../providers/toneFrom";
import { useDefaultProps } from "../providers/ComponentDefaults";

export interface StatusBadgeProps {
  label: string;
  /**
   * The glyph to draw instead of the `type`'s own, or `false` for no icon at
   * all: a label-only pill. Defaults to `true` (the `type`'s icon).
   */
  icon?: string | boolean;
  /** Tabular figures, so the digits of a count line up in a column of badges. Defaults to `false`. */
  tabular?: boolean;
  /** `false` draws the label as given: a sentence in lower case, an amount. Defaults to `true` (each word capitalised). */
  capitalize?: boolean;
  /**
   * `true` fills the pill with the state's solid colour (`error`, `success`…) and
   * the text in its `on…` role, for a flag that must stand out from its row, not
   * tint it. Ignored with `toneFrom`. Defaults to `false`: the container roles.
   */
  solid?: boolean;
  /**
   * A second, quieter piece of text after the label, in the same colour: «da 27 giorni» after «Scaduto € 10.920».
   * It is read with the label. Left out, the pill is the label alone.
   */
  note?: string;
  /**
   * `"pill"` is the badge of a list row: a rounder, roomier pill (11/3 padding) whose label is in the state's own
   * colour (`error`, `warning`…) at a medium weight, over the same tinted container; with `solid` or `toneFrom`
   * the colours stay theirs. Defaults to `"default"`.
   */
  look?: "default" | "pill";
  /** `"large"` is a 28 px badge with a 14 px label. Defaults to `"medium"`: the 12 px label. */
  size?: "medium" | "large";
  /**
   * Takes the whole width of its place, icon and label centred: the badges of one column of a list
   * come out the same width.
   */
  fullWidth?: boolean;
  /** The state, which picks the colours and the icon: `info` for something to look at, `neutral` for neither good nor bad. Defaults to `"success"`. */
  type?: "success" | "error" | "warning" | "info" | "neutral";
  /**
   * Tints the badge from a `#RRGGBB` colour or from any text instead of from
   * `type`, which still picks the default icon.
   */
  toneFrom?: string;
}

const ICONS = {
  success: "check-circle",
  error: "alert-circle",
  warning: "alert",
  info: "information",
  neutral: "minus-circle",
} as const;

const StatusBadge = (rawProps: StatusBadgeProps) => {
  const {
    label,
    note,
    icon,
    tabular = false,
    capitalize = true,
    solid = false,
    look = "default",
    type = "success",
    toneFrom,
    size = "medium",
    fullWidth = false,
  } = useDefaultProps("StatusBadge", rawProps);
  const large = size === "large";
  const { theme } = useTheme();
  // Container roles from the theme, so a badge follows the scheme and the
  // palette instead of a hand-picked hex pair per mode.
  const {
    bg,
    on,
    label: labelColor,
  } = useMemo(() => {
    if (toneFrom) {
      const tint = resolveTone(toneFrom, theme.isDark ? "dark" : "light");
      return {
        bg: tint.background,
        on: tint.foreground,
        label: tint.foreground,
      };
    }
    const roles = {
      success: ["successContainer", "onSuccessContainer"],
      error: ["errorContainer", "onErrorContainer"],
      warning: ["warningContainer", "onWarningContainer"],
      info: ["infoContainer", "onInfoContainer"],
      neutral: ["neutralContainer", "onNeutralContainer"],
    } as const;
    if (solid) {
      const filled = {
        success: ["success", "onSuccess"],
        error: ["error", "onError"],
        warning: ["warning", "onWarning"],
        info: ["info", "onInfo"],
        neutral: ["neutral", "onNeutral"],
      } as const;
      const [fill, onFill] = filled[type] ?? filled.success;
      return {
        bg: theme.colors[fill],
        on: theme.colors[onFill],
        label: theme.colors[onFill],
      };
    }
    const [container, onContainer] = roles[type] ?? roles.success;
    // A pill's label is in the state's own colour, not the one that reads on the container.
    const accent = theme.colors[type] ?? theme.colors.success;
    return {
      bg: theme.colors[container],
      on: theme.colors[onContainer],
      label: look === "pill" ? accent : theme.colors[onContainer],
    };
  }, [type, theme, toneFrom, solid, look]);

  return (
    // The slot takes the parent's alignment (no `alignSelf`): a badge next to
    // a taller button in a centred row sat at the top (9–10/11). Its own row
    // keeps the pill from stretching: left in a column, centred in a tall row.
    <View style={[styles.slot, fullWidth && styles.fullWidth]}>
      <View
        style={[
          styles.statusContainer,
          look === "pill" && styles.pill,
          large && styles.large,
          fullWidth && styles.fill,
          { backgroundColor: bg },
        ]}
        accessibilityRole="text"
        accessibilityLabel={note ? `${label} ${note}` : label}
      >
        {icon !== false && (
          <Icons
            name={
              (typeof icon === "string" && icon ? icon : ICONS[type]) as any
            }
            size={large ? 16 : 14}
            color={on}
          />
        )}
        {/* The badge is named by its label already: inside a pressable row the
          text would be read a second time ("Due, Due"). */}
        <Text
          numberOfLines={fullWidth ? 1 : undefined}
          style={[
            styles.statusText,
            fullWidth && styles.shrink,
            // The palette's font; the weight stays this badge's own.
            {
              color: labelColor,
              fontFamily: theme.typography.labelMedium.fontFamily,
            },
            look === "pill" && styles.pillText,
            large && styles.largeText,
            tabular && styles.tabular,
            !capitalize && styles.asGiven,
          ]}
          importantForAccessibility="no-hide-descendants"
          accessibilityElementsHidden
          aria-hidden
        >
          {label}
        </Text>
        {!!note && (
          <Text
            style={[theme.typography.labelSmall, styles.note, { color: on }]}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
            aria-hidden
          >
            {note}
          </Text>
        )}
      </View>
    </View>
  );
};
export default StatusBadge;

const styles = StyleSheet.create({
  slot: {
    flexDirection: "row",
    alignItems: "center",
  },
  fullWidth: {
    width: "100%",
  },
  fill: {
    flex: 1,
    justifyContent: "center",
    minWidth: 0,
  },
  shrink: {
    flexShrink: 1,
  },
  statusContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  pill: {
    paddingHorizontal: 11,
    paddingVertical: 3,
    borderRadius: 50,
  },
  large: {
    paddingHorizontal: 12,
    borderRadius: 50,
  },
  largeText: {
    fontSize: 14,
    lineHeight: 20,
  },
  pillText: {
    fontWeight: "500",
  },
  statusText: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
  note: {
    fontWeight: "400",
    opacity: 0.85,
  },
  asGiven: {
    textTransform: "none",
  },
  tabular: {
    fontVariant: ["tabular-nums"],
  },
});
