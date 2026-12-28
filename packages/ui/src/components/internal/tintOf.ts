import type { Theme } from "../../providers/ThemeProvider";
import { toneFrom, type ToneColors } from "../../providers/toneFrom";
import { resolveColor, type ThemeColor } from "./themeColor";

/**
 * A caller's colour (a theme token or a colour string) as the accent itself
 * and as the soft surface and text colour it tints, readable in the scheme.
 */
export const tintOf = (
  theme: Theme,
  color: ThemeColor,
): ToneColors & { accent: string } => {
  const accent = resolveColor(theme, color) ?? color;
  return { accent, ...toneFrom(accent, theme.isDark ? "dark" : "light") };
};
