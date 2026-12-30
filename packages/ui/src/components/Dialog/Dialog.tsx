import React, { useCallback, useContext, useId, useMemo, useRef } from "react";
import {
  Animated,
  Modal as NativeModal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { rgba } from "polished";
import { SafeAreaInsetsContext } from "react-native-safe-area-context";
import { useTheme, Theme, getGlowStyles } from "../../providers/ThemeProvider";
import { ToastLayer } from "../internal/ToastLayer";
import KeyboardFrame from "../internal/KeyboardFrame";
import Portal from "../Portal";
import { useOverlayTransition } from "../internal/useOverlayTransition";

import Button from "../Button";
import Form from "../Form";
import Icon, { IconSource } from "../Icon";
import IconButton from "../IconButton";
import Title from "../Typography";
import type { MaterialCommunityIconsGlyphs } from "../types";
import { useDefaultProps } from "../../providers/ComponentDefaults";

const ignore = () => {};

/** Maximum dialog widths: the dialog is 85% of the window, up to this many px. */
const MAX_WIDTHS = {
  xs: 360,
  sm: 480,
  md: 560,
  lg: 800,
  xl: 1100,
} as const;

/** `width="full"`: the card spans the window inside the overlay's padding, and is as tall. */
const FULL = "full";

/** The size of the close control, which the title makes room for. */
const CLOSE_SIZE = 40;

export type DialogWidth = keyof typeof MAX_WIDTHS | typeof FULL;

/** Where a dialog is drawn: the middle of the window, or a card in its bottom end corner. */
export type DialogPosition = "center" | "bottomEnd";

/** The scrim behind a dialog: the theme's `scrim` role at 32% (`"normal"`), at 16%, or none. */
export type DialogScrim = "normal" | "light" | "none";

const SCRIM_OPACITY = { normal: 0.32, light: 0.16 } as const;

/** Style overrides for the parts of a `Dialog`, applied after its own styles. */
export interface DialogSlotStyles {
  /** The scrim behind the dialog (not drawn by `fullScreen`). */
  backdrop?: StyleProp<ViewStyle>;
  /** The layer that holds the card over the window, whose padding is the card's room from the window's edges (16 px; a corner card pinned 28 px off). */
  overlay?: StyleProp<ViewStyle>;
  /** The dialog card (the whole window in a `fullScreen` dialog). */
  container?: StyleProp<ViewStyle>;
  /** The header: hero icon, title and close control. */
  header?: StyleProp<ViewStyle>;
  /** The title text. */
  title?: StyleProp<TextStyle>;
  /** The body that holds the children. */
  content?: StyleProp<ViewStyle>;
  /** The row of `actions`. */
  actions?: StyleProp<ViewStyle>;
}

export interface DialogProps {
  children: React.ReactNode | string;
  title?: string;
  /**
   * A small line above the title: what the dialog is about (a record's name,
   * a step). Not drawn by `fullScreen`.
   */
  overline?: string;
  /**
   * A line under the title: text is drawn `bodyMedium` in `onSurfaceVariant`,
   * any other node as it is. Not drawn by `fullScreen`.
   */
  subtitle?: React.ReactNode;
  /** An element beside the title, on its row (a status chip); drawn with `compactHeader` only. */
  titleAccessory?: React.ReactNode;
  /**
   * Controls in the header, before the close icon (a menu, a toggle). The
   * title makes room for them. Not drawn by `fullScreen`.
   */
  headerActions?: React.ReactNode;
  /**
   * Where `headerActions` sit: `"end"` (the default) before the close icon, at the far end of the header;
   * `"start"` right after the title block, vertically centred on it, with the close icon still at the end
   * (a confidence chip and what matched, beside the title of a comparison).
   */
  headerActionsAlign?: "end" | "start";
  /** Hero glyph above the title (M3 dialog icon). Centres the header; with `compactHeader`, a glyph before the title. */
  icon?: IconSource;
  /**
   * How the dialog comes and goes, on the theme's motion tokens: `"fade"`
   * fades in and grows from 95%, `"slide"` slides up from the bottom edge,
   * `"none"` is instant. A `fullScreen` dialog always slides unless `"none"`.
   * Defaults to `"fade"`.
   */
  animationType?: "none" | "slide" | "fade";
  transparent?: boolean;
  /** Whether the dialog is on screen. */
  visible: boolean;
  /**
   * Asks the dialog to close: called by the close icon, a click on the
   * backdrop, Escape (web) and Android back. Without it the dialog has no
   * way to close itself, so `visible` stays up to the app.
   */
  onClose?: () => void;
  /** Accessible name of the close icon, and the label of the fallback close button. */
  closeText?: string;
  /**
   * The close icon in the header, shown while `onClose` is set: a glyph name,
   * your own element, or `false` to hide it. Hidden, a dialog without
   * `actions` falls back to a text button labelled `closeText`.
   * Defaults to `"close"`.
   */
  closeIcon?: MaterialCommunityIconsGlyphs | React.ReactElement | false;
  /**
   * Keeps Escape (web) and Android back from calling `onClose`. Turn it on
   * for a decision the user must not be able to skip. Defaults to `false`.
   */
  disableEscapeKeyDown?: boolean;
  /**
   * Keeps a click on the backdrop from calling `onClose`. Defaults to `false`.
   */
  disableBackdropClick?: boolean;
  /**
   * How wide the dialog may grow on a wide window: `"xs"` 360, `"sm"` 480,
   * `"md"` 560, `"lg"` 800, `"xl"` 1100. `"full"` fills the window inside the
   * overlay's 16 px padding, in width and in height (`height` still wins), for
   * a view that wants the whole page. Defaults to `"md"`. Ignored by
   * `fullScreen`.
   */
  width?: DialogWidth;
  /**
   * A compact, start-aligned header, as a form dialog of a dense app has it:
   * the overline in capitals (`labelSmall`, spaced), the title in
   * `titleSmall` on one line and the subtitle, all at the start instead of
   * centred; an `icon` sits before the title block instead of above it, at 20
   * px in `primary` (give an element to draw your own, a tinted disc). A dialog
   * with no close icon and no `actions` draws no fallback Close button: put the
   * close control in `headerActions`. Defaults to `false`: the centred
   * `headlineMedium` title.
   */
  compactHeader?: boolean;
  /**
   * `"start"` draws the icon (24 px, `primary`) and the title (`titleLarge`) on
   * one row at the start, with the overline and subtitle under them, a rule
   * under the header and another above the actions. Defaults to `"center"`, the
   * M3 header: the icon over a centred title.
   */
  headerAlign?: "center" | "start";
  /**
   * The size of the title with `compactHeader`: `"small"` is `titleSmall`,
   * `"medium"` `titleMedium` (16/24) and `"large"` `titleMedium`'s weight at
   * `headlineSmall`'s size (24/32). Ignored without `compactHeader`. Defaults to
   * `"small"`.
   */
  titleSize?: "small" | "medium" | "large";
  /**
   * The size of the overline with `compactHeader`: `"small"` is `labelSmall`, `"medium"`
   * `labelLarge` (14/20), for a header whose title is `"large"`. Ignored without
   * `compactHeader`. Defaults to `"small"`.
   */
  overlineSize?: "small" | "medium";
  /**
   * The rule under the header, with the room above it. `false` draws the header
   * as a band of the card with nothing under it (a card whose body follows
   * straight on). Ignored by `fullScreen`. Defaults to `true`.
   */
  headerRule?: boolean;
  /** A width limit in px, in place of `width`'s: `720` for a form of two columns. Ignored by `fullScreen`. */
  maxWidth?: number;
  /**
   * `"center"` (default) is the modal dialog. `"bottomEnd"` is a card
   * in the bottom end corner that is not modal: it is not a `Modal`, so it
   * traps no focus, and answers neither Escape nor Android back. It is drawn
   * in the `PortalHost` (inline, over its parent, without one). Ignored by
   * `fullScreen`.
   */
  position?: DialogPosition;
  /**
   * The layer behind the dialog. `"none"` draws none: with `position="bottomEnd"`
   * the page stays usable around the card. Defaults to `"normal"`. Ignored by
   * `fullScreen`.
   */
  scrim?: DialogScrim;
  /**
   * A fixed height for the dialog card, in px or as a percentage of the
   * window (`"60%"`). The body scrolls when the content is taller. The card
   * never grows past `maxHeight` (90% by default). Ignored by `fullScreen`.
   */
  height?: number | `${number}%`;
  /**
   * The most the card may grow, in px or as a percentage of the room inside
   * the overlay: a form that wants more of a short window than the default
   * 90% (`window height - 48`, a 24 px margin each side). Ignored by
   * `fullScreen`. Defaults to 90%.
   */
  maxHeight?: number | `${number}%`;
  /** Scrolls the body when the content is taller than the dialog. */
  scrollable?: boolean;
  /**
   * Wraps the body and the `actions` in a `Form`, so a `Button
   * type="submit"` in `actions` (or Enter in a field, on the web) calls
   * `onSubmit`. In a `fullScreen` dialog the header is inside it too.
   */
  form?: boolean;
  /** Called when the `form` is submitted. Only used with `form`. */
  onSubmit?: () => void;
  /**
   * Trailing action row. Replaces the single `closeText` button. In a
   * full-screen dialog it moves into the header, after the title.
   */
  actions?: React.ReactNode;
  /**
   * Actions on the start of the actions row, apart from `actions` at its
   * end: a destructive or secondary action ("Delete", "Reset"). Ignored by
   * `fullScreen`.
   */
  leadingActions?: React.ReactNode;
  /**
   * Draws a line above and below the body, to set a long, scrolling body apart
   * from the title and the actions. Ignored by `fullScreen`. Defaults to `false`.
   */
  dividers?: boolean;
  /**
   * The M3 full-screen dialog, for a form on a compact window: it fills the
   * window, with a close button, the title and `actions` in a header row and
   * a scrolling body. Defaults to `false`.
   */
  fullScreen?: boolean;
  /**
   * With `fullScreen`: `"primary"` draws the header as a bar in the primary
   * colour, the `icon` before the title, the title and the close icon in
   * `onPrimary`, and the close control at the end of the bar. Defaults to
   * `"surface"`, the plain header with the close control first.
   */
  headerTone?: "surface" | "primary";
  /**
   * With `fullScreen`: `"fill"` leaves the body unpadded and unscrolled, the
   * children filling the room under the header (an editor of panes that
   * scroll on their own). Defaults to `"scroll"`.
   */
  bodyLayout?: "scroll" | "fill";
  /**
   * The ARIA role of the card, for the web and for screen readers elsewhere.
   * `"alertdialog"` marks a dialog that interrupts to ask for an answer (see
   * `AlertDialog`); the title then names the card. Left out, the card has no
   * role of its own and react-native-web's modal supplies `dialog`.
   */
  role?: "dialog" | "alertdialog";
  /**
   * The `nativeID` of the element that describes the dialog (an alert's
   * message), set as `aria-describedby`. Only used with `role`.
   */
  describedBy?: string;
  /**
   * Web: where focus goes once the dialog is open. `"auto"` leaves it to the
   * modal's focus trap, which takes the first focusable element (the close
   * icon, or a field in the body). `"actions"` focuses the first control of
   * the `actions` row, so an alert starts on its least destructive button.
   * Ignored by `fullScreen`. Defaults to `"auto"`.
   */
  initialFocus?: "auto" | "actions";
  /** Style overrides for the parts of the dialog, merged after its own styles. */
  slotStyles?: DialogSlotStyles;
  /**
   * Root testID. The scrim gets `${testID}-scrim`, the close icon `${testID}-close`, the form `${testID}-form`,
   * the actions row `${testID}-actions`, the dividers `${testID}-divider-top` / `-bottom`.
   */
  testID?: string;
}

const NO_INSETS = { top: 0, bottom: 0, left: 0, right: 0 };

/** What can take focus inside the actions row on the web. */
const FOCUSABLE =
  'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

interface CloseControlProps {
  icon: MaterialCommunityIconsGlyphs | React.ReactElement;
  label: string;
  onClick: () => void;
  testID: string;
  style?: StyleProp<ViewStyle>;
}

/** The dialog's close control: an `IconButton`, or a bare press target around your own element. */
function CloseControl({
  icon,
  label,
  onClick,
  testID,
  style,
}: CloseControlProps) {
  if (typeof icon === "string") {
    return (
      <IconButton
        icon={icon}
        variant="standard"
        accessibilityLabel={label}
        onClick={onClick}
        testID={testID}
        style={style}
      />
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onClick}
      testID={testID}
      style={[closeStyles.custom, style]}
    >
      {icon}
    </Pressable>
  );
}

const closeStyles = StyleSheet.create({
  custom: {
    width: CLOSE_SIZE,
    height: CLOSE_SIZE,
    borderRadius: CLOSE_SIZE / 2,
    alignItems: "center",
    justifyContent: "center",
  },
});

function Dialog(rawProps: DialogProps) {
  const {
    children,
    title,
    overline,
    subtitle,
    titleAccessory,
    headerActions,
    headerActionsAlign = "end",
    icon,
    visible,
    animationType = "fade",
    transparent = true,
    onClose,
    closeText = "Close",
    closeIcon = "close",
    disableEscapeKeyDown = false,
    disableBackdropClick = false,
    width = "md",
    compactHeader = false,
    titleSize = "small",
    overlineSize = "small",
    headerRule = true,
    maxWidth,
    position = "center",
    scrim = "normal",
    height,
    maxHeight,
    scrollable = false,
    form = false,
    onSubmit,
    actions,
    leadingActions,
    dividers = false,
    fullScreen = false,
    headerTone = "surface",
    bodyLayout = "scroll",
    role,
    describedBy,
    initialFocus = "auto",
    slotStyles,
    headerAlign = "center",
    testID = "dialog",
  } = useDefaultProps("Dialog", rawProps);
  const startHeader = headerAlign === "start";
  // Either way the header sits at the start, its icon on the title's row.
  const atStart = startHeader || compactHeader;
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const titleId = useId();
  const actionsRef = useRef<View>(null);
  const transition = useOverlayTransition(visible, animationType !== "none");
  // A full-screen dialog has no card to grow, so it slides instead.
  const motion =
    fullScreen && animationType === "fade" ? "slide" : animationType;
  const rootMotion =
    motion === "fade"
      ? { opacity: transition.opacity }
      : motion === "slide"
        ? { transform: [{ translateY: transition.translateY }] }
        : null;

  // The modal calls this once it is on screen, before its focus trap looks for
  // something to focus: focus already inside the dialog is left where it is.
  const focusActions = useCallback(() => {
    if (Platform.OS !== "web") return;
    const row = actionsRef.current as unknown as HTMLElement | null;
    row?.querySelector?.<HTMLElement>(FOCUSABLE)?.focus();
  }, []);

  const roleProps = role && {
    role,
    "aria-labelledby": title ? titleId : undefined,
    "aria-describedby": describedBy,
  };
  const titleProps = role ? { nativeID: titleId } : undefined;

  // Read without requiring a SafeAreaProvider: only the full-screen dialog
  // uses the insets, and a plain dialog must keep working without one.
  const insets = useContext(SafeAreaInsetsContext) ?? NO_INSETS;

  // `onRequestClose` is Android back and, on the web, Escape: react-native-web's
  // Modal calls it for the topmost modal only. A key listener of our own would
  // call `onClose` twice and close every dialog of a stack at once.
  // A leaving dialog has already been closed: it must not report it twice.
  const onEscape = disableEscapeKeyDown
    ? undefined
    : transition.closing
      ? ignore
      : onClose;

  const closable = !!onClose && closeIcon !== false;
  const closeControl = (style?: StyleProp<ViewStyle>) =>
    closable ? (
      <CloseControl
        icon={closeIcon}
        label={closeText}
        onClick={onClose}
        testID={`${testID}-close`}
        style={style}
      />
    ) : null;

  const content =
    typeof children === "string" ? (
      <Text style={styles.bodyText}>{children}</Text>
    ) : (
      children
    );

  if (fullScreen) {
    const bar = headerTone === "primary";
    const onBar = theme.colors.onPrimary;
    // On the bar the close control is the glyph in `onPrimary`, in the same 40 px circle.
    const barClose = () =>
      closable ? (
        <CloseControl
          icon={
            typeof closeIcon === "string" ? (
              <Icon source={closeIcon} size={24} color={onBar} />
            ) : (
              closeIcon
            )
          }
          label={closeText}
          onClick={onClose}
          testID={`${testID}-close`}
        />
      ) : null;
    const screen = (
      <>
        <View
          style={[
            styles.fullScreenHeader,
            bar && styles.fullScreenBar,
            slotStyles?.header,
          ]}
        >
          {!bar && closeControl()}
          {bar && !!icon && <Icon source={icon} size={24} color={onBar} />}
          <Title
            variant="titleLarge"
            numberOfLines={1}
            accessibilityRole="header"
            {...titleProps}
            style={[
              styles.fullScreenTitle,
              bar && styles.fullScreenBarTitle,
              slotStyles?.title,
            ]}
          >
            {title ?? ""}
          </Title>
          {actions}
          {bar && barClose()}
        </View>
        {bodyLayout === "fill" ? (
          <View style={[styles.fullScreenFill, slotStyles?.content]}>
            {content}
          </View>
        ) : (
          <ScrollView
            style={[styles.fullScreenScroll, slotStyles?.content]}
            contentContainerStyle={styles.fullScreenBody}
          >
            {content}
          </ScrollView>
        )}
      </>
    );

    return (
      <NativeModal
        animationType="none"
        transparent
        visible={transition.mounted}
        onRequestClose={onEscape}
      >
        <KeyboardFrame>
          <Animated.View
            testID={testID}
            pointerEvents={transition.closing ? "none" : "auto"}
            accessibilityViewIsModal
            {...roleProps}
            style={[
              styles.fullScreen,
              { paddingTop: insets.top, paddingBottom: insets.bottom },
              rootMotion,
              slotStyles?.container,
            ]}
          >
            {form ? (
              <Form
                onSubmit={onSubmit}
                style={styles.fullScreenForm}
                testID={`${testID}-form`}
              >
                {screen}
              </Form>
            ) : (
              screen
            )}
            <ToastLayer active={visible} />
          </Animated.View>
        </KeyboardFrame>
      </NativeModal>
    );
  }

  // A fixed height only makes sense with a body that can scroll inside it.
  const scrolls = scrollable || height != null;
  const bodyStyle = [
    styles.bodyContainer,
    scrolls && styles.bodyScroll,
    height != null && styles.bodyFill,
    slotStyles?.content,
  ];

  const footer =
    actions || leadingActions ? (
      <View
        // With leading actions, `initialFocus="actions"` must land on the
        // trailing group: a leading "Delete" is never where focus starts.
        ref={leadingActions ? undefined : actionsRef}
        testID={`${testID}-actions`}
        style={[
          styles.actions,
          !!leadingActions && styles.actionsSplit,
          slotStyles?.actions,
        ]}
      >
        {!!leadingActions && (
          <View style={styles.actionGroup}>{leadingActions}</View>
        )}
        {leadingActions ? (
          <View ref={actionsRef} style={styles.actionGroup}>
            {actions}
          </View>
        ) : (
          actions
        )}
      </View>
    ) : (
      // The text button stands in for the close icon, not next to it.
      !!onClose &&
      closeIcon === false &&
      !compactHeader && <Button onClick={onClose}>{closeText}</Button>
    );

  // A start header has its own rule under it, and always one above the actions.
  const ruled = (edge: "top" | "bottom") => {
    if (edge === "top") return dividers && !(startHeader && headerRule);
    return dividers || (startHeader && !!footer);
  };
  const divider = (edge: "top" | "bottom") =>
    ruled(edge) ? (
      <View testID={`${testID}-divider-${edge}`} style={styles.divider} />
    ) : null;

  const main = (
    <>
      {divider("top")}
      {scrolls ? (
        <ScrollView style={bodyStyle} contentContainerStyle={styles.scrollBody}>
          {content}
        </ScrollView>
      ) : (
        <View style={bodyStyle}>{content}</View>
      )}
      {divider("bottom")}
      {footer}
    </>
  );

  const corner = position === "bottomEnd";
  const hasCorner = closable || !!headerActions;
  const full = width === FULL;
  // The close icon over the end corner: the title keeps clear of it. With
  // `headerActions` the header is a row instead, so nothing overlaps.
  // A compact header sits at the start: only its end keeps clear of the close icon.
  const titleInset =
    !headerActions &&
    closable &&
    (atStart ? styles.titleInsetEnd : styles.titleInset);

  const scrimStyle = [
    StyleSheet.absoluteFill,
    styles.scrim,
    scrim === "light" && styles.scrimLight,
    slotStyles?.backdrop,
  ];
  // The scrim is a sibling *behind* the dialog, not its parent: as a
  // parent it would need a no-op press handler on the dialog to stop the
  // dismiss from firing through it. Hidden from assistive tech, which
  // should reach the dialog, not a full-screen button.
  const scrimLayer =
    scrim === "none" ? null : disableBackdropClick || !onClose ? (
      // A scrim that does nothing is not a control: as a Pressable it
      // took focus on a click (and was the focus trap's first stop),
      // which left Escape and the keyboard on an inert full-screen layer.
      <View
        testID={`${testID}-scrim`}
        style={scrimStyle}
        importantForAccessibility="no"
        accessibilityElementsHidden
      />
    ) : (
      <Pressable
        testID={`${testID}-scrim`}
        style={scrimStyle}
        onPress={onClose}
        importantForAccessibility="no"
        accessibilityElementsHidden
      />
    );

  const startIcon = atStart && !!icon;
  const titleText = !!title && (
    <Title
      variant={
        compactHeader
          ? "titleSmall"
          : startHeader
            ? "titleLarge"
            : "headlineMedium"
      }
      accessibilityRole="header"
      {...titleProps}
      numberOfLines={compactHeader ? 1 : undefined}
      style={[
        styles.modalTitleText,
        startHeader && styles.titleStart,
        compactHeader && styles.titleCompact,
        compactHeader &&
          titleSize !== "small" &&
          styles[
            titleSize === "large" ? "titleCompactLarge" : "titleCompactMedium"
          ],
        !!titleAccessory && styles.titleShrink,
        titleInset,
        slotStyles?.title,
      ]}
    >
      {title}
    </Title>
  );
  const titleBlock = (
    <>
      {!!overline && (
        <Text
          style={[
            styles.overline,
            startHeader && styles.startAligned,
            compactHeader && styles.overlineCompact,
            compactHeader &&
              overlineSize === "medium" &&
              styles.overlineCompactMedium,
            titleInset,
          ]}
        >
          {compactHeader ? overline.toLocaleUpperCase() : overline}
        </Text>
      )}
      {!!title &&
        (compactHeader && titleAccessory ? (
          <View style={styles.titleWithAccessory}>
            {titleText}
            {titleAccessory}
          </View>
        ) : (
          titleText
        ))}
      {typeof subtitle === "string" || typeof subtitle === "number" ? (
        <Text
          style={[styles.subtitle, atStart && styles.startAligned, titleInset]}
        >
          {subtitle}
        </Text>
      ) : (
        subtitle
      )}
    </>
  );

  // A compact header puts its icon before the title block, in the one row.
  const heading = startIcon ? (
    <View style={styles.startIconRow}>
      <Icon
        source={icon}
        size={compactHeader ? 20 : 24}
        color={theme.colors.primary}
      />
      <View
        style={
          headerActions && headerActionsAlign === "start"
            ? styles.titleMainFit
            : styles.titleMain
        }
      >
        {titleBlock}
      </View>
    </View>
  ) : (
    titleBlock
  );

  const card = (
    <Animated.View
      accessibilityViewIsModal={!corner}
      {...roleProps}
      style={[
        styles.modalContent,
        full
          ? styles.cardFull
          : {
              maxWidth:
                maxWidth ?? MAX_WIDTHS[width as keyof typeof MAX_WIDTHS],
            },
        (height != null || full) && { height: height ?? "100%" },
        maxHeight != null && !full && { maxHeight },
        getGlowStyles(theme, true),
        motion === "fade" && { transform: [{ scale: transition.scale }] },
        slotStyles?.container,
      ]}
    >
      {(!!icon || !!title || !!overline || !!subtitle || hasCorner) && (
        <View
          style={[
            styles.header,
            hasCorner && styles.headerClosable,
            slotStyles?.header,
          ]}
        >
          {!headerActions && closeControl(styles.closeCorner)}

          {!!icon && !atStart && (
            <View style={styles.iconRow}>
              <Icon source={icon} size={24} color={theme.colors.secondary} />
            </View>
          )}

          {headerActions ? (
            <View
              style={[
                styles.modalTitleContainer,
                !headerRule && styles.noHeaderRule,
                styles.titleRow,
              ]}
            >
              <View
                style={[
                  styles.titleMain,
                  headerActionsAlign === "start" && styles.titleMainFit,
                ]}
              >
                {heading}
              </View>
              {headerActionsAlign === "start" && (
                <>
                  <View style={styles.titleAfter}>{headerActions}</View>
                  <View style={styles.titleGap} />
                </>
              )}
              <View style={styles.titleEnd}>
                {headerActionsAlign !== "start" && headerActions}
                {closeControl()}
              </View>
            </View>
          ) : (
            (!!title || !!overline || !!subtitle) && (
              <View
                style={[
                  styles.modalTitleContainer,
                  !headerRule && styles.noHeaderRule,
                  atStart && closable && styles.headCentred,
                ]}
              >
                {heading}
              </View>
            )
          )}
        </View>
      )}

      {form ? (
        <Form
          onSubmit={onSubmit}
          style={[styles.form, height != null && styles.formFill]}
          testID={`${testID}-form`}
        >
          {main}
        </Form>
      ) : (
        main
      )}
    </Animated.View>
  );

  // Not a Modal: nothing traps focus or sits over the page but the scrim.
  if (corner) {
    return transition.mounted ? (
      <Portal>
        <Animated.View
          testID={testID}
          pointerEvents={transition.closing ? "none" : "box-none"}
          style={[
            styles.overlay,
            styles.overlayCorner,
            rootMotion,
            slotStyles?.overlay,
          ]}
        >
          {scrimLayer}
          {card}
        </Animated.View>
      </Portal>
    ) : null;
  }

  return (
    <NativeModal
      animationType="none"
      transparent={transparent}
      visible={transition.mounted}
      onRequestClose={onEscape}
      onShow={initialFocus === "actions" ? focusActions : undefined}
    >
      <KeyboardFrame>
        <Animated.View
          testID={testID}
          pointerEvents={transition.closing ? "none" : "auto"}
          style={[styles.overlay, rootMotion, slotStyles?.overlay]}
        >
          {scrimLayer}
          {card}
          <ToastLayer active={visible} />
        </Animated.View>
      </KeyboardFrame>
    </NativeModal>
  );
}

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    fullScreen: { flex: 1, backgroundColor: theme.colors.surface },
    fullScreenForm: { flex: 1 },
    fullScreenHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      minHeight: 56,
      paddingHorizontal: theme.spacing.xs,
    },
    fullScreenTitle: { flex: 1, paddingHorizontal: theme.spacing.s },
    // A bar in the primary colour: 16 above and below, 24 at the sides, the title in 500.
    fullScreenBar: {
      backgroundColor: theme.colors.primary,
      gap: theme.spacing.m,
      paddingVertical: theme.spacing.m,
      paddingHorizontal: theme.spacing.l,
    },
    fullScreenBarTitle: {
      paddingHorizontal: 0,
      color: theme.colors.onPrimary,
      fontWeight: "500",
    },
    fullScreenFill: { flex: 1, minHeight: 0 },
    fullScreenScroll: { flex: 1 },
    fullScreenBody: {
      paddingHorizontal: theme.spacing.l,
      paddingBottom: theme.spacing.l,
    },
    overlay: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      padding: theme.spacing.m,
    },
    scrim: {
      // The M3 `scrim` role at 32%, not a hardcoded rgba black.
      backgroundColor: rgba(theme.colors.scrim, SCRIM_OPACITY.normal),
    },
    scrimLight: {
      backgroundColor: rgba(theme.colors.scrim, SCRIM_OPACITY.light),
    },
    // The corner card: over the whole window, the page reachable around it.
    overlayCorner: {
      position: "absolute",
      top: 0,
      bottom: 0,
      start: 0,
      end: 0,
      justifyContent: "flex-end",
      alignItems: "flex-end",
    },
    // With `headerActions`: the title and the controls side by side.
    titleRow: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: theme.spacing.xs,
    },
    titleMain: { flex: 1, minWidth: 0 },
    titleMainFit: { flexGrow: 0, flexShrink: 1, flexBasis: "auto" },
    titleAfter: { alignSelf: "center", marginLeft: theme.spacing.s },
    titleGap: { flex: 1 },
    titleShrink: { flexShrink: 1 },
    titleWithAccessory: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
    },
    startIconRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
    },
    titleEnd: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    cardFull: { width: "100%", maxWidth: "100%", maxHeight: "100%" },
    startAligned: { textAlign: "left" },
    titleStart: { ...theme.typography.titleLarge, textAlign: "left" },
    titleCompact: { ...theme.typography.titleSmall, textAlign: "left" },
    titleCompactMedium: { ...theme.typography.titleMedium },
    titleCompactLarge: {
      ...theme.typography.titleMedium,
      fontSize: theme.typography.headlineSmall.fontSize,
      lineHeight: theme.typography.headlineSmall.lineHeight,
    },
    overlineCompact: {
      ...theme.typography.labelSmall,
      textAlign: "left",
      letterSpacing: 0.8,
    },
    overlineCompactMedium: {
      ...theme.typography.labelLarge,
      letterSpacing: 0.4,
    },
    subtitle: {
      ...theme.typography.bodyMedium,
      color: theme.colors.onSurfaceVariant,
      textAlign: "center",
    },
    modalContent: {
      width: "85%",
      maxWidth: 560,
      // Keeps a tall dialog on screen; the body scrolls when `scrollable`.
      maxHeight: "90%",
      backgroundColor: theme.colors.surfaceContainer,
      borderRadius: theme.components.dialog.radius,
      padding: theme.spacing.m,
      alignItems: "center",
      shadowColor: theme.colors.shadow,
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.25,
      shadowRadius: 4,
      elevation: 5,
    },
    header: {
      width: "100%",
      alignItems: "center",
    },
    // Room for the close control, which sits over the end corner.
    headerClosable: { minHeight: CLOSE_SIZE },
    closeCorner: { position: "absolute", top: 0, end: 0, zIndex: 1 },
    iconRow: {
      marginBottom: theme.spacing.s,
    },
    modalTitleContainer: {
      marginBottom: theme.spacing.s,
      borderBottomWidth: 1,
      borderColor: theme.colors.outlineVariant,
      paddingBottom: theme.spacing.s,
      width: "100%",
    },
    noHeaderRule: { borderBottomWidth: 0, paddingBottom: 0 },
    modalTitleText: {
      ...theme.typography.headlineMedium,
      color: theme.colors.onSurface,
      textAlign: "center",
    },
    // Both sides, so the title stays centred while clear of the close control.
    titleInset: { paddingHorizontal: CLOSE_SIZE + theme.spacing.xs },
    titleInsetEnd: { paddingEnd: CLOSE_SIZE + theme.spacing.xs },
    // The close icon's height, so the head's one line centres on it.
    headCentred: { minHeight: CLOSE_SIZE, justifyContent: "center" },
    bodyContainer: {
      // No `flex: 1` here: inside an `alignItems: "center"` column it forced
      // the body to fill the dialog and pushed the actions off short content.
      width: "100%",
      marginBottom: theme.spacing.m,
    },
    // A scrolling body shrinks to the room the card has; it only grows to
    // fill it when the card has a fixed height.
    bodyScroll: { flexShrink: 1 },
    bodyFill: { flexGrow: 1 },
    scrollBody: {
      paddingBottom: theme.spacing.xs,
    },
    form: {
      width: "100%",
      alignItems: "center",
      flexShrink: 1,
    },
    formFill: { flexGrow: 1 },
    bodyText: {
      ...theme.typography.bodyLarge,
      color: theme.colors.onSurface,
      textAlign: "center",
    },
    actions: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "flex-end",
      gap: theme.spacing.s,
      width: "100%",
    },
    actionsSplit: { justifyContent: "space-between" },
    actionGroup: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
    },
    overline: {
      ...theme.typography.labelMedium,
      color: theme.colors.onSurfaceVariant,
      // Centred like the title under it.
      textAlign: "center",
      marginBottom: theme.spacing.xs,
    },
    divider: {
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.outlineVariant,
      alignSelf: "stretch",
    },
  });

export default Dialog;
