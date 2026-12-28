import { useMemo } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Chip from "./Chip";
import Icons from "./Glyph";
import type { ColorRole } from "./internal/colorRole";
import { tintOf } from "./internal/tintOf";
import type { ThemeColor } from "./internal/themeColor";
import type { MaterialCommunityIconsGlyphs } from "./types";

/** A chip: its text, or its text with a soft tint from a colour role (a warning, the primary). */
export type ActivityFeedChip = string | { label: string; tone: ColorRole };

const chipOf = (chip: ActivityFeedChip, tone?: ColorRole) =>
  typeof chip === "string" ? { label: chip, tone } : chip;

export interface ActivityFeedItem {
  /** Identity of the item; defaults to its index. */
  key?: string | number;
  /** The glyph in the disc before the item. */
  icon: MaterialCommunityIconsGlyphs;
  /** The disc's tint: a theme colour token or a colour string. */
  color: ThemeColor;
  title: string;
  /** A small chip after the title: the duration, the state. */
  meta?: ActivityFeedChip;
  /** Pre-formatted by the caller, drawn at the right with `who`. */
  when: string;
  who: string;
  /** A line under the title: what the activity is about. */
  subject?: string;
  /** The text, cut to two lines. */
  body?: string;
  /** A chip under the text: how the activity ended. */
  outcome?: ActivityFeedChip;
  /** A chip `from → to`: a stage the activity moved the record between. */
  move?: { from: string; to: string };
  /** `tree` only: how many levels below the root the item sits. Defaults to 0. */
  depth?: number;
  /** `tree` only: why the item exists (what it follows from), as a chip by the title. */
  because?: string;
}

export interface ActivityFeedProps {
  items: ActivityFeedItem[];
  /**
   * Read the items as a chain instead of a flat list: each item is drawn under
   * the one it follows from (the order is depth-first, a child right after its
   * parent), indented by `depth` and joined to it with elbow lines. Defaults to false.
   */
  tree?: boolean;
  /**
   * `"compact"` draws a denser row for a narrow card: a 28 px disc, the subject
   * and the text in `bodySmall`, every chip a 16 px tag pill with no vertical
   * margin and a regular `bodySmall` label. Defaults to
   * `"regular"`.
   */
  density?: "regular" | "compact";
  /**
   * The tone of the chips given as plain text (`meta`, `outcome`) and of the
   * «because» chip, as a colour role (`"neutral"` for a flat grey tag). Left
   * out, a text chip keeps the secondary look and «because» the primary tint.
   * A chip given as `{ label, tone }` keeps its own.
   */
  chipTone?: ColorRole;
  /**
   * Horizontal padding inside each row, in px: the dividers between the rows
   * still run edge to edge, as the padding of the feed itself would inset them.
   * Defaults to 0.
   */
  gutter?: number;
  /** Called with the index of a pressed item; left out, the items are not pressable. */
  onPress?: (index: number) => void;
  style?: ViewStyle;
  testID?: string;
}

const DISC = 32;
const COMPACT_DISC = 28;
const RAIL = 24;
const GAP = 12;

/**
 * Whether the rail at `level` carries on below item `index`: an item at
 * exactly that level follows before any item climbs back above it.
 */
const continues = (
  items: ActivityFeedItem[],
  index: number,
  level: number,
): boolean => {
  for (let next = index + 1; next < items.length; next++) {
    const depth = items[next].depth ?? 0;
    if (depth < level) return false;
    if (depth === level) return true;
  }
  return false;
};

/**
 * The activities of a record, newest first or in the order given: a disc with
 * the type's icon, the title with its chips, when and who, the subject, the
 * text cut to two lines and the outcome. With `tree` they read as a chain of
 * cause and effect, with elbow lines and a «because» chip.
 */
