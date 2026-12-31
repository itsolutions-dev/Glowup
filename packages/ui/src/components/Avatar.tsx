import { useMemo, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  Pressable,
  ImageSourcePropType,
  StyleProp,
  ViewStyle,
} from "react-native";
import { useTheme, Theme, getFocusRing } from "../providers/ThemeProvider";

import Icons from "./Glyph";
import Tooltip from "./Tooltip";
import { imageSourceKey } from "./internal/imageSource";
import { MaterialCommunityIconsGlyphs, PressableState } from "./types";

const SIZES = { small: 32, medium: 40, large: 56 } as const;

export interface AvatarProps {
  source?: ImageSourcePropType;
  /**
   * Initials are drawn from it when there is no `source`, or when the picture
   * fails to load, and it is shown as a
   * tooltip on hover (web) or long press (native).
   */
  name?: string;
  /** A size in pixels, or `"small"` (32), `"medium"` (40) or `"large"` (56). Defaults to `"medium"`. */
  size?: number | "large" | "medium" | "small";
  onClick?: () => void;
  icon?: MaterialCommunityIconsGlyphs;
  backgroundColor?: string;
  textColor?: string;
  status?: "online" | "offline" | "busy" | "away" | null;
  /** Shape: full circle, rounded corners, or square. */
  variant?: "circular" | "rounded" | "square";
  /**
   * The accessible name, in place of the one made from `name` and `status`
   * ("Ada Lovelace Avatar, busy").
   */
  accessibilityLabel?: string;
  /** Style of the box around the avatar and its status dot. */
  style?: StyleProp<ViewStyle>;
  /** Finds the avatar in tests: on the picture, which carries its name and role. */
  testID?: string;
}

const Avatar = ({
  source,
  name,
  size: sizeProp = "medium",
  onClick,
  icon = "account",
  backgroundColor,
  textColor,
  status,
  variant = "circular",
  accessibilityLabel,
  style,
  testID,
}: AvatarProps) => {
  const getInitials = (fullName: string | undefined | null) => {
    if (!fullName || typeof fullName !== "string" || fullName.trim() === "")
      return null;
    const parts = fullName.trim().split(/\s+/);
    // Whole characters: half an emoji is drawn as a box.
    return parts
      .slice(0, 2)
      .map((n) => Array.from(n)[0])
      .join("")
      .toUpperCase();
  };

  const size = typeof sizeProp === "number" ? sizeProp : SIZES[sizeProp];
  const initials = getInitials(name);
  const sourceKey = imageSourceKey(source);
  // The source that failed, not a flag: a new one gets its own attempt.
  const [failedKey, setFailedKey] = useState<string | null>(null);
  const showsPicture = !!sourceKey && sourceKey !== failedKey;
  const fontSize = size * 0.4;

  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const statusColor = useMemo(() => {
    if (status === "online") return theme.colors.success;
    if (status === "busy") return theme.colors.error;
    if (status === "away") return theme.colors.warning;
    if (status === "offline") return theme.colors.outline;
    return null;
  }, [status, theme.colors]);

  const dotSize = size * 0.25;
  const offset = size * 0.05;

  const borderRadius =
    variant === "circular"
      ? size / 2
      : variant === "rounded"
        ? theme.shape.medium
        : 0;

  const label =
    accessibilityLabel ??
    [initials ? `${name} Avatar` : "User Avatar", status]
      .filter(Boolean)
      .join(", ");
  const box = [
    styles.container,
    {
      width: size,
      height: size,
      borderRadius,
      backgroundColor: backgroundColor || theme.colors.primaryContainer,
    },
  ];

  const content =
    showsPicture && source ? (
      <Image
        source={source}
        onError={() => setFailedKey(sourceKey)}
        style={{
          width: size,
          height: size,
          borderRadius,
        }}
      />
    ) : initials ? (
      <Text
        style={[
          styles.initials,
          {
            fontSize,
            color: textColor || theme.colors.onPrimaryContainer,
          },
        ]}
      >
        {initials}
      </Text>
    ) : (
      <Icons
        name={icon}
        size={size * 0.6}
        color={textColor || theme.colors.onPrimaryContainer}
      />
    );

  const avatar = (
    <View style={[{ width: size, height: size }, style]}>
      {onClick ? (
        <Pressable
          testID={testID}
          onPress={onClick}
          accessibilityRole="button"
          accessibilityLabel={label}
          style={({ hovered, pressed }: PressableState) => [
            box,
            (hovered || pressed) && getFocusRing(theme),
          ]}
        >
          {content}
        </Pressable>
      ) : (
        // A picture, not a control: a Pressable took the tap meant for the row
        // the avatar sits in, and a disabled one is read "Image. disabled".
        <View
          testID={testID}
          accessible
          accessibilityRole="image"
          accessibilityLabel={label}
          style={box}
        >
          {content}
        </View>
      )}
      {status && statusColor && (
        <View
          style={[
            styles.statusDot,
            {
              bottom: offset,
              right: offset,
              width: dotSize,
              height: dotSize,
              backgroundColor: statusColor,
              justifyContent: "center",
              alignItems: "center",
            },
          ]}
        >
          {status === "busy" && dotSize > 12 && (
            <View
              style={{
                width: dotSize * 0.6,
                height: 2,
                backgroundColor: "white",
              }}
            />
          )}
          {status === "away" && dotSize > 12 && (
            <Icons name="clock-outline" size={dotSize * 0.8} color="white" />
          )}
        </View>
      )}
    </View>
  );

  return name?.trim() ? (
    <Tooltip content={name} anchorAccessible={false}>
      {avatar}
    </Tooltip>
  ) : (
    avatar
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    container: {
      justifyContent: "center",
      alignItems: "center",
      overflow: "hidden",
    },
    // The palette's face: a brand font picks its weight by family (Databeasy's
    // "Roboto_500Medium"), so a bare fontWeight fell back to the system font.
    initials: {
      fontFamily: theme.typography.labelLarge.fontFamily,
      fontWeight: theme.typography.labelLarge.fontWeight,
      letterSpacing: 0.1,
    },
    statusDot: {
      position: "absolute",
      borderWidth: 2,
      borderColor: theme.colors.surface, // "cutout" ring against the background
      borderRadius: 999,
    },
  });

export default Avatar;
