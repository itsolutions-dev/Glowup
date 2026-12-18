import { colorOf, palettes, themeRoles, type Theme } from "../index";

const theme = { colors: palettes.baseline.light } as Theme;

describe("colorOf and themeRoles", () => {
  it("lists the roles the theme declares, status roles included", () => {
    const roles = themeRoles(theme);
    [
      "primary",
      "secondary",
      "tertiary",
      "error",
      "success",
      "warning",
      "info",
    ].forEach((role) => expect(roles).toContain(role));
    // Only roles with the three tokens a variant reads: not surface or outline.
    expect(roles).not.toContain("surface");
    expect(roles).not.toContain("outline");
  });

  it("reads the token of the variant, `main` by default", () => {
    const c = theme.colors;
    expect(colorOf(theme, { role: "info" })).toBe(c.info);
    expect(colorOf(theme, { role: "info", variant: "main" })).toBe(c.info);
    expect(colorOf(theme, { role: "success", variant: "container" })).toBe(
      c.successContainer,
    );
    expect(colorOf(theme, { role: "warning", variant: "onContainer" })).toBe(
      c.onWarningContainer,
    );
  });

  it("falls back to onSurface for a role the theme does not have", () => {
    expect(colorOf(theme, { role: "nope" })).toBe(theme.colors.onSurface);
    expect(colorOf(theme, { role: "outline", variant: "container" })).toBe(
      theme.colors.onSurface,
    );
  });
});
