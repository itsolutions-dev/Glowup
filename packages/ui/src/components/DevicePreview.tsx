import { useMemo, type ReactNode } from "react";
import { ScrollView, StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Glyph from "./Glyph";
import Typography from "./Typography";
import type { MaterialCommunityIconsGlyphs } from "./types";

/**
 * The large preset, in px: a handset or a window that is the pane's own, drawn
 * as a full-size mock of the device. Proportions come as flex weights.
 */
const LARGE = {
  radius: 73,
  inset: 48,
  innerRadius: 25,
  innerPadding: 16,
  bubblePadding: 16,
  bubbleOuter: 24,
  bubbleGap: 18,
  camera: 20,
  speakerWidth: 150,
  speakerHeight: 10,
  dot: 20,
  dotGap: 12,
  barShare: 15,
  windowBarShare: 10,
  pageMaxWidth: 600,
  titleIcon: 40,
  headingSize: 20,
  bodySize: 16,
  bodyLine: 24,
  nameSize: 34,
} as const;

export interface DevicePreviewProps {
  /** `"phone"`: a handset with the message as a bubble. `"desktop"`: a window with the page in it. */
  kind: "phone" | "desktop";
  /**
   * What the device shows. In the phone it is the text of the bubble (a string
   * is drawn in the bubble's type); in the window it is the page, as any node.
   */
  children: ReactNode;
  /** The bubble's heading on a phone («Preview»), the window's title bar (the subject) on a desktop. */
  title?: string;
  /** The device's height, in px. The content scrolls inside it. Defaults to 480 for a phone, 400 for a window; with `size="large"` it fills the room it is given. */
  height?: number;
  /**
   * `"large"` draws the device as the pane's own: white and raised, rounded
   * at 73 px (a handset cut by the lower edge of its pane), with the status
   * bar, the bubble and the title in larger type, and the page of a window at
   * most 600 px wide. It takes the width and height its parent gives. Defaults
   * to `"default"`.
   */
  size?: "default" | "large";
  /** A glyph before the window's `title`, with `size="large"`. */
  titleIcon?: MaterialCommunityIconsGlyphs;
  style?: ViewStyle;
  testID?: string;
}

/**
 * A frame to look at a message in before it is sent: a handset whose screen
 * holds the SMS as a bubble on the right, or a window with its three dots and
 * a title bar over the page (an email). It draws no content of its own.
 */
const DevicePreview = ({
  kind,
  children,
  title,
  height,
  size = "default",
  titleIcon,
  style,
  testID,
}: DevicePreviewProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const phone = kind === "phone";

  if (size === "large") {
    const shadow = theme.components.paper.shadow[3];
    return (
      <View
        testID={testID}
        style={[
          styles.largeFrame,
          phone ? styles.largePhone : styles.largeWindow,
          height != null ? { height } : styles.largeFill,
          shadow && shadow !== "none"
            ? ({ boxShadow: shadow } as ViewStyle)
            : null,
          style,
        ]}
      >
        {phone ? (
          <View style={[styles.largeBar, { flex: LARGE.barShare }]}>
            <View style={styles.largeCamera} />
            <View style={styles.largeSpeaker} />
          </View>
        ) : (
          <View style={[styles.largeBar, styles.largeTitleBar]}>
            <View style={styles.largeDots}>
              {(["error", "warning", "success"] as const).map((role) => (
                <View
                  key={role}
                  style={[
                    styles.largeDot,
                    { backgroundColor: theme.colors[role] },
                  ]}
                />
              ))}
            </View>
            <View style={styles.largeName}>
              {!!titleIcon && (
                <Glyph
                  name={titleIcon}
                  size={LARGE.titleIcon}
                  color={theme.colors.onSurfaceVariant}
                />
              )}
              <Typography
                variant="headlineMedium"
                color="onSurfaceVariant"
                nowrap
                style={{
                  fontSize: LARGE.nameSize,
                  fontFamily: theme.typography.bodyLarge.fontFamily,
                  fontWeight: theme.typography.bodyLarge.fontWeight,
                  flexShrink: 1,
                  minWidth: 0,
                }}
              >
                {title}
              </Typography>
            </View>
            <View style={styles.largeDots} />
          </View>
        )}
        {phone ? (
          <View style={styles.largeScreen}>
            <View style={styles.largeBubbleRow}>
              <View
                style={styles.largeBubble}
                testID={testID && `${testID}-bubble`}
              >
                {!!title && (
                  <Typography
                    variant="titleSmall"
                    color="onPrimary"
                    style={{ fontSize: LARGE.headingSize, lineHeight: 28 }}
                  >
                    {title}
                  </Typography>
                )}
                <ScrollView>
                  {typeof children === "string" ? (
                    <Typography
                      variant="bodyLarge"
                      color="onPrimary"
                      style={{
                        fontSize: LARGE.bodySize,
                        lineHeight: LARGE.bodyLine,
                      }}
                    >
                      {children}
                    </Typography>
                  ) : (
                    children
                  )}
                </ScrollView>
              </View>
            </View>
          </View>
        ) : (
          <View style={styles.largePage}>
            <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
              {children}
            </ScrollView>
          </View>
        )}
      </View>
    );
  }

  return (
    <View
      testID={testID}
      style={[
        styles.frame,
        phone ? styles.phone : styles.window,
        { height: height ?? theme.spacing.xl * (phone ? 15 : 12.5) },
        style,
      ]}
    >
      {phone ? (
        <View style={styles.statusBar}>
          <View style={styles.camera} />
          <View style={styles.speaker} />
        </View>
      ) : (
        <View style={styles.titleBar}>
          <View style={styles.dots}>
            <View
              style={[styles.dot, { backgroundColor: theme.colors.error }]}
            />
            <View
              style={[styles.dot, { backgroundColor: theme.colors.warning }]}
            />
            <View
              style={[styles.dot, { backgroundColor: theme.colors.success }]}
            />
          </View>
          <Typography
            variant="titleMedium"
            color="onSurfaceVariant"
            nowrap
            style={styles.title}
          >
            {title}
          </Typography>
          <View style={styles.dots} />
        </View>
      )}
      <View style={styles.screen}>
        {phone ? (
          <View style={styles.bubbleRow}>
            <View style={styles.bubble} testID={testID && `${testID}-bubble`}>
              {!!title && (
                <Typography variant="titleSmall" color="onPrimary">
                  {title}
                </Typography>
              )}
              <ScrollView>
                {typeof children === "string" ? (
                  <Typography variant="bodyMedium" color="onPrimary">
                    {children}
                  </Typography>
                ) : (
                  children
                )}
              </ScrollView>
            </View>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.page}>
            {children}
          </ScrollView>
        )}
      </View>
    </View>
  );
};

