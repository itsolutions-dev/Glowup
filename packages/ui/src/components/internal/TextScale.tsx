import React, { useContext } from "react";
import ThemeContext, {
  type Theme,
  type TypographyVariant,
} from "../../providers/ThemeProvider";

/** `"large"` draws a list's small text a pixel bigger: legible, and the columns keep their width. */
export type TextScale = "default" | "large";

/** The small roles a list draws its values in; titles keep their size. */
const ROLES: TypographyVariant[] = [
  "bodySmall",
  "bodyMedium",
  "labelSmall",
  "labelMedium",
];

const scaled = new WeakMap<Theme, Theme>();
const results = new WeakSet<Theme>();

const enlarge = (theme: Theme): Theme => {
  // A list inside a list is already enlarged: never twice.
  if (results.has(theme)) return theme;
  let next = scaled.get(theme);
  if (!next) {
    const typography = { ...theme.typography };
    ROLES.forEach((role) => {
      const { fontSize, lineHeight } = theme.typography[role];
      typography[role] = {
        ...theme.typography[role],
        fontSize: fontSize && fontSize + 1,
        lineHeight: lineHeight && lineHeight + 1,
      };
    });
    const { table } = theme.components;
    next = {
      ...theme,
      typography,
      components: {
        ...theme.components,
        table: {
          ...table,
          compactCellFontSize: table.compactCellFontSize + 1,
        },
      },
    };
    scaled.set(theme, next);
    results.add(next);
  }
  return next;
};

/** The theme, for what is drawn inside, with the list's type scale. */
const TextScaleProvider = ({
  scale = "default",
  children,
}: {
  scale?: TextScale;
  children: React.ReactElement;
}) => {
  const value = useContext(ThemeContext);
  if (scale !== "large") return children;
  return (
    <ThemeContext.Provider value={{ ...value, theme: enlarge(value.theme) }}>
      {children}
    </ThemeContext.Provider>
  );
};

export default TextScaleProvider;
