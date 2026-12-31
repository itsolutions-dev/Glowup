import React from "react";
import type { ComponentProps } from "react";
import { StyleSheet, type TextStyle } from "react-native";
import Svg, { Path } from "react-native-svg";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";

import { useTheme } from "../providers/ThemeProvider";
import { EVA_FOR_MDI, EVA_PATHS } from "../providers/evaIcons";

const HIDDEN = {
  accessible: false,
  importantForAccessibility: "no-hide-descendants",
  accessibilityElementsHidden: true,
  "aria-hidden": true,
} as const;

/**
 * The library's icon glyph: a MaterialCommunityIcons glyph, unless the active
 * palette asks for the Eva set (`palette.iconSet === "eva"`) and has an Eva
 * equivalent for the name — then that is drawn instead. Everything else, names
 * Eva has no match for included, keeps its Material glyph, so switching palette
 * never leaves a hole where an icon was.
 *
 * Same props as MaterialCommunityIcons, so components keep passing Material
 * names whatever the palette.
 */
const Glyph = (props: ComponentProps<typeof MaterialCommunityIcons>) => {
  const { palette } = useTheme();
  const eva =
    palette.iconSet === "eva"
      ? EVA_PATHS[EVA_FOR_MDI[props.name as string]]
      : undefined;

  // An icon is decoration, named by the control around it. A glyph is a
  // character of the icon font, and a pressable row is named by the text
  // inside it, so TalkBack read "󰈦, Roadmap 2027.pdf" with a box for the icon.
  // Hidden from every screen reader, unless the caller names the icon itself.
  const hidden = props.accessibilityLabel ? null : HIDDEN;

  if (!eva) return <MaterialCommunityIcons {...hidden} {...props} />;

  // The glyph is text, so a colour or a size in `style` wins over the props:
  // the drawing takes them from there too.
  const { size = 12, color = "black", testID, accessibilityLabel } = props;
  const {
    color: styleColor = color,
    fontSize = size,
    ...box
  } = StyleSheet.flatten(props.style as TextStyle) ?? {};
  return (
    <Svg
      {...hidden}
      {...(accessibilityLabel && {
        accessible: true,
        accessibilityRole: "image",
        accessibilityLabel,
      })}
      testID={testID}
      width={fontSize}
      height={fontSize}
      viewBox="0 0 24 24"
      style={box as never}
    >
      <Path d={eva} fill={styleColor as string} />
    </Svg>
  );
};

export default Glyph;
