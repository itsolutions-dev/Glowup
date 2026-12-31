import React, { useMemo } from "react";
import {
  GestureResponderEvent,
  Platform,
  Text,
  StyleSheet,
  TextProps,
} from "react-native";
import {
  useTheme,
  Theme,
  type ThemeColorTokens,
  type TypographyVariant,
} from "../providers/ThemeProvider";
import { resolveColor } from "./internal/themeColor";

/** The Material Design type scale, by name. */
export type TypographyName =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "subtitle1"
  | "subtitle2"
  | "body1"
  | "body2"
  | "button"
  | "caption"
  | "overline";

/** The theme's type-scale role each name is drawn with. */
const ROLE: Record<TypographyName, TypographyVariant> = {
  h1: "displayLarge",
  h2: "displayMedium",
  h3: "displaySmall",
  h4: "headlineLarge",
  h5: "headlineSmall",
  h6: "titleLarge",
  subtitle1: "titleMedium",
  subtitle2: "titleSmall",
  body1: "bodyLarge",
  body2: "bodyMedium",
  button: "labelLarge",
  caption: "bodySmall",
  overline: "labelSmall",
};

export interface TypographyProps extends Omit<TextProps, "onPress"> {
  children: React.ReactNode;
  /**
   * Type-scale name: `h1`–`h6`, `subtitle1`, `subtitle2`, `body1`, `body2`,
   * `button`, `caption`, `overline`. The M3 role names (`displayLarge`,
   * `bodyMedium`, …) still work and name the same styles. Defaults to `"body1"`.
   */
  variant?: TypographyName | TypographyVariant;
  /**
   * A theme colour token (`"primary"`, `"onSurfaceVariant"`, `"error"`, …) or,
   * failing that, any colour string. Defaults to `onSurface`.
   */
  color?: keyof ThemeColorTokens | (string & {});
  /** Overrides the size of the variant; the line height scales with it. */
  fontSize?: number;
  /** Keeps the text on one line, ending it with an ellipsis when it is cut. */
  nowrap?: boolean;
  /** Horizontal alignment of the text within its box. */
  align?: "left" | "center" | "right" | "justify";
  /**
   * Makes the text pressable: a button to a screen reader and to the keyboard,
   * unless `accessibilityRole` says otherwise (`"link"`).
   */
  onClick?: TextProps["onPress"];
}

/**
 * Text in one of the Material type-scale variants, coloured `onSurface`.
 * Every other `Text` prop — `numberOfLines`, `selectable`, `accessibilityRole`,
 * `testID` — is forwarded as is.
 */
const Typography = ({
  children,
  variant = "body1",
  color,
  fontSize,
  nowrap = false,
  align,
  onClick,
  style,
  ...rest
}: TypographyProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const role =
    variant in ROLE
      ? ROLE[variant as TypographyName]
      : (variant as TypographyVariant);
  const base = theme.typography[role];
  const resolvedColor = resolveColor(theme, color);
  const pressRole = rest.role ?? rest.accessibilityRole ?? "button";
  // react-native-web draws the button role as a <button>, which the browser
  // presses with the keys; a Text of any other role gets the click alone.
  const keys =
    onClick && Platform.OS === "web" && pressRole !== "button"
      ? {
          onKeyDown: (e: {
            key: string;
            target: unknown;
            currentTarget: unknown;
            preventDefault: () => void;
          }) => {
            if (e.target !== e.currentTarget) return;
            if (e.key !== "Enter" && (pressRole === "link" || e.key !== " "))
              return;
            e.preventDefault();
            onClick(e as unknown as GestureResponderEvent);
          },
        }
      : null;

  return (
    <Text
      numberOfLines={nowrap ? 1 : undefined}
      accessibilityRole={onClick ? "button" : undefined}
      {...keys}
      {...rest}
      onPress={onClick}
      style={[
        styles.text,
        base,
        resolvedColor ? { color: resolvedColor } : null,
        fontSize != null
          ? {
              fontSize,
              lineHeight:
                base.lineHeight && base.fontSize
                  ? Math.round((base.lineHeight * fontSize) / base.fontSize)
                  : undefined,
            }
          : null,
        align ? { textAlign: align } : null,
        style,
      ]}
    >
      {children}
    </Text>
  );
};

export default Typography;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    text: {
      color: theme.colors.onSurface,
    },
  });
