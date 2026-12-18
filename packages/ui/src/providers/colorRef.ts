import type { Theme } from "./ThemeProvider";

/** Which of a role's tokens a reference reads: the accent, its container, or what sits on the container. */
export type ColorVariant = "main" | "container" | "onContainer";

/**
 * A colour named by theme role, never by value: it follows the palette and the
 * light or dark scheme, so a saved choice survives a change of theme.
 */
export interface ColorRef {
  /** A role the theme declares: `primary`, `success`, … */
  role: string;
  /** Defaults to `"main"`. */
  variant?: ColorVariant;
}

const capitalise = (word: string) =>
  word.charAt(0).toUpperCase() + word.slice(1);

const tokenOf = (role: string, variant: ColorVariant = "main") => {
  if (variant === "container") return `${role}Container`;
  if (variant === "onContainer") return `on${capitalise(role)}Container`;
  return role;
};

/**
 * The roles a theme declares, in the order of its tokens. A role is a name that
 * has all three of the tokens a variant reads (`success`, `successContainer`,
 * `onSuccessContainer`); `surface` or `outline` do not, so they are left out.
 */
export const themeRoles = (theme: Pick<Theme, "colors">): string[] => {
  const colors = theme.colors as unknown as Record<string, unknown>;
  return Object.keys(colors).filter(
    (name) =>
      typeof colors[name] === "string" &&
      typeof colors[tokenOf(name, "container")] === "string" &&
      typeof colors[tokenOf(name, "onContainer")] === "string",
  );
};

/**
 * The colour a reference stands for in this theme. A role the theme does not
 * have reads `onSurface`, the text colour, rather than nothing.
 */
export const colorOf = (
  theme: Pick<Theme, "colors">,
  ref: ColorRef,
): string => {
  const value = (theme.colors as unknown as Record<string, unknown>)[
    tokenOf(ref.role, ref.variant)
  ];
  return typeof value === "string" ? value : theme.colors.onSurface;
};