const ActivityFeed = ({
  items,
  tree = false,
  density = "regular",
  chipTone,
  gutter = 0,
  onPress,
  style,
  testID,
}: ActivityFeedProps) => {
  const { theme } = useTheme();
  const compact = density === "compact";
  const disc = compact ? COMPACT_DISC : DISC;
  const styles = useMemo(() => makeStyles(theme, disc), [theme, disc]);
  const chipSize = compact ? "xs" : undefined;
  // A chip carries a 4 px margin on every side: a 16 px tag would cost 24 px of a compact row.
  const chipStyle = compact ? { marginTop: 0, marginBottom: 0 } : undefined;
  const chipLabel = compact ? theme.typography.bodySmall : undefined;
  const textVariant = compact ? "bodySmall" : "bodyMedium";

  return (
    <View style={style} testID={testID}>
      {items.map((item, index) => {
        const depth = tree ? (item.depth ?? 0) : 0;
        const tint = tintOf(theme, item.color);
        const rail = theme.colors.outlineVariant;
        const content = (
          <>
            {Array.from({ length: depth }, (_, at) => {
              const level = at + 1;
              const more = continues(items, index, level);
              return (
                <View key={level} style={styles.rail}>
                  {level === depth && (
                    <View style={[styles.elbow, { borderColor: rail }]} />
                  )}
                  {more && (
                    <View
                      style={[
                        level === depth ? styles.tail : styles.through,
                        { borderColor: rail },
                      ]}
                    />
                  )}
                </View>
              );
            })}
            <View style={[styles.disc, { backgroundColor: tint.background }]}>
              <Icons
                name={item.icon}
                size={compact ? 16 : 18}
                color={tint.foreground}
              />
            </View>
            <View style={styles.main}>
              <View style={styles.head}>
                <Text
                  style={[
                    theme.typography.titleSmall,
                    { color: theme.colors.onSurface },
                  ]}
                >
                  {item.title}
                </Text>
                {item.meta !== undefined && (
                  <Chip
                    size="xs"
                    style={chipStyle}
                    labelStyle={chipLabel}
                    {...chipOf(item.meta, chipTone)}
                  />
                )}
                {tree && item.because !== undefined && (
                  <Chip
                    size="xs"
                    tone={chipTone ?? "primary"}
                    style={chipStyle}
                    labelStyle={chipLabel}
                    label={item.because}
                  />
                )}
                <Text
                  style={[
                    theme.typography.bodySmall,
                    styles.when,
                    { color: theme.colors.onSurfaceVariant },
                  ]}
                >
                  {`${item.when} · ${item.who}`}
                </Text>
              </View>
              {item.subject !== undefined && (
                <Text
                  numberOfLines={1}
                  style={[
                    theme.typography[textVariant],
                    { color: theme.colors.onSurface },
                  ]}
                >
                  {item.subject}
                </Text>
              )}
              {item.body !== undefined && (
                <Text
                  numberOfLines={2}
                  style={[
                    theme.typography[textVariant],
                    styles.body,
                    {
                      color: theme.colors.onSurfaceVariant,
                      borderLeftColor: theme.colors.outlineVariant,
                    },
                  ]}
                >
                  {item.body}
                </Text>
              )}
              {(item.outcome !== undefined || item.move) && (
                <View style={styles.tags}>
                  {item.outcome !== undefined && (
                    <Chip
                      size={chipSize ?? "small"}
                      style={chipStyle}
                      labelStyle={chipLabel}
                      {...chipOf(item.outcome, chipTone)}
                    />
                  )}
                  {item.move && (
                    <Chip
                      size={chipSize ?? "small"}
                      style={chipStyle}
                      labelStyle={chipLabel}
                      variant="outlined"
                      label={`${item.move.from} → ${item.move.to}`}
                    />
                  )}
                </View>
              )}
            </View>
          </>
        );
        const rowStyle = [
          styles.item,
          gutter > 0 && { paddingHorizontal: gutter },
          { borderBottomColor: theme.colors.outlineVariant },
        ];
        const key = item.key ?? index;
        return onPress ? (
          <Pressable
            key={key}
            accessibilityRole="button"
            onPress={() => onPress(index)}
            style={rowStyle}
            testID={testID && `${testID}-item-${index}`}
          >
            {content}
          </Pressable>
        ) : (
          <View
            key={key}
            style={rowStyle}
            testID={testID && `${testID}-item-${index}`}
          >
            {content}
          </View>
        );
      })}
    </View>
  );
};

export default ActivityFeed;

const makeStyles = (theme: Theme, disc: number) =>
  StyleSheet.create({
    item: {
      flexDirection: "row",
      alignItems: "stretch",
      paddingVertical: GAP,
      borderBottomWidth: 1,
    },
    // The rail is as tall as the row and runs through its padding, so the lines
    // of neighbouring rows meet.
    rail: {
      width: RAIL,
      marginVertical: -GAP,
    },
    // Into the row, ending at the middle of its disc.
    elbow: {
      height: GAP + disc / 2,
      borderLeftWidth: 1,
      borderBottomWidth: 1,
      borderBottomLeftRadius: theme.shape.small,
      borderTopWidth: 0,
      borderRightWidth: 0,
    },
    // On to the next sibling, from where the elbow ends.
    tail: {
      position: "absolute",
      top: GAP + disc / 2,
      bottom: 0,
      left: 0,
      borderLeftWidth: 1,
    },
    // An ancestor's rail, passing by.
    through: {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: 0,
      borderLeftWidth: 1,
    },
    disc: {
      width: disc,
      height: disc,
      borderRadius: disc / 2,
      alignItems: "center",
      justifyContent: "center",
      marginRight: GAP,
    },
    main: { flex: 1, minWidth: 0, gap: theme.spacing.xs },
    head: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: theme.spacing.s,
    },
    when: { marginLeft: "auto" },
    body: { paddingLeft: theme.spacing.s, borderLeftWidth: 2 },
    tags: { flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.s },
  });
