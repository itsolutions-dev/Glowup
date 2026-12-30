import React, { useMemo, type ReactNode } from "react";
import { StyleSheet } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import IconButton from "./IconButton";
import Paper from "./Paper";
import Typography from "./Typography";
import { HStack, VStack } from "./Layout/Stack";
import type { MaterialCommunityIconsGlyphs } from "./types";
import type { ColorRole } from "./internal/colorRole";
import { useDefaultProps } from "../providers/ComponentDefaults";

/**
 * How a `PageHeader` is drawn: `"plain"` on the page, `"hero"` as a detail
 * page's elevation-2 card, `"card"` as a compact elevation-1 card.
 */
export type PageHeaderVariant = "plain" | "hero" | "card";

export interface PageHeaderProps {
  /**
   * The page's name, drawn `headlineSmall` in `primary`; in a `"card"`, the
   * same face at 20/28 in `onSurface`. Left out, no heading is drawn.
   */
  title?: string;
  /** A short caption above the title (`labelMedium`), such as the kind of record. */
  overline?: string;
  /** Drawn beside the title, usually a `StatusBadge`. */
  status?: ReactNode;
  /** Drawn after the title and the status: a row of `Chip` tags. */
  tags?: ReactNode;
  /** A line under the title: text is drawn `bodyMedium` in `onSurfaceVariant`; any other node (a rating, a link) is drawn as it is. */
  subtitle?: ReactNode;
  /** Drawn before the title block, usually an `Avatar`. */
  avatar?: ReactNode;
  /** Draws a back arrow before the title and calls this when it is pressed. */
  onBack?: () => void;
  /** Accessible name of the back arrow. Defaults to `"Back"`. */
  backLabel?: string;
  /** The glyph of the back control (`"chevron-left"` for a chevron). Defaults to `"arrow-left"`. */
  backIcon?: MaterialCommunityIconsGlyphs;
  /** The colour role of the back control. Defaults to the neutral standard look. */
  backColor?: ColorRole;
  /**
   * The title's colour role: `"primary"` or `"onSurface"`. Defaults to
   * `"primary"`, and `"onSurface"` in a `"card"`.
   */
  titleColor?: "primary" | "onSurface";
  /**
   * `"compact"` draws the title at 20/28, as a `"card"` does, in any variant.
   * Defaults to `"default"`: `headlineSmall` (24/32), 20/28 in a `"card"`.
   */
  titleSize?: "default" | "compact";
  /**
   * Where `status` and `tags` are drawn: `"title"` on the title's row, `"block"` after the whole
   * heading (title and subtitle), centred on it, so a tall tag does not stretch the title's row; the heading then takes no more room than its text, so they stay next to it.
   * Defaults to `"title"`.
   */
  statusPlacement?: "title" | "block";
  /** The page's actions, at the end of the title row. */
  actions?: ReactNode;
  /** A row below the title, such as filters or tabs. */
  toolbar?: ReactNode;
  /**
   * `"plain"` (default): no surface of its own. `"hero"`: a detail page's
   * hero, everything inside an elevation-2 `Paper`. `"card"`: a list page's
   * header, an elevation-1 `Paper` padded 12/16 with a 20 px title.
   */
  variant?: PageHeaderVariant;
  /** @deprecated Use `variant="hero"`. Ignored when `variant` is given. */
  hero?: boolean;
  testID?: string;
}

/**
 * The head of a page: an optional back arrow and avatar, the title with an
 * overline and a status beside it, the actions at the end of the row and a
 * toolbar below. `variant="hero"` puts it all in an elevation-2 `Paper`, as a
 * record's detail page opens; `variant="card"` in an elevation-1 `Paper`
 * padded 12/16, as a list page opens. Neither takes a gap below. `"plain"`
 * takes no outer padding but a gap of `m` below: put it in a `Page`, whose
 * padding is the inset of both the header and the content.
 */