export default DevicePreview;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    frame: {
      backgroundColor: theme.colors.surfaceContainerHighest,
      overflow: "hidden",
    },
    phone: {
      alignSelf: "center",
      width: theme.spacing.xl * 9,
      borderRadius: theme.shape.extraLarge,
      paddingTop: theme.spacing.s,
    },
    window: {
      alignSelf: "stretch",
      borderRadius: theme.shape.large,
    },
    statusBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.m,
      height: theme.spacing.xl,
    },
    camera: {
      width: theme.spacing.m,
      height: theme.spacing.m,
      borderRadius: theme.spacing.s,
      backgroundColor: theme.colors.outlineVariant,
    },
    speaker: {
      width: theme.spacing.xl * 4,
      height: theme.spacing.s,
      borderRadius: theme.spacing.s,
      backgroundColor: theme.colors.outlineVariant,
    },
    titleBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: theme.spacing.m,
      paddingHorizontal: theme.spacing.m,
      height: theme.spacing.xl + theme.spacing.m,
    },
    dots: {
      flexDirection: "row",
      gap: theme.spacing.s,
      flex: 1,
      minWidth: theme.spacing.m * 3 + theme.spacing.s * 2,
    },
    dot: {
      width: theme.spacing.m,
      height: theme.spacing.m,
      borderRadius: theme.spacing.s,
    },
    title: { flexShrink: 1, minWidth: 0, textAlign: "center" },
    screen: {
      flex: 1,
      minHeight: 0,
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: theme.shape.large,
      borderTopRightRadius: theme.shape.large,
    },
    bubbleRow: {
      flex: 1,
      justifyContent: "flex-end",
      alignItems: "flex-end",
      padding: theme.spacing.l,
    },
    bubble: {
      alignSelf: "stretch",
      maxHeight: "100%",
      gap: theme.spacing.s,
      padding: theme.spacing.m,
      backgroundColor: theme.colors.primary,
      borderTopLeftRadius: theme.shape.large,
      borderTopRightRadius: theme.shape.large,
      borderBottomLeftRadius: theme.shape.large,
      borderBottomRightRadius: 0,
    },
    page: { padding: theme.spacing.m },
    largeFrame: {
      alignSelf: "stretch",
      backgroundColor: theme.colors.surface,
      overflow: "hidden",
      paddingHorizontal: LARGE.inset,
    },
    largeFill: { flex: 1, minHeight: 0 },
    largePhone: {
      borderTopLeftRadius: LARGE.radius,
      borderTopRightRadius: LARGE.radius,
    },
    largeWindow: { borderRadius: LARGE.radius, paddingBottom: LARGE.inset },
    largeBar: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.m,
    },
    largeTitleBar: {
      flex: LARGE.windowBarShare,
      justifyContent: "space-between",
    },
    largeCamera: {
      width: LARGE.camera,
      height: LARGE.camera,
      borderRadius: LARGE.camera,
      backgroundColor: theme.colors.outlineVariant,
    },
    largeSpeaker: {
      width: LARGE.speakerWidth,
      height: LARGE.speakerHeight,
      borderRadius: LARGE.speakerHeight,
      backgroundColor: theme.colors.outlineVariant,
    },
    largeDots: { flexDirection: "row", gap: LARGE.dotGap, width: "33%" },
    largeDot: {
      width: LARGE.dot,
      height: LARGE.dot,
      borderRadius: LARGE.dot,
    },
    largeName: {
      flex: 1,
      minWidth: 0,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: LARGE.dotGap,
      overflow: "hidden",
    },
    largeScreen: {
      flex: 100 - LARGE.barShare,
      minHeight: 0,
      padding: LARGE.innerPadding,
      backgroundColor: theme.colors.surface,
      borderTopLeftRadius: LARGE.innerRadius,
      borderTopRightRadius: LARGE.innerRadius,
    },
    largeBubbleRow: {
      flex: 1,
      justifyContent: "flex-end",
      padding: LARGE.bubbleOuter,
    },
    largeBubble: {
      flex: 1,
      gap: LARGE.bubbleGap,
      padding: LARGE.bubblePadding,
      backgroundColor: theme.colors.primary,
      borderTopLeftRadius: LARGE.innerRadius,
      borderTopRightRadius: LARGE.innerRadius,
      borderBottomLeftRadius: LARGE.innerRadius,
      borderBottomRightRadius: 0,
    },
    largePage: {
      flex: 100 - LARGE.windowBarShare,
      minHeight: 0,
      width: "100%",
      maxWidth: LARGE.pageMaxWidth,
      alignSelf: "center",
      backgroundColor: theme.colors.surface,
      borderRadius: LARGE.innerRadius,
      overflow: "hidden",
    },
  });
