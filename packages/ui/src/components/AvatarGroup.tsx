import { useMemo } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Avatar, { type AvatarProps } from "./Avatar";
import Tooltip from "./Tooltip";

export interface AvatarGroupPerson {
  /** Drawn as initials, and as the tooltip of the avatar. */
  name: string;
  source?: AvatarProps["source"];
  /** Drawn in place of the initials of `name`, as `Avatar`'s `initials`. */
  initials?: string;
}

export interface AvatarGroupProps {
  people: AvatarGroupPerson[];
  /** How many avatars are drawn; the others are counted in a `+k` bubble. */
  max: number;
  /** Avatar size, in pixels or by name. Defaults to `"small"`. */
  size?: AvatarProps["size"];
  /**
   * Whether the people past `max` are counted in a `+k` bubble. `false` leaves them out and draws nothing for them:
   * the caller says how many there are beside the group. Defaults to `true`.
   */
  showMore?: boolean;
  /** Called on a press of the `+k` bubble, to list everyone. Left out, the bubble is not a control. */
  onPressMore?: () => void;
  style?: ViewStyle;
  testID?: string;
}

const PIXELS = { small: 32, medium: 40, large: 56 } as const;

/**
 * Avatars overlapped in a row, up to `max` of them and then a «+k» for the
 * rest. Each avatar names its person on hover or long press; the «+k» names
 * the people it stands for.
 */
const AvatarGroup = ({
  people,
  max,
  size = "small",
  showMore = true,
  onPressMore,
  style,
  testID,
}: AvatarGroupProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const shown = people.slice(0, Math.max(0, max));
  const rest = people.slice(shown.length);
  const pixels = typeof size === "number" ? size : PIXELS[size];
  const ring = {
    borderRadius: (pixels + theme.spacing.xs) / 2,
    borderColor: theme.colors.surface,
  };

  const more = (
    <View
      style={[
        styles.more,
        ring,
        {
          width: pixels + theme.spacing.xs,
          height: pixels + theme.spacing.xs,
          backgroundColor: theme.colors.surfaceContainerHighest,
        },
      ]}
    >
      <Text
        style={[
          theme.typography.labelSmall,
          { color: theme.colors.onSurfaceVariant },
        ]}
      >
        {`+${rest.length}`}
      </Text>
    </View>
  );

  return (
    <View style={[styles.row, style]} testID={testID}>
      {shown.map((person, index) => (
        <View
          key={index}
          style={[
            styles.slot,
            ring,
            index > 0 && { marginLeft: -theme.spacing.s },
          ]}
        >
          <Avatar
            name={person.name}
            initials={person.initials}
            source={person.source}
            size={size}
          />
        </View>
      ))}
      {showMore && rest.length > 0 && (
        <View style={shown.length > 0 && { marginLeft: -theme.spacing.s }}>
          <Tooltip
            content={rest.map((person) => person.name).join(", ")}
            anchorAccessible={!onPressMore}
          >
            {onPressMore ? (
              <Pressable
                testID={testID && `${testID}-more`}
                onPress={onPressMore}
                accessibilityRole="button"
                accessibilityLabel={`+${rest.length}`}
              >
                {more}
              </Pressable>
            ) : (
              more
            )}
          </Tooltip>
        </View>
      )}
    </View>
  );
};

export default AvatarGroup;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    row: { flexDirection: "row", alignItems: "center" },
    // A ring in the surface colour cuts each avatar out of the one under it.
    slot: { borderWidth: theme.spacing.xs / 2 },
    more: {
      borderWidth: theme.spacing.xs / 2,
      alignItems: "center",
      justifyContent: "center",
    },
  });