const PageHeader = (rawProps: PageHeaderProps) => {
  const {
    title,
    overline,
    status,
    tags,
    subtitle,
    avatar,
    onBack,
    backLabel = "Back",
    backIcon = "arrow-left",
    backColor,
    titleColor,
    titleSize = "default",
    statusPlacement = "title",
    actions,
    toolbar,
    variant: variantProp,
    hero = false,
    testID,
  } = useDefaultProps("PageHeader", rawProps);
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const variant = variantProp ?? (hero ? "hero" : "plain");
  const card = variant === "card";
  const beside = statusPlacement === "block";

  const content = (
    <>
      <HStack spacing="m" align="center" wrap>
        <HStack spacing="m" align="center" style={styles.lead}>
          {onBack && (
            <IconButton
              icon={backIcon}
              color={backColor}
              accessibilityLabel={backLabel}
              onClick={onBack}
            />
          )}
          {avatar}
          <VStack
            spacing="xs"
            style={[styles.heading, beside && styles.headingFit]}
          >
            {overline ? (
              <Typography variant="labelMedium" color="onSurfaceVariant">
                {overline}
              </Typography>
            ) : null}
            {title || (!beside && (status || tags)) ? (
              <HStack spacing="s" align="center" wrap>
                {title ? (
                  <Typography
                    variant="headlineSmall"
                    color={titleColor ?? (card ? "onSurface" : "primary")}
                    accessibilityRole="header"
                    testID="page-title"
                    nowrap
                    style={[
                      styles.title,
                      (card || titleSize === "compact") && styles.cardTitle,
                    ]}
                  >
                    {title}
                  </Typography>
                ) : null}
                {!beside && status}
                {!beside && tags}
              </HStack>
            ) : null}
            {typeof subtitle === "string" || typeof subtitle === "number" ? (
              <Typography variant="bodyMedium" color="onSurfaceVariant">
                {subtitle}
              </Typography>
            ) : (
              subtitle
            )}
          </VStack>
          {beside && (status || tags) ? (
            <HStack spacing="s" align="center">
              {status}
              {tags}
            </HStack>
          ) : null}
        </HStack>
        {actions != null && (
          <HStack
            spacing="s"
            align="center"
            justify="flex-end"
            wrap
            style={styles.actions}
          >
            {actions}
          </HStack>
        )}
      </HStack>
      {toolbar}
    </>
  );

  if (variant === "hero" || card) {
    return (
      <Paper
        elevation={card ? 1 : 2}
        testID={testID}
        style={card ? styles.card : styles.band}
      >
        <VStack spacing="s">{content}</VStack>
      </Paper>
    );
  }

  return (
    <VStack spacing="s" testID={testID} style={styles.plain}>
      {content}
    </VStack>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    // The hero is a card of its own, so it pads itself.
    band: {
      paddingHorizontal: theme.spacing.l,
      paddingVertical: theme.spacing.m,
    },
    // The card is a list page's compact header: 12 above and below, 16 aside.
    card: {
      paddingHorizontal: theme.spacing.m,
      paddingVertical: theme.spacing.s + theme.spacing.xs,
    },
    // The headline's face (bold where the palette's headline is) at 20/28.
    cardTitle: { fontSize: 20, lineHeight: 28 },
    // Without `hero` the Page's padding is the inset: only the gap to the
    // content below belongs to the header.
    plain: { paddingBottom: theme.spacing.m },
    // At its natural width it shares the row with the actions; when both no
    // longer fit the actions wrap below, and alone on its line it gives way.
    lead: { flexGrow: 1, flexShrink: 1, flexBasis: "auto", minWidth: 0 },
    heading: { flexGrow: 1, flexShrink: 1, minWidth: 0 },
    // With the status drawn after it, the heading keeps to its text so the status sits next to it.
    headingFit: { flexGrow: 0 },
    // One line, ellipsized like AppBar's title, rather than overflowing with a long word.
    title: { flexShrink: 1, minWidth: 0 },
    // At the end of the title row, or of their own line once wrapped.
    actions: { flexGrow: 1 },
  });

export default PageHeader;
