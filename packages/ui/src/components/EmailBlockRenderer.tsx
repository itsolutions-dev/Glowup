import { useMemo } from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Button from "./Button";
import Glyph from "./Glyph";
import Image from "./Image";
import Typography from "./Typography";
import { splitTokens, type TextToken } from "./TokenTextEditor.shared";

/** One block of an email or landing page. */
export type EmailBlock =
  /** A picture; with no `source` a placeholder that names it by `alt`. */
  | { type: "img"; alt: string; source?: ImageSourcePropType }
  | { type: "title"; content: string }
  /** Text; a `{Entity.Key}` in it is drawn as a pill. */
  | { type: "paragraph"; content: string }
  | { type: "button"; text: string; onPress?: () => void }
  /** A bordered box with a heading, a text and a button of its own. */
  | { type: "container"; title?: string; content?: string; button?: string };

export interface EmailBlockRendererProps {
  /** The blocks in order, top to bottom; an array is a row of blocks side by side. */
  blocks: (EmailBlock | EmailBlock[])[];
  /** The variables, for the labels of their pills; an unknown key is drawn as it is. */
  tokens?: TextToken[];
  /**
   * `"page"` draws the blocks as a mail client lays the page out: rows with
   * 4% of the width around them, a title at 32, text at 16 on a 1.7 line, a
   * button as a pill, a container as a plain column (no box), a picture as a
   * 1.5 placeholder, a variable as a grey pill with a round cross. Defaults to
   * `"card"`, the compact preview.
   */
  look?: "card" | "page";
  style?: ViewStyle;
  testID?: string;
}

const EmailBlockRenderer = ({
  blocks,
  tokens = [],
  look = "card",
  style,
  testID,
}: EmailBlockRendererProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const labelOf = useMemo(
    () => new Map(tokens.map((token) => [token.key, token.label])),
    [tokens],
  );

  // The text, with a pill where a variable goes.
  const text = (content: string, variant: "bodyMedium" | "bodySmall") => (
    <Typography variant={variant}>
      {splitTokens(content).map((segment, index) =>
        segment.kind === "text" ? (
          segment.text
        ) : (
          <Text key={index} style={styles.pill}>
            {` ${labelOf.get(segment.key) ?? segment.key} `}
          </Text>
        ),
      )}
    </Typography>
  );

  const block = (item: EmailBlock, index: number) => {
    switch (item.type) {
      case "img":
        return item.source ? (
          <Image
            key={index}
            source={item.source}
            alt={item.alt}
            ratio={16 / 9}
            radius="small"
          />
        ) : (
          <View key={index} style={styles.placeholder}>
            <Glyph
              name="image-outline"
              size={theme.iconSize.large}
              color={theme.colors.outline}
            />
            <Typography variant="labelSmall" color="onSurfaceVariant">
              {item.alt}
            </Typography>
          </View>
        );
      case "title":
        return (
          <Typography key={index} variant="headlineSmall">
            {item.content}
          </Typography>
        );
      case "paragraph":
        return <View key={index}>{text(item.content, "bodyMedium")}</View>;
      case "button":
        return (
          <Button key={index} onClick={item.onPress}>
            {item.text}
          </Button>
        );
      case "container":
        return (
          <View key={index} style={styles.container}>
            {!!item.title && (
              <Typography variant="titleMedium">{item.title}</Typography>
            )}
            {!!item.content && text(item.content, "bodyMedium")}
            {!!item.button && <Button variant="outlined">{item.button}</Button>}
          </View>
        );
    }
  };

  if (look === "page") {
    const pageText = (
      content: string,
      size: number,
      line: number,
      extra?: TextStyle,
    ) => (
      <Typography
        variant="bodyLarge"
        style={[{ fontSize: size, lineHeight: size * line }, extra]}
      >
        {splitTokens(content).map((segment, index) =>
          segment.kind === "text" ? (
            segment.text
          ) : (
            <View
              key={index}
              style={
                [
                  styles.chip,
                  Platform.OS === "web" && styles.chipInline,
                ] as ViewStyle[]
              }
            >
              <Text style={styles.chipName} numberOfLines={1}>
                {labelOf.get(segment.key) ?? segment.key}
              </Text>
              <View style={styles.chipCross}>
                <Text style={styles.chipCrossMark}>×</Text>
              </View>
            </View>
          ),
        )}
      </Typography>
    );
    const pill = (text: string, key: number, onPress?: () => void) => {
      const face = (
        <View style={styles.pageButton}>
          <Typography
            variant="labelLarge"
            color="onPrimary"
            style={styles.pageButtonText}
          >
            {text}
          </Typography>
        </View>
      );
      return onPress ? (
        <Pressable key={key} accessibilityRole="button" onPress={onPress}>
          {face}
        </Pressable>
      ) : (
        <View key={key}>{face}</View>
      );
    };
    const cell = (item: EmailBlock, index: number) => {
      switch (item.type) {
        case "img":
          return (
            <View key={index} style={styles.pageImageCell}>
              <View style={styles.pageImage}>
                <Glyph
                  name="image-outline"
                  size={theme.iconSize.xlarge}
                  color={theme.colors.outline}
                />
                <Typography variant="bodySmall" color="outline">
                  {item.alt}
                </Typography>
              </View>
            </View>
          );
        case "title":
          return (
            <View key={index} style={styles.pageCell}>
              <Typography
                variant="headlineLarge"
                style={{
                  fontFamily: theme.typography.bodyLarge.fontFamily,
                  fontWeight: theme.typography.bodyLarge.fontWeight,
                  lineHeight:
                    (theme.typography.headlineLarge.fontSize ?? 16) * 1.2,
                }}
              >
                {item.content}
              </Typography>
            </View>
          );
        case "paragraph":
          return (
            <View key={index} style={styles.pageCell}>
              {pageText(
                item.content,
                theme.typography.bodyLarge.fontSize ?? 16,
                1.7,
              )}
            </View>
          );
        case "button":
          return (
            <View key={index} style={styles.pageButtonCell}>
              {pill(item.text, index, item.onPress)}
            </View>
          );
        case "container":
          return (
            <View key={index} style={styles.pageCell}>
              {!!item.title && (
                <Typography
                  variant="titleLarge"
                  style={{
                    fontWeight: "500",
                    fontSize: theme.typography.titleLarge.fontSize ?? 16,
                    lineHeight:
                      (theme.typography.titleLarge.fontSize ?? 16) * 1.3,
                  }}
                >
                  {item.title}
                </Typography>
              )}
              {!!item.content && (
                <View style={{ paddingTop: theme.spacing.s - 2 }}>
                  {pageText(
                    item.content,
                    (theme.typography.bodyLarge.fontSize ?? 16) - 1,
                    1.6,
                  )}
                </View>
              )}
              {!!item.button && (
                <View
                  style={{
                    paddingTop: theme.spacing.m - theme.spacing.xs,
                    alignItems: "flex-start",
                  }}
                >
                  {pill(item.button, 0)}
                </View>
              )}
            </View>
          );
      }
    };
    return (
      <View testID={testID} style={[styles.pageRoot, style]}>
        {blocks.map((row, index) =>
          Array.isArray(row) ? (
            <View key={index} style={styles.pageRow}>
              {row.map((item, at) => cell(item, at))}
            </View>
          ) : (
            cell(row, index)
          ),
        )}
      </View>
    );
  }

  return (
    <View testID={testID} style={[styles.root, style]}>
      {blocks.map((row, index) =>
        Array.isArray(row) ? (
          <View key={index} style={styles.row}>
            {row.map((item, at) => (
              <View
                key={at}
                style={item.type === "button" ? undefined : styles.cell}
              >
                {block(item, at)}
              </View>
            ))}
          </View>
        ) : (
          block(row, index)
        ),
      )}
    </View>
  );
};

