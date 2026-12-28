import React from "react";
import {
  Pressable,
  StyleProp,
  StyleSheet,
  TextStyle,
  View,
  ViewStyle,
} from "react-native";
import { rgba, shade } from "polished";
import type { Theme } from "../providers/ThemeProvider";
import { Draggable } from "./DragDrop";
import { toneFromColor } from "../providers/toneFrom";
import type {
  DayTimelineEvent,
  DayTimelineLabels,
  DayTimelineProps,
} from "./DayTimeline";

// The tint is computed from the hex digits; anything else (a colour name,
// "#f00") would give no colour at all, so it falls back to the theme's.
const HEX = /^#[0-9a-f]{6}$/i;

// Hours and minutes by hand, as the CRM does: no Intl formatter per row,
// which costs milliseconds each on Hermes for Android.
export const hhmm = (d: Date) =>
  `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;

export const timesOf = (event: DayTimelineEvent) =>
  `${hhmm(event.start)} – ${hhmm(event.end)}`;

/**
 * The card's surface, its text and the bar on its start edge. The calendar look draws the surface as the colour at 12% over
 * what is behind and, in the light scheme, the text as the colour shaded by a fifth: a paler tint and a truer ink than the kit's.
 */
export const eventLook = (
  event: DayTimelineEvent,
  theme: Theme,
  calendar = false,
) => {
  const color =
    event.color && HEX.test(event.color) ? event.color : theme.colors.primary;
  if (event.canceled)
    return {
      background: theme.colors.surfaceContainerHighest,
      foreground: theme.colors.onSurfaceVariant,
      bar: theme.colors.outline,
    };
  const tone = toneFromColor(color, theme.isDark ? "dark" : "light");
  return {
    ...tone,
    ...(calendar && {
      background: rgba(color, 0.12),
      ...(!theme.isDark && { foreground: shade(0.2, color) }),
    }),
    bar: color,
  };
};

/** The words a screen reader hears after an event's state. */
export interface EventWords {
  canceled: string;
  completed: string;
}

export const eventWords = (labels?: DayTimelineLabels): EventWords => ({
  canceled: labels?.canceled ?? "canceled",
  completed: labels?.completed ?? "completed",
});

/** What a screen reader hears for an event. */
export const eventName = (event: DayTimelineEvent, words: EventWords) =>
  [
    event.overline,
    event.title,
    timesOf(event),
    event.note,
    event.completed ? words.completed : undefined,
    event.canceled ? words.canceled : undefined,
  ]
    .filter(Boolean)
    .join(", ");

/** Drawn before a completed event's title. */
export const titleOf = (event: DayTimelineEvent) =>
  event.completed ? `\u25CF ${event.title}` : event.title;

/**
 * An event's card in the grid and the month: draggable when the events can be
 * moved and this one is not `editable: false` (its tap still opens it), else a
 * button with `onPress`, else a label.
 */
export const EventSurface = ({
  event,
  editable,
  onPress,
  name,
  style,
  testID,
  children,
}: {
  event: DayTimelineEvent;
  editable: boolean;
  onPress?: (event: DayTimelineEvent) => void;
  name: string;
  style: StyleProp<ViewStyle>;
  testID?: string;
  children: React.ReactNode;
}) => {
  const press = onPress && (() => onPress(event));
  if (editable && event.editable !== false)
    return (
      <Draggable
        id={String(event.id)}
        data={event}
        onPress={press}
        accessibilityLabel={name}
        style={style}
        // The preview is drawn at the card's size: it needs the card's own surface.
        preview={<View style={[style, styles.fill]}>{children}</View>}
        testID={testID}
      >
        {children}
      </Draggable>
    );
  if (press)
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={name}
        onPress={press}
        style={style}
        testID={testID}
      >
        {children}
      </Pressable>
    );
  return (
    <View accessible accessibilityLabel={name} style={style} testID={testID}>
      {children}
    </View>
  );
};

/** What a layout gets: the props with their defaults filled in. */
export type LayoutProps = Omit<DayTimelineProps, "layout"> &
  Required<
    Pick<
      DayTimelineProps,
      | "look"
      | "weekDays"
      | "startHour"
      | "endHour"
      | "hourHeight"
      | "step"
      | "maxPerDay"
      | "resizable"
      | "loading"
      | "emptyState"
    >
  >;

const styles = StyleSheet.create({ fill: { flex: 1 } });

/** A text style of the theme in the regular weight: the size and line of `style`, the face of body text. */
export const regularFace = (theme: Theme, style: TextStyle): TextStyle => ({
  ...style,
  fontFamily: theme.typography.bodyMedium.fontFamily,
  fontWeight: theme.typography.bodyMedium.fontWeight,
});

/**
 * A text style of the theme in the bold weight: the size and line of `style`, the face of the large headings (a theme that
 * sets its faces by weight gives them their own family; one that does not gets `700`).
 */
export const boldFace = (theme: Theme, style: TextStyle): TextStyle => {
  const { bodyMedium, headlineSmall } = theme.typography;
  return {
    ...style,
    fontFamily: headlineSmall.fontFamily,
    fontWeight:
      headlineSmall.fontFamily === bodyMedium.fontFamily
        ? "700"
        : headlineSmall.fontWeight,
  };
};
