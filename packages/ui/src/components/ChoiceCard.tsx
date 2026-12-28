import { useContext, useMemo } from "react";
import { rgba } from "polished";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { getFocusRing, useTheme, type Theme } from "../providers/ThemeProvider";
import { a11yState } from "./internal/a11yState";
import { ChoiceCardGroupContext } from "./ChoiceCardGroup";
import Icons from "./Glyph";
import type { MaterialCommunityIconsGlyphs, PressableState } from "./types";

export interface ChoiceCardProps {
  title: string;
  /** A line under the title. */
  note?: string;
  icon?: MaterialCommunityIconsGlyphs;
  /** Whether this is the chosen card. In a `ChoiceCardGroup` it follows the group's `value` instead. */
  selected?: boolean;
  /**
   * Not offered: dimmed, with a dashed outline, and it takes no press. Still
   * drawn, so the choice is seen to exist.
   */
  disabled?: boolean;
  onPress?: () => void;
  /**
   * Called when a `disabled` card is pressed, which still chooses nothing: the place to say why it is not offered. Left
   * out, a disabled card takes no press at all.
   */
  onDisabledPress?: () => void;
  /** Inside a `ChoiceCardGroup`: what the group reports when this card is pressed. */
  value?: string;
  /**
   * `"tile"` draws the card as a short tile for a few options side by side: the title over the note, centred, with no
   * check and no icon; the chosen one has a 2 px primary outline and a faint primary tint, its note in primary. Defaults
   * to `"card"`.
   */
  look?: "card" | "tile";
  style?: ViewStyle;
  testID?: string;
}

/**
 * One option of a choice, drawn as a card with a title and a note: a send
 * format, a plan. Alone it is controlled by `selected` and `onPress`; inside a
 * `ChoiceCardGroup` by the group's `value`.
 */
const ChoiceCard = ({
  title,
  note,
  icon,
  selected: selectedProp = false,
  disabled = false,
  onPress,
  onDisabledPress,
  value,
  look = "card",
  style,
  testID,
}: ChoiceCardProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const group = useContext(ChoiceCardGroupContext);
  const grouped = group !== null && value !== undefined;
  const selected = grouped ? group.value === value : selectedProp;
  const tile = look === "tile";

  return (
    <Pressable
      testID={testID}
      disabled={disabled && !onDisabledPress}
      onPress={() => {
        if (disabled) {
          onDisabledPress?.();
          return;
        }
        if (grouped) group.onChange(value);
        onPress?.();
      }}
      accessibilityRole="radio"
      accessibilityLabel={title}
      {...a11yState("radio", { checked: selected, disabled })}
      style={({ hovered, pressed }: PressableState) => [
        styles.card,
        tile && styles.tile,
        {
          borderColor: selected ? theme.colors.primary : theme.colors.outline,
          backgroundColor: selected
            ? tile
              ? rgba(theme.colors.primary, 0.1)
              : theme.colors.secondaryContainer
            : "transparent",
        },
        tile && selected && styles.tileSelected,
        disabled && styles.disabled,
        !disabled && (hovered || pressed) && getFocusRing(theme),
        style,
      ]}
    >
      {!!icon && !tile && (
        <Icons
          name={icon}
          size={theme.iconSize.medium}
          color={
            selected ? theme.colors.primary : theme.colors.onSurfaceVariant
          }
        />
      )}
      <View style={[styles.text, tile && styles.tileText]}>
        <Text
          style={[
            theme.typography.titleSmall,
            { color: theme.colors.onSurface },
            tile && { textAlign: "center" },
          ]}
        >
          {title}
        </Text>
        {!!note && (
          <Text
            style={[
              tile ? theme.typography.labelSmall : theme.typography.bodySmall,
              {
                color:
                  tile && selected
                    ? theme.colors.primary
                    : theme.colors.onSurfaceVariant,
              },
              tile && { textAlign: "center" },
            ]}
          >
            {note}
          </Text>
        )}
      </View>
      {selected && !tile && (
        <Icons
          name="check-circle"
          size={theme.iconSize.small}
          color={theme.colors.primary}
        />
      )}
    </Pressable>
  );
};

export default ChoiceCard;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    card: {
      flex: 1,
      minWidth: 0,
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
      padding: theme.spacing.m,
      borderWidth: 1,
      borderRadius: theme.shape.medium,
    },
    text: { flex: 1, minWidth: 0, gap: theme.spacing.xs },
    tile: {
      flexDirection: "column",
      justifyContent: "center",
      gap: 0,
      padding: theme.spacing.s + theme.spacing.xs / 2,
    },
    // The 2 px outline replaces the 1 px one inside the same box, so the tile keeps its size.
    tileSelected: {
      borderWidth: 2,
      padding: theme.spacing.s + theme.spacing.xs / 2 - 1,
    },
    tileText: {
      flexGrow: 0,
      flexShrink: 0,
      flexBasis: "auto",
      alignItems: "center",
      gap: theme.spacing.xs / 2,
    },
    disabled: {
      borderStyle: "dashed",
      borderColor: theme.colors.outlineVariant,
      opacity: 0.38,
    },
  });
