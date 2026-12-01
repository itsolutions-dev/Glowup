import React, { ReactNode, useEffect, useMemo, useRef } from "react";
import {
  AccessibilityInfo,
  Platform,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { Theme, TypographyVariant, useTheme } from "../providers/ThemeProvider";
import IconButton, { type IconButtonSize } from "./IconButton";
import Typography from "./Typography";

export type PrevNextSize = Extract<IconButtonSize, "small" | "medium">;

export interface PrevNextProps {
  /** What is shown between the arrows: a string is drawn as `Typography` in `labelVariant`, any other node as given. */
  label: ReactNode;
  /** The type of a string `label`. Defaults to `"labelLarge"`. */
  labelVariant?: TypographyVariant;
  onPrevious: () => void;
  onNext: () => void;
  previousDisabled?: boolean;
  nextDisabled?: boolean;
  /** Accessible name of the left arrow. Defaults to `"Previous"`. */
  previousLabel?: string;
  /** Accessible name of the right arrow. Defaults to `"Next"`. */
  nextLabel?: string;
  /** Size of the two `IconButton`s. Defaults to `"medium"`. */
  size?: PrevNextSize;
  /** Takes the whole row: the arrows at the edges, the label centred between them. Defaults to `false`. */
  fullWidth?: boolean;
  /** Report the arrows' presses to `ThemeProvider`'s `onInteractionFeedback` (haptics). Defaults to true. */
  feedback?: boolean;
  style?: StyleProp<ViewStyle>;
  /** The row's id; the arrows get `${testID}-previous` and `${testID}-next`. */
  testID?: string;
}

// The smallest a touch target may be on a phone; the arrows reach it through
// their hit area, so the row keeps its drawn size.
const TOUCH = 48;
const BOX: Record<PrevNextSize, number> = { small: 32, medium: 40 };

/**
 * A label between a "previous" and a "next" arrow: the day, week or month
 * a screen shows, stepped back and forth.
 */
const PrevNext = ({
  label,
  labelVariant = "labelLarge",
  onPrevious,
  onNext,
  previousDisabled = false,
  nextDisabled = false,
  previousLabel = "Previous",
  nextLabel = "Next",
  size = "medium",
  fullWidth = false,
  feedback = true,
  style,
  testID,
}: PrevNextProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const slop = Platform.OS === "web" ? 0 : (TOUCH - BOX[size]) / 2;

  // iOS has no live region: VoiceOver hears the new label only when told. As
  // with Android's live region, the label the screen opens with is not read.
  const mounted = useRef(false);
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (typeof label === "string" && Platform.OS === "ios")
      AccessibilityInfo.announceForAccessibility(label);
  }, [label]);

  const arrow = (
    icon: "chevron-left" | "chevron-right",
    name: string,
    disabled: boolean,
    onClick: () => void,
    suffix: string,
  ) => (
    <IconButton
      icon={icon}
      accessibilityLabel={name}
      disabled={disabled}
      onClick={onClick}
      size={size}
      hitSlop={slop || undefined}
      feedback={feedback}
      testID={testID ? `${testID}-${suffix}` : undefined}
    />
  );

  return (
    <View style={[styles.row, fullWidth && styles.full, style]} testID={testID}>
      {arrow(
        "chevron-left",
        previousLabel,
        previousDisabled,
        onPrevious,
        "previous",
      )}
      <View
        style={styles.label}
        accessibilityLiveRegion="polite"
        {...((Platform.OS === "web"
          ? { "aria-live": "polite" }
          : null) as object)}
      >
        {typeof label === "string" ? (
          <Typography
            variant={labelVariant}
            style={fullWidth && styles.centred}
          >
            {label}
          </Typography>
        ) : (
          label
        )}
      </View>
      {arrow("chevron-right", nextLabel, nextDisabled, onNext, "next")}
    </View>
  );
};

export default PrevNext;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    full: { justifyContent: "space-between" },
    label: { flexShrink: 1, alignItems: "center" },
    centred: { textAlign: "center" },
  });
