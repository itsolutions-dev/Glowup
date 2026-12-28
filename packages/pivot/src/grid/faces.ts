import type { TextStyle } from "react-native";
import type { Theme } from "@its/glowup-ui";

/**
 * A text style of the theme in the bold weight: the size and line of `style`, the face of the large headings (a theme that sets
 * its faces by weight gives them their own family; one that does not gets `700`).
 */
export const boldFace = (theme: Theme, style: TextStyle): TextStyle => {
  const { bodyMedium, headlineSmall } = theme.typography;
  return {
    ...style,
    fontFamily: headlineSmall.fontFamily,
    fontWeight:
      headlineSmall.fontFamily === bodyMedium.fontFamily
        ? "700"
        : headlineSmall.fontWeight,
  };
};

/** The same in the medium weight (the face of the labels). */
export const mediumFace = (theme: Theme, style: TextStyle): TextStyle => ({
  ...style,
  fontFamily: theme.typography.labelLarge.fontFamily,
  fontWeight: theme.typography.labelLarge.fontWeight,
});

/** The same in the regular weight (the face of body text). */
export const regularFace = (theme: Theme, style: TextStyle): TextStyle => ({
  ...style,
  fontFamily: theme.typography.bodyMedium.fontFamily,
  fontWeight: theme.typography.bodyMedium.fontWeight,
});
