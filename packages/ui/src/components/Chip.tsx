import { useMemo, useState } from "react";
import {
  Pressable,
  Text,
  StyleSheet,
  View,
  Platform,
  type StyleProp,
  type TextStyle,
} from "react-native";
import { rgba } from "polished";
import Icons from "./Glyph";

import { useTheme, Theme, getFocusRing } from "../providers/ThemeProvider";
import { useInteractionFeedback } from "../providers/InteractionFeedback";
import { toneFrom as resolveTone } from "../providers/toneFrom";
import { colorRoleTokens, type ColorRole } from "./internal/colorRole";
import { useStateLayer } from "./TouchableRipple";
import { MaterialCommunityIconsGlyphs, PressableState } from "./types";
import { a11yState } from "./internal/a11yState";
import { useDefaultProps } from "../providers/ComponentDefaults";

const DOT_ROLES: string[] = [
  "primary",
  "secondary",
  "tertiary",
  "error",
  "success",
  "warning",
  "info",
  "neutral",
];

/** A dot's colour: a role's accent, or the colour string it was given. */
const dotColor = (theme: Theme, dot: string): string =>
  DOT_ROLES.includes(dot) ? colorRoleTokens(theme, dot as ColorRole).main : dot;

const HEIGHTS = { xs: 16, small: 24, medium: 32, large: 40 } as const;

export interface ChipProps {
  label: string;
  onClick?: () => void;
  onClose?: () => void;
  icon?: MaterialCommunityIconsGlyphs;
  disabled?: boolean;
  selected?: boolean;
  variant?: "filled" | "tonal" | "outlined";
  /**
   * Colour role. `filled` takes the role's accent, `tonal` its container,
   * `outlined` draws the label and the outline in it. Left out, the chip keeps
   * the neutral secondary look. `toneFrom` wins over it.
   */
  color?: ColorRole;
  /**
   * `"small"` renders a compact 24px chip, `"large"` a 40px one. `"xs"` is a
   * 16px tag pill: the label alone, in the small label type, with no icon,
   * check, close button, dot or count.
   */
  size?: "xs" | "small" | "medium" | "large";
  /**
   * The smallest `size` the chip is drawn at: a smaller `size` is raised to it.
   * For an app that sets it in `componentDefaults`, so no chip is under it.
   */
  minSize?: "xs" | "small" | "medium" | "large";
  /**
   * Takes the whole width of its place, the label centred: the chips of one column of a list come
   * out the same width.
   */
  fullWidth?: boolean;
  /**
   * A second, quieter text after the label, in the small label type and the body's regular weight, in the label's colour
   * at 70% (the tag of a recipient: `supervisore`). Not drawn by `xs`.
   */
  note?: string;
  /**
   * A count in a small pill after the label (a tally on a filter chip). Neutral
   * on the chip; filled `primary` when the chip is `selected`. `0` is shown.
   */
  count?: number;
  /**
   * How `count` is drawn: a `"pill"` (the default) or `"plain"`, the number alone in the small label type, faint until
   * the chip is `selected`, then in the accent colour. For a filter chip whose tally reads as a caption.
   */
  countLook?: "pill" | "plain";
  /**
   * Paints the `"pill"` count in a colour of its own: a colour role draws it as that role's container
   * with its `on` text (an urgent tally on a chip at rest), `"inverse"` as a veil of the chip's own text
   * colour over its fill (the count of a solid chip, which the selected `primary` pill would lose). Left
   * out, the count is neutral, and `primary` once the chip is `selected`.
   */
  countTone?: ColorRole | "inverse";
  /**
   * A dot before the label, in the role's accent: a status or a category. A colour string
   * (`#RRGGBB`) is drawn as it is, for a category that carries a colour of its own.
   */
  dot?: ColorRole | (string & {});
  /**
   * Draws the check of a `selected` chip. `false` leaves it out: the selected look is then the tone
   * and the count alone, for a filter chip that reads as on without a tick. Defaults to `true`.
   */
  showCheck?: boolean;
  /**
   * A soft tint: the role's container behind, its `on` container colour for the
   * label. Works in any variant (an `outlined` chip keeps its outline), and
   * wins over `color`; `toneFrom` wins over it.
   */
  tone?: ColorRole;
  /**
   * How much of the `tone` container shows, from 0 to 1: the container colour is
   * drawn at this opacity over what is behind, a paler tint than the container
   * itself. The label keeps the role's `on` container colour. Without `tone` it
   * does nothing.
   */
  toneOpacity?: number;
  /**
   * How much of a `filled` chip's `color` shows, from 0 to 1: the accent is drawn at this opacity over what is behind,
   * a lighter solid; the label keeps its `on` colour. Without `color` (or on another variant) it does nothing.
   */
  fillOpacity?: number;
  /**
   * How much of an `outlined` chip's outline shows, from 0 to 1: the outline is drawn at this opacity over what is behind, a paler line;
   * the label keeps its colour. On another variant it does nothing.
   */
  outlineOpacity?: number;
  /**
   * Corner shape: `"rounded"` (the default), `"squared"` for square corners,
   * `"circular"` for a pill.
   */
  border?: "rounded" | "squared" | "circular";
  /**
   * Tints a `"filled"` or `"tonal"` chip from a `#RRGGBB` colour or from any
   * text (the same text always gives the same colour), readable in light and dark.
   */
  toneFrom?: string;
  /**
   * Overrides the role of a pressable chip (`"button"`). A chip that toggles
   * inside a group is a `"radio"` or a `"checkbox"`, and then reports
   * `selected` as checked.
   */
  accessibilityRole?: "button" | "radio" | "checkbox";
  style?: object;
  /** Overrides the label's text style (a regular weight in place of the small label's medium). */
  labelStyle?: StyleProp<TextStyle>;
  /**
   * Report presses: a `"checkbox"` chip toggles, a `"radio"` one selects to `ThemeProvider`'s `onInteractionFeedback` (haptics).
   * Defaults to true.
   */
  feedback?: boolean;
  /**
   * Finds the chip in tests: on its pressable body, which carries its label and
   * role. The close button, when there is one, is `` `${testID}-close` ``.
   */
  testID?: string;
}

