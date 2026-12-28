import { useMemo } from "react";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import Icon from "./Icon";
import Typography from "./Typography";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import type { MaterialCommunityIconsGlyphs } from "./types";

export interface ContactMethodProps {
  /** The glyph of the channel, before the value: `at` for an address, `phone` for a number. */
  icon: MaterialCommunityIconsGlyphs;
  /** The address or number in use. Empty draws `fallback` in its place. */
  value?: string | null;
  /** What is drawn when there is no value («Non disponibile»), in a muted colour. */
  fallback: string;
  /**
   * Pressed to change the value (open the list of the contact's addresses or numbers). Left out, the line
   * has no control at its end.
   */
  onChange?: () => void;
  /** The accessible name of the change control; required with `onChange`. */
  changeLabel?: string;
  /** The change control's glyph. Defaults to `swap-horizontal-circle-outline`. */
  changeIcon?: MaterialCommunityIconsGlyphs;
  style?: ViewStyle;
  testID?: string;
}

/**
 * One way to reach a contact on one line: the channel's icon, the address or number in use, cut with an
 * ellipsis when it is long, and a control at the end that changes which one is in use. A contact with
 * nothing on that channel shows the fallback, muted, and still offers the control.
 */
const ContactMethod = ({
  icon,
  value,
  fallback,
  onChange,
  changeLabel,
  changeIcon = "swap-horizontal-circle-outline",
  style,
  testID,
}: ContactMethodProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={[styles.row, style]} testID={testID}>
      <Icon
        source={icon}
        size={theme.iconSize.small}
        color={theme.colors.outline}
      />
      <Typography
        variant="labelMedium"
        color={value ? "onSurfaceVariant" : "outlineVariant"}
        nowrap
        style={styles.value}
      >
        {value || fallback}
      </Typography>
      {onChange && (
        <Pressable
          onPress={onChange}
          accessibilityRole="button"
          accessibilityLabel={changeLabel}
          hitSlop={theme.spacing.xs}
          style={styles.change}
          testID={testID && `${testID}-change`}
        >
          <Icon
            source={changeIcon}
            size={theme.iconSize.small}
            color={theme.colors.primary}
          />
        </Pressable>
      )}
    </View>
  );
};

export default ContactMethod;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs + theme.spacing.xs / 2,
      minWidth: 0,
    },
    // Regular weight: the value is a datum, not a label.
    value: {
      flex: 1,
      minWidth: 0,
      fontFamily: theme.typography.bodyMedium.fontFamily,
      fontWeight: theme.typography.bodyMedium.fontWeight,
    },
    // The control is taller than the line: it takes no height of its own, so a row of lines stays compact.
    change: {
      flexGrow: 0,
      flexShrink: 0,
      alignItems: "center",
      justifyContent: "center",
      width: theme.iconSize.small + theme.spacing.xs,
      height: theme.iconSize.small + theme.spacing.xs,
      marginVertical: -theme.spacing.xs,
      borderRadius: theme.shape.extraLarge,
    },
  });
