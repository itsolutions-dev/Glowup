import React, { useMemo, useState } from "react";
import {
  Pressable,
  StyleProp,
  ViewStyle,
  StyleSheet,
  View,
  Platform,
} from "react-native";
import {
  useTheme,
  Theme,
  getGlowStyles,
  getFocusRing,
} from "../providers/ThemeProvider";
import { PressableState } from "./types";
import { useHoverReveal } from "./internal/hoverReveal";
import { rgba } from "polished";
import CardActions from "./CardParts/CardActions";
import CardContent from "./CardParts/CardContent";
import CardCover from "./CardParts/CardCover";
import CardTitle from "./CardParts/CardTitle";

export interface CardProps {
  children: React.ReactNode;
  variant?: "elevated" | "filled" | "outlined" | "glow";
  onClick?: () => void;
  accessibilityLabel?: string;
  /** Draws the card as the chosen one of a set (a primary border) and says so to screen readers. */
  selected?: boolean;
  /**
   * Covers the card while the pointer or the keyboard focus is on it: the
   * caption of a media tile. Web only (a phone cannot hover, so it never
   * shows: put what matters in `accessibilityLabel`). It takes no touches.
   */
  hoverOverlay?: React.ReactNode;
  /**
   * How the `hoverOverlay` is tinted: the `scrim` role at 60% (the default),
   * or the `primary` role at 70%, a blue veil that lets the tile show through.
   */
  overlayTone?: "scrim" | "primary";
  /**
   * Lifts the card to a `Paper` level (1 to 5): that level's surface role
   * and, on the web, its shadow from `theme.components.paper.shadow`, in
   * place of the variant's own. For a tile on a page of another colour.
   */
  elevation?: 1 | 2 | 3 | 4 | 5;
  style?: StyleProp<ViewStyle>;
  /** Finds the card in tests: on its pressable area (the whole card when it has no `Card.Actions`). */
  testID?: string;
}