const Chip = (rawProps: ChipProps) => {
  const {
    label,
    onClick,
    onClose,
    icon,
    selected = false,
    disabled = false,
    variant = "filled",
    color,
    size: asked = "medium",
    minSize = "xs",
    fullWidth = false,
    note,
    count,
    countLook = "pill",
    countTone,
    dot,
    tone,
    toneOpacity,
    fillOpacity,
    outlineOpacity,
    showCheck = true,
    border: borderShape = "rounded",
    toneFrom,
    accessibilityRole,
    style = {},
    labelStyle,
    feedback = true,
    testID,
  } = useDefaultProps("Chip", rawProps);
  // `HEIGHTS` is declared smallest first.
  const size = HEIGHTS[asked] < HEIGHTS[minSize] ? minSize : asked;
  const { theme } = useTheme();
  const emitFeedback = useInteractionFeedback(feedback);
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const { bg, on, border, rippleColor } = useMemo(() => {
    let backgroundColor, onColor, borderColor, androidRippleColor;
    const role = color ? colorRoleTokens(theme, color) : undefined;
    switch (variant) {
      case "filled":
        backgroundColor = role
          ? fillOpacity === undefined
            ? role.main
            : rgba(role.main, fillOpacity)
          : selected
            ? theme.colors.tertiaryContainer
            : theme.colors.secondaryContainer;
        onColor = role
          ? role.onMain
          : selected
            ? theme.colors.onTertiaryContainer
            : theme.colors.onSecondaryContainer;
        androidRippleColor = role ? role.onMain : theme.colors.onPrimary; // A common ripple for filled
        break;
      case "tonal":
        backgroundColor = role
          ? role.container
          : theme.colors.secondaryContainer;
        onColor = role ? role.onContainer : theme.colors.onSecondaryContainer;
        androidRippleColor = onColor;
        break;
      case "outlined":
        backgroundColor = "transparent";
        onColor = role ? role.main : theme.colors.secondary;
        borderColor = role ? role.main : theme.colors.outlineVariant;
        if (outlineOpacity !== undefined) {
          borderColor = rgba(borderColor, outlineOpacity);
        }
        androidRippleColor = role ? role.main : theme.colors.primary;
        break;
      default: // Fallback for any unexpected variant, though TypeScript should prevent this
        backgroundColor = theme.colors.surface;
        onColor = theme.colors.onSurface;
        androidRippleColor = theme.colors.primary;
    }
    if (tone) {
      const soft = colorRoleTokens(theme, tone);
      backgroundColor =
        toneOpacity === undefined
          ? soft.container
          : rgba(soft.container, toneOpacity);
      onColor = soft.onContainer;
      androidRippleColor = soft.onContainer;
    }
    if (toneFrom && (variant === "filled" || variant === "tonal")) {
      const tint = resolveTone(toneFrom, theme.isDark ? "dark" : "light");
      backgroundColor = tint.background;
      onColor = tint.foreground;
      androidRippleColor = tint.foreground;
    }
    return {
      bg: backgroundColor,
      on: onColor,
      border: borderColor,
      rippleColor: androidRippleColor,
    };
  }, [
    variant,
    color,
    tone,
    toneOpacity,
    fillOpacity,
    outlineOpacity,
    selected,
    theme,
    toneFrom,
  ]);

  // The count pill's fill and text.
  const countColors = (() => {
    if (countTone === "inverse") return { bg: rgba(on, 0.28), text: on };
    if (countTone) {
      const soft = colorRoleTokens(theme, countTone);
      return { bg: soft.container, text: soft.onContainer };
    }
    return selected
      ? { bg: theme.colors.primary, text: theme.colors.onPrimary }
      : {
          bg: theme.colors.surfaceContainerHighest,
          text: theme.colors.onSurfaceVariant,
        };
  })();

  const [bodyHovered, setBodyHovered] = useState(false);
  const [bodyPressed, setBodyPressed] = useState(false);

  const stateLayer = useStateLayer(
    bg === "transparent" ? theme.colors.surface : bg,
    on,
  );
  const currentBg =
    bodyPressed || bodyHovered
      ? stateLayer({ pressed: bodyPressed, hovered: bodyHovered })
      : bg;

  // The border is the same idle and hovered; only the ring is added.
  const glow = {
    borderWidth: variant === "outlined" ? 1 : 0,
    borderColor: border || theme.colors.outlineVariant,
    ...((bodyHovered || bodyPressed) && !disabled
      ? getFocusRing(theme)
      : undefined),
  };

  // Icon tokens, not corner radii: a palette's `shape` must not resize them.
  const xs = size === "xs";
  const iconSize =
    size === "small"
      ? theme.iconSize.small - theme.spacing.xs
      : size === "large"
        ? theme.iconSize.medium
        : theme.iconSize.small;
  const height = HEIGHTS[size];
  const borderRadius =
    borderShape === "circular"
      ? height / 2
      : borderShape === "squared"
        ? 0
        : theme.components.chip.radius;

  return (
    // Plain container: keeps the close icon a SIBLING of the body press target
    // instead of a descendant, so react-native-web never nests <button> in <button>.
    <View
      style={[
        styles.container,
        (size === "small" || xs) && styles.containerSmall,
        size === "large" && styles.containerLarge,
        fullWidth && styles.fullWidth,
        style,
        {
          height,
          borderRadius,
          backgroundColor: currentBg,
          ...glow,
          opacity: disabled ? 0.38 : 1,
        },
      ]}
    >
      <Pressable
        testID={testID}
        onPress={() => {
          if (disabled || !onClick) return;
          emitFeedback(
            accessibilityRole === "checkbox"
              ? "toggle"
              : accessibilityRole === "radio"
                ? "selection"
                : "press",
          );
          onClick();
        }}
        onHoverIn={() => setBodyHovered(true)}
        onHoverOut={() => setBodyHovered(false)}
        onPressIn={() => setBodyPressed(true)}
        onPressOut={() => setBodyPressed(false)}
        disabled={disabled}
        accessibilityRole={
          onClick ? (accessibilityRole ?? "button") : undefined
        }
        accessibilityLabel={label}
        {...a11yState(
          onClick ? (accessibilityRole ?? "button") : undefined,
          accessibilityRole === "radio" || accessibilityRole === "checkbox"
            ? { disabled, checked: selected }
            : { disabled, selected },
        )}
        style={styles.content}
        {...(Platform.OS === "android" && {
          android_ripple: { color: rippleColor },
        })}
      >
        {!!dot && !xs && (
          <View
            style={[styles.dot, { backgroundColor: dotColor(theme, dot) }]}
          />
        )}
        {!!icon && !xs && (
          <Icons
            name={icon}
            size={iconSize}
            color={on}
            style={[styles.icon, disabled && styles.disabledText]}
          />
        )}
        <Text
          numberOfLines={1}
          style={[
            styles.label,
            (size === "small" || xs) && styles.labelSmall,
            // A soft tint reads in its own container colour, not the accent; a
            // chip painted from a colour role, in the colour that sits on it.
            (!!tone || !!color) && { color: on },
            disabled && styles.disabledText,
            labelStyle,
          ]}
        >
          {label}
        </Text>
        {!!note && !xs && (
          <Text
            style={[
              theme.typography.labelSmall,
              styles.note,
              { color: on },
              disabled && styles.disabledText,
            ]}
          >
            {note}
          </Text>
        )}
        {count !== undefined && !xs && countLook === "plain" && (
          <Text
            style={[
              theme.typography.labelSmall,
              styles.countPlain,
              {
                color: selected ? theme.colors.primary : theme.colors.outline,
              },
            ]}
          >
            {count}
          </Text>
        )}
        {count !== undefined && !xs && countLook === "pill" && (
          <View style={[styles.count, { backgroundColor: countColors.bg }]}>
            <Text
              style={[theme.typography.labelSmall, { color: countColors.text }]}
            >
              {count}
            </Text>
          </View>
        )}
        {selected && showCheck && !xs && (
          <Icons
            name="check"
            size={iconSize}
            color={on}
            style={[styles.checkIcon, disabled && styles.disabledText]}
          />
        )}
      </Pressable>
      {onClose && !xs && (
        <Pressable
          testID={testID && `${testID}-close`}
          onPress={() => {
            if (disabled || !onClose) return;
            emitFeedback("press");
            onClose();
          }}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={`Close ${label}`}
          style={({ hovered, pressed }: PressableState) => [
            { opacity: disabled ? 0.38 : pressed ? 0.7 : hovered ? 0.5 : 1 },
          ]}
        >
          <Icons
            name="close"
            size={iconSize}
            color={on}
            style={[styles.closeIcon, disabled && styles.disabledText]}
          />
        </Pressable>
      )}
    </View>
  );
};

