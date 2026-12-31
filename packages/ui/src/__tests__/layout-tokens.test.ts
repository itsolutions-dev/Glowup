import { resolveColor } from "..";
import type { Theme } from "..";

const theme = { colors: { primary: "#123456" } } as unknown as Theme;

describe("resolveColor", () => {
  it("reads a role from the theme, and only a role", () => {
    expect(resolveColor(theme, "primary")).toBe("#123456");
    expect(resolveColor(theme, "tomato")).toBe("tomato");
    expect(resolveColor(theme, undefined)).toBeUndefined();
    // A name every object inherits is not a colour role.
    expect(resolveColor(theme, "constructor")).toBe("constructor");
  });
});