const CardBase = ({
  children,
  variant = "filled",
  onClick,
  style,
  accessibilityLabel,
  selected,
  hoverOverlay,
  overlayTone = "scrim",
  elevation,
  testID,
}: CardProps) => {
  const { theme } = useTheme();
  const { active, hoverProps } = useHoverReveal(!!hoverOverlay);
  const styles = useMemo(() => makeStyles(theme), [theme]);
  // The border takes its width from the padding, so selecting moves nothing.
  // A Paper's level: its surface and its web shadow, over the variant's.
  const elevationStyle = useMemo((): ViewStyle | undefined => {
    if (!elevation) return undefined;
    const shadow = theme.components.paper.shadow[elevation];
    return {
      backgroundColor:
        theme.colors[theme.components.paper.surface[elevation]] ??
        theme.colors.surface,
      ...(Platform.OS === "web" && shadow && shadow !== "none"
        ? ({ boxShadow: shadow } as ViewStyle)
        : {}),
    };
  }, [elevation, theme]);
  const selectedStyle = useMemo(() => {
    if (!selected) return undefined;
    const border =
      StyleSheet.flatten<ViewStyle>(styles[variant]).borderWidth ?? 0;
    return {
      borderWidth: 2,
      borderColor: theme.colors.primary,
      padding: theme.spacing.m + border - 2,
    };
  }, [selected, styles, variant, theme]);

  // A pressable card with Card.Actions is an action area plus an actions row,
  // as in M3: the actions are not nested in the card's button (invalid on the
  // web, and merged into one element on iOS, out of VoiceOver's reach).
  const parts = React.Children.toArray(children);
  const actions = onClick
    ? parts.filter((c) => React.isValidElement(c) && c.type === CardActions)
    : [];
  const [state, setState] = useState({ hovered: false, pressed: false });

  const overlay = hoverOverlay && active && (
    <View
      testID={testID && `${testID}-overlay`}
      style={[
        styles.overlay,
        overlayTone === "primary" && styles.overlayPrimary,
      ]}
    >
      {hoverOverlay}
    </View>
  );

  const frame = ({ hovered, pressed }: PressableState) => [
    styles.base,
    styles[variant],
    elevationStyle,
    (hovered || pressed) &&
      !(elevationStyle as any)?.boxShadow &&
      !(styles[variant] as any).boxShadow &&
      getFocusRing(theme),

    hovered && styles.hovered,
    pressed && styles.pressed,
    onClick && Platform.OS === "web" && { cursor: "pointer" },
    selectedStyle,
    style,
  ];
  const buttonProps = {
    testID,
    onPress: onClick,
    disabled: !onClick,
    accessibilityRole: onClick ? ("button" as const) : undefined,
    accessibilityLabel,
    // A button that stays chosen: aria-pressed on the web (aria-selected is
    // not valid there), the selected state on iOS and Android.
    ...((selected === undefined
      ? null
      : Platform.OS === "web"
        ? { "aria-pressed": selected }
        : { "aria-selected": selected }) as object),
  };

  // A card nothing opens is a plain frame: a disabled Pressable put
  // aria-disabled on it, which the buttons inside inherited.
  if (!onClick)
    return (
      <View
        testID={testID}
        accessibilityLabel={accessibilityLabel}
        style={frame({ hovered: false, pressed: false })}
        {...hoverProps}
      >
        <View style={styles.content}>{children}</View>
        {overlay}
      </View>
    );

  if (actions.length === 0) {
    return (
      <Pressable {...buttonProps} {...hoverProps} style={frame}>
        <View style={styles.content}>{children}</View>
        {overlay}
      </Pressable>
    );
  }

  // The frame shows the area's hover and press, as the whole card did.
  const track = (patch: Partial<typeof state>) => () =>
    setState((s) => ({ ...s, ...patch }));
  return (
    <View style={frame(state)} {...hoverProps}>
      <Pressable
        {...buttonProps}
        onHoverIn={track({ hovered: true })}
        onHoverOut={track({ hovered: false })}
        onPressIn={track({ pressed: true })}
        onPressOut={track({ pressed: false })}
        style={styles.content}
      >
        {parts.filter((c) => !actions.includes(c))}
      </Pressable>
      {actions}
      {overlay}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    base: {
      borderRadius: theme.shape.medium,
      padding: theme.spacing.m,
      overflow: "hidden",
      ...Platform.select({
        web: { transition: "all 200ms ease-in-out" },
      }),
    },
    // Variants
    elevated: {
      backgroundColor: theme.colors.surfaceContainerLow,
      ...Platform.select({
        ios: {
          shadowColor: theme.colors.shadow,
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.2,
          shadowRadius: 2,
        },
        android: { elevation: 2 },
        web: { boxShadow: theme.colors.boxShadow },
      }),
    },
    filled: {
      backgroundColor: theme.colors.surfaceContainerHigh, // "#EDE7F0", // Surface Container Highest
    },
    outlined: {
      backgroundColor: theme.colors.surfaceContainer, //"#FEF7FF", // Surface
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant, //"#CAC4D0", // Outline variant
    },
    glow: {
      ...getGlowStyles(theme, true),
    },

    // Interaction States
    hovered: {
      ...Platform.select({
        web: { filter: "brightness(0.95)" },
        ios: { opacity: 0.95 }, // Example for iOS
        android: { opacity: 0.95 }, // Example for Android
      }),
    },
    pressed: {
      transform: [{ scale: 0.98 }],
      opacity: 0.95,
    },
    content: {
      flex: 1,
    },
    // The caption sits on a scrim over the whole card.
    overlay: {
      pointerEvents: "none",
      ...StyleSheet.absoluteFill,
      alignItems: "center",
      justifyContent: "center",
      padding: theme.spacing.s,
      backgroundColor: rgba(theme.colors.scrim, 0.6),
    },
    overlayPrimary: { backgroundColor: rgba(theme.colors.primary, 0.7) },
  });

/**
 * Compound parts. `Card.Cover` bleeds past the card padding, `Card.Title`
 * carries the M3 header type roles, `Card.Actions` the trailing button row —
 * so a card header is composed rather than hand-built each time.
 *
 * ```tsx
 * <Card variant="elevated" onClick={open}>
 *   <Card.Cover source={photo} alt="Line 4" />
 *   <Card.Title title="Line 4" subtitle="Scheduled maintenance" />
 *   <Card.Content>
 *     <Typography variant="body2">Next service: 12 March</Typography>
 *   </Card.Content>
 *   <Card.Actions>
 *     <Button variant="text" onClick={postpone}>Postpone</Button>
 *     <Button onClick={confirm}>Confirm</Button>
 *   </Card.Actions>
 * </Card>
 * ```
 */
const Card = Object.assign(CardBase, {
  Title: CardTitle,
  Content: CardContent,
  Cover: CardCover,
  Actions: CardActions,
});

export default Card;