export default Chip;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      marginTop: theme.spacing.xs,
      marginBottom: theme.spacing.xs,
      marginLeft: theme.spacing.xs,
      marginRight: theme.spacing.xs,
      flexDirection: "row",
      paddingHorizontal: 12,
      justifyContent: "center",
      alignItems: "center",
      alignSelf: "flex-start",
      // In a cell narrower than the chip, the label ends in an ellipsis: the chip keeps its shape.
      maxWidth: "100%",
      ...Platform.select({
        web: { transition: "all 200ms ease-in-out" },
      }),
    },
    fullWidth: {
      width: "100%",
      marginLeft: 0,
      marginRight: 0,
    },
    containerSmall: {
      paddingHorizontal: theme.spacing.s,
    },
    containerLarge: {
      paddingHorizontal: theme.spacing.m,
    },
    content: {
      flexDirection: "row",
      alignItems: "center",
      flexShrink: 1,
      minWidth: 0,
    },
    label: {
      ...theme.typography.labelLarge,
      flexShrink: 1,
      color: theme.colors.primary,
    },
    labelSmall: {
      ...theme.typography.labelMedium,
    },
    icon: {
      marginRight: theme.spacing.s,
      color: theme.colors.primary,
    },
    checkIcon: {
      marginLeft: theme.spacing.xs,
      color: theme.colors.primary,
    },
    closeIcon: {
      marginLeft: theme.spacing.xs,
      color: theme.colors.primary,
    },
    dot: {
      width: theme.spacing.s,
      height: theme.spacing.s,
      borderRadius: theme.spacing.s / 2,
      marginRight: theme.spacing.s,
    },
    // The label's colour, fainter, in the body's regular face: the note is a caption, not a second label.
    note: {
      marginLeft: theme.spacing.s,
      opacity: 0.7,
      fontFamily: theme.typography.bodySmall.fontFamily,
      fontWeight: theme.typography.bodySmall.fontWeight,
    },
    // The label type in the body's regular face: the count is a caption, not a second label.
    countPlain: {
      marginLeft: theme.spacing.s,
      fontFamily: theme.typography.bodySmall.fontFamily,
      fontWeight: theme.typography.bodySmall.fontWeight,
    },
    count: {
      minWidth: theme.spacing.m,
      height: theme.spacing.m,
      paddingHorizontal: theme.spacing.xs,
      marginLeft: theme.spacing.s,
      borderRadius: theme.spacing.s,
      alignItems: "center",
      justifyContent: "center",
    },
    disabledText: {
      color: theme.colors.onSurfaceVariant, // "#79747E",
    },
  });