export default EmailBlockRenderer;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    root: { gap: theme.spacing.m },
    row: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "flex-start",
      gap: theme.spacing.m,
    },
    cell: { flex: 1, minWidth: theme.spacing.xl * 5 },
    placeholder: {
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.xs,
      aspectRatio: 16 / 9,
      borderRadius: theme.shape.small,
      backgroundColor: theme.colors.surfaceContainerHigh,
    },
    container: {
      gap: theme.spacing.s,
      padding: theme.spacing.m,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      borderRadius: theme.shape.medium,
      alignItems: "flex-start",
    },
    pageRoot: { alignSelf: "stretch" },
    pageRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.m,
      padding: "4%",
    },
    pageCell: { flexGrow: 1, minWidth: 0, padding: "4%" },
    pageImageCell: {
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: "40%",
      minWidth: 0,
    },
    pageImage: {
      alignItems: "center",
      justifyContent: "center",
      gap: theme.spacing.xs + theme.spacing.xs / 2,
      width: "100%",
      aspectRatio: 1.5,
      backgroundColor: theme.colors.surfaceContainerHigh,
    },
    pageButtonCell: { padding: "2%" },
    pageButton: {
      minWidth: theme.spacing.xl * 2,
      paddingVertical: theme.spacing.s + theme.spacing.xs / 2,
      paddingHorizontal: theme.spacing.m + theme.spacing.xs,
      borderRadius: theme.shape.extraLarge,
      alignItems: "center",
      backgroundColor: theme.colors.primary,
    },
    pageButtonText: {
      fontSize: theme.typography.bodyLarge.fontSize ?? 16,
      lineHeight: (theme.typography.bodyLarge.fontSize ?? 16) * 1.75,
      letterSpacing: (theme.typography.bodyLarge.fontSize ?? 16) * 0.045,
      textTransform: "uppercase",
    },
    chip: {
      flexDirection: "row",
      alignItems: "center",
      minWidth: theme.spacing.xl * 3 + theme.spacing.m - 2,
      margin: theme.spacing.s * 0.75,
      padding: theme.spacing.s,
      borderRadius: theme.shape.extraLarge,
      backgroundColor: theme.colors.outlineVariant,
    },
    chipInline: { display: "inline-flex" } as unknown as ViewStyle,
    chipName: {
      flexGrow: 1,
      flexShrink: 1,
      color: theme.colors.onSurface,
      fontSize: theme.typography.bodyLarge.fontSize ?? 16,
    },
    chipCross: {
      alignItems: "center",
      justifyContent: "center",
      marginLeft: theme.spacing.s + theme.spacing.xs / 2,
      width: (theme.typography.bodyLarge.fontSize ?? 16) * 1.2,
      height: (theme.typography.bodyLarge.fontSize ?? 16) * 1.2,
      borderRadius: theme.typography.bodyLarge.fontSize ?? 16,
      backgroundColor: theme.colors.outline,
    },
    chipCrossMark: {
      color: theme.colors.surface,
      fontWeight: "bold",
      fontSize: theme.typography.bodyLarge.fontSize ?? 16,
      lineHeight: (theme.typography.bodyLarge.fontSize ?? 16) * 1.2,
    },
    pill: {
      backgroundColor: theme.colors.primaryContainer,
      color: theme.colors.onPrimaryContainer,
      ...theme.typography.labelLarge,
    },
  });
