import React, { useMemo, useRef, useState } from "react";
import {
  GestureResponderEvent,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import { rgba } from "polished";
import { Theme, useTheme } from "../providers/ThemeProvider";
import {
  DragDropProvider,
  DragEndEvent,
  Droppable,
  useDragScroll,
  useDragState,
} from "./DragDrop";
import {
  getDeviceLocale,
  getWeekdayNames,
  isSameDay,
  startOfDay,
} from "./DateTimePicker.shared";
import {
  EventSurface,
  boldFace,
  eventLook,
  eventName,
  eventWords,
  regularFace,
  type EventWords,
  titleOf,
  timesOf,
  LayoutProps,
} from "./DayTimeline.shared";
import {
  addMinutes,
  atMinutes,
  dropMinutes,
  durationOf,
  minutesOf,
  overlapLanes,
  snap,
  verticalPlacement,
} from "./internal/timeGrid";
import type {
  DayTimelineChange,
  DayTimelineEvent,
  DayTimelineProps,
} from "./DayTimeline";

// The hour labels' column, the shortest card and the resize handle, in dp.
const GUTTER = 48;
const MIN_HEIGHT = 20;
const HANDLE = 8;
// The calendar look's: the room above the first hour and under the last, and the day number's disc, in dp.
const LEAD = 8;
const TRAIL = 40;
const DISC = 30;
// The line of the current time and the dot on its start edge.
const NOW_LINE = 2;
const NOW_DOT = 8;
// A card this tall has room for its times under the title.
const TWO_LINES = 40;

interface Grid {
  startHour: number;
  endHour: number;
  hourHeight: number;
  step: number;
  /** The calendar look: see `DayTimeline`'s `look`. */
  calendar: boolean;
}

type Change = (event: DayTimelineEvent, change: DayTimelineChange) => void;

const pad = (n: number) => String(n).padStart(2, "0");

/**
 * DayTimeline's `grid` layout: a column per day on a grid of hours, events
 * placed by time, overlapping ones side by side; with `onEventChange`, drag
 * an event to move it and its foot to resize it.
 */
const DayTimelineGrid = ({
  events,
  days,
  now,
  startHour,
  endHour,
  hourHeight,
  step,
  look,
  locale: localeProp,
  onEventPress,
  onEventChange,
  resizable,
  onSlotPress,
  onDayPress,
  labels,
  style,
  testID,
}: LayoutProps) => {
  const [opened] = useState(() => startOfDay(new Date()));
  const today = now ? startOfDay(now) : opened;
  const columns = days?.length ? days : [today];
  const grid = {
    startHour,
    endHour,
    hourHeight,
    step,
    calendar: look === "calendar",
  };

  const drop = ({ active, over }: DragEndEvent) => {
    if (!over || !onEventChange) return;
    const event = active.data as DayTimelineEvent;
    const length = durationOf(event);
    const minutes = dropMinutes(
      over.rect.y,
      length,
      startHour,
      endHour,
      hourHeight,
      step,
    );
    const start = atMinutes(columns[over.data as number], minutes);
    if (start.getTime() === event.start.getTime()) return;
    onEventChange(event, { start, end: addMinutes(start, length) });
  };

  return (
    <DragDropProvider onDragEnd={drop}>
      <GridBody
        events={events}
        columns={columns}
        today={today}
        now={now}
        grid={grid}
        locale={localeProp ?? getDeviceLocale()}
        onEventPress={onEventPress}
        onEventChange={onEventChange}
        resizable={resizable}
        onSlotPress={onSlotPress}
        onDayPress={onDayPress}
        words={eventWords(labels)}
        resizeWord={labels?.resize ?? "Change the end"}
        countWord={labels?.events}
        style={style}
        testID={testID}
      />
    </DragDropProvider>
  );
};

// Inside the provider, which `useDragScroll` reads.
const GridBody = ({
  events,
  columns,
  today,
  now,
  grid,
  locale,
  onEventPress,
  onEventChange,
  resizable,
  onSlotPress,
  onDayPress,
  words,
  resizeWord,
  countWord,
  style,
  testID,
}: {
  events: DayTimelineEvent[];
  columns: Date[];
  today: Date;
  now?: Date;
  countWord?: (count: number) => string;
  grid: Grid;
  locale: string;
  onEventPress?: (event: DayTimelineEvent) => void;
  onEventChange?: Change;
  resizable: boolean;
  onSlotPress?: (start: Date) => void;
  onDayPress?: (day: Date) => void;
  words: EventWords;
  resizeWord: string;
  style: DayTimelineProps["style"];
  testID?: string;
}) => {
  const { theme } = useTheme();
  const { calendar } = grid;
  const styles = useMemo(() => makeStyles(theme, calendar), [theme, calendar]);
  const scroll = useDragScroll();
  const short = getWeekdayNames(locale);
  const full = useMemo(
    () => new Intl.DateTimeFormat(locale, { dateStyle: "full" }),
    [locale],
  );
  const { startHour, endHour, hourHeight } = grid;
  // The calendar look labels the closing hour too, and draws no line at the first.
  const hours = Array.from(
    { length: Math.max(0, endHour - startHour) + (calendar ? 1 : 0) },
    (_, i) => startHour + i,
  );
  const lead = calendar ? LEAD : 0;
  const trail = calendar ? TRAIL : 0;

  return (
    <ScrollView
      {...scroll}
      scrollEventThrottle={16}
      stickyHeaderIndices={[0]}
      style={style}
      testID={testID}
    >
      <View style={styles.header}>
        <View style={styles.gutter} />
        {columns.map((day, index) => {
          const isToday = isSameDay(day, today);
          const color =
            isToday && !calendar
              ? theme.colors.primary
              : theme.colors.onSurfaceVariant;
          const busy = events.filter((e) => isSameDay(e.start, day)).length;
          const count = countWord?.(busy);
          const name = count
            ? `${full.format(day)}, ${count}`
            : full.format(day);
          const heading = (
            <>
              <Text
                style={[
                  calendar
                    ? regularFace(theme, theme.typography.labelSmall)
                    : theme.typography.labelSmall,
                  calendar && styles.weekday,
                  { color },
                ]}
              >
                {short[day.getDay()]}
              </Text>
              {now ? (
                <View
                  style={[
                    styles.dayNumber,
                    isToday && { backgroundColor: theme.colors.primary },
                  ]}
                  testID={testID && `${testID}-today-${index}`}
                >
                  <Text
                    style={[
                      calendar && !isToday
                        ? regularFace(theme, theme.typography.titleMedium)
                        : theme.typography.titleMedium,
                      {
                        color: isToday
                          ? theme.colors.onPrimary
                          : theme.colors.onSurface,
                      },
                    ]}
                  >
                    {day.getDate()}
                  </Text>
                </View>
              ) : (
                <Text
                  style={[
                    theme.typography.titleMedium,
                    { color: isToday ? color : theme.colors.onSurface },
                  ]}
                >
                  {day.getDate()}
                </Text>
              )}
              {!!count && (
                <Text
                  style={[
                    calendar
                      ? regularFace(theme, theme.typography.labelSmall)
                      : theme.typography.labelSmall,
                    calendar && styles.count,
                    {
                      color:
                        calendar && busy === 0
                          ? theme.colors.outline
                          : theme.colors.onSurfaceVariant,
                    },
                  ]}
                >
                  {count}
                </Text>
              )}
            </>
          );
          return onDayPress ? (
            <Pressable
              key={day.getTime()}
              accessibilityRole="button"
              accessibilityLabel={name}
              onPress={() => onDayPress(day)}
              style={styles.heading}
            >
              {heading}
            </Pressable>
          ) : (
            <View
              key={day.getTime()}
              accessible
              accessibilityLabel={name}
              style={styles.heading}
            >
              {heading}
            </View>
          );
        })}
      </View>
      <View
        testID={testID && `${testID}-body`}
        style={[
          styles.body,
          {
            height: (endHour - startHour) * hourHeight + lead + trail,
            paddingTop: lead,
          },
        ]}
      >
        <View style={styles.gutter}>
          {hours.map((h) => (
            <Text
              key={h}
              style={[styles.hour, { top: (h - startHour) * hourHeight }]}
            >
              {`${pad(h)}:00`}
            </Text>
          ))}
        </View>
        <View
          pointerEvents="none"
          style={[styles.lines, { top: lead, bottom: trail }]}
        >
          {hours.map((h) =>
            calendar ? (
              h > startHour && (
                <View
                  key={h}
                  style={[styles.line, { top: (h - startHour) * hourHeight }]}
                />
              )
            ) : (
              <React.Fragment key={h}>
                <View
                  style={[styles.line, { top: (h - startHour) * hourHeight }]}
                />
                <View
                  style={[
                    styles.line,
                    styles.halfLine,
                    { top: (h - startHour + 0.5) * hourHeight },
                  ]}
                />
              </React.Fragment>
            ),
          )}
        </View>
        {columns.map((day, index) => (
          <Column
            key={day.getTime()}
            index={index}
            day={day}
            isToday={isSameDay(day, today)}
            now={now && isSameDay(day, now) ? now : undefined}
            events={events}
            grid={grid}
            onEventPress={onEventPress}
            onEventChange={onEventChange}
            resizable={resizable}
            onSlotPress={onSlotPress}
            words={words}
            resizeWord={resizeWord}
            styles={styles}
            testID={testID}
          />
        ))}
      </View>
    </ScrollView>
  );
};

type Styles = ReturnType<typeof makeStyles>;

const Column = ({
  index,
  day,
  isToday,
  now,
  events,
  grid,
  onEventPress,
  onEventChange,
  resizable,
  onSlotPress,
  words,
  resizeWord,
  styles,
  testID,
}: {
  index: number;
  day: Date;
  isToday: boolean;
  /** The current time, when it falls on this day. */
  now?: Date;
  events: DayTimelineEvent[];
  grid: Grid;
  onEventPress?: (event: DayTimelineEvent) => void;
  onEventChange?: Change;
  resizable: boolean;
  onSlotPress?: (start: Date) => void;
  words: EventWords;
  resizeWord: string;
  styles: Styles;
  testID?: string;
}) => {
  const { theme } = useTheme();
  const { startHour, endHour, hourHeight, step, calendar } = grid;
  const dayEvents = useMemo(
    () =>
      events
        .filter((e) => isSameDay(e.start, day))
        .sort((a, b) => a.start.getTime() - b.start.getTime()),
    [events, day],
  );
  const lanes = useMemo(() => overlapLanes(dayEvents), [dayEvents]);
  const zone = `day-${index}`;

  // The slot under the pointer: the step it falls in, not the nearest one.
  // A click on the web reports the browser's MouseEvent, which has `offsetY` (inside the empty
  // layer, which holds nothing) where a touch has `locationY`.
  const slot = (e: GestureResponderEvent) => {
    const { locationY, offsetY } = e.nativeEvent as typeof e.nativeEvent & {
      offsetY?: number;
    };
    const into = Math.floor(
      ((locationY ?? offsetY ?? 0) / hourHeight) * (60 / Math.max(1, step)),
    );
    const minutes = Math.min(
      startHour * 60 + into * Math.max(1, step),
      endHour * 60 - Math.max(1, step),
    );
    onSlotPress?.(atMinutes(day, Math.max(minutes, startHour * 60)));
  };

  return (
    <Droppable
      id={zone}
      data={index}
      indicator={false}
      style={[
        styles.column,
        isToday &&
          !grid.calendar && {
            backgroundColor: rgba(theme.colors.primary, 0.04),
          },
      ]}
      testID={testID && `${testID}-day-${index}`}
    >
      {onSlotPress && (
        <Pressable
          accessible={false}
          onPress={slot}
          style={StyleSheet.absoluteFill}
          testID={testID && `${testID}-empty-${index}`}
        />
      )}
      {onEventChange && <Landing zone={zone} grid={grid} styles={styles} />}
      {dayEvents.map((event, k) => {
        const place = verticalPlacement(
          event,
          startHour,
          endHour,
          hourHeight,
          calendar ? theme.spacing.l : MIN_HEIGHT,
        );
        if (!place) return null;
        const { lane, lanes: of } = lanes[k];
        return (
          <GridEvent
            key={event.id}
            event={event}
            box={{
              top: place.top,
              height: place.height,
              left: `${(lane / of) * 100}%`,
              width: `${100 / of}%`,
            }}
            grid={grid}
            onPress={onEventPress}
            onChange={onEventChange}
            resizable={resizable}
            words={words}
            resizeWord={resizeWord}
            styles={styles}
            testID={testID}
          />
        );
      })}
      {now &&
        minutesOf(now) >= startHour * 60 &&
        minutesOf(now) <= endHour * 60 && (
          <View
            pointerEvents="none"
            style={[
              styles.now,
              { top: ((minutesOf(now) - startHour * 60) / 60) * hourHeight },
            ]}
            testID={testID && `${testID}-now`}
          >
            <View style={styles.nowDot} />
          </View>
        )}
    </Droppable>
  );
};

/** Where a dragged event would land in this column: a dashed outline. */
const Landing = ({
  zone,
  grid,
  styles,
}: {
  zone: string;
  grid: Grid;
  styles: Styles;
}) => {
  const { startHour, endHour, hourHeight, step } = grid;
  const length = useDragState((s) =>
    s.active ? durationOf(s.active.data as DayTimelineEvent) : 0,
  );
  const minutes = useDragState((s) =>
    s.over?.id === zone
      ? dropMinutes(s.over.rect.y, length, startHour, endHour, hourHeight, step)
      : -1,
  );
  if (minutes < 0) return null;
  return (
    <View
      pointerEvents="none"
      style={[
        styles.landing,
        {
          top: ((minutes - startHour * 60) / 60) * hourHeight,
          height: Math.max((length / 60) * hourHeight, MIN_HEIGHT),
        },
      ]}
    />
  );
};

const GridEvent = ({
  event,
  box,
  grid,
  onPress,
  onChange,
  resizable,
  words,
  resizeWord,
  styles,
  testID,
}: {
  event: DayTimelineEvent;
  box: ViewStyle;
  grid: Grid;
  onPress?: (event: DayTimelineEvent) => void;
  onChange?: Change;
  resizable: boolean;
  words: EventWords;
  resizeWord: string;
  styles: Styles;
  testID?: string;
}) => {
  const { theme } = useTheme();
  // The length while its foot is dragged, in minutes; null otherwise.
  const [length, setLength] = useState<number | null>(null);
  // Where the press on the foot began, down the page.
  const pressedAt = useRef(0);

  // The new length for a foot moved to `minutes` after the start: its end on
  // a step, at least the first one after the start, at most the grid's end.
  const resized = (minutes: number) => {
    const step = Math.max(1, grid.step);
    const from = minutesOf(event.start);
    const end = Math.min(
      Math.max(snap(from + minutes, step), Math.ceil((from + 1) / step) * step),
      grid.endHour * 60,
    );
    return end - from;
  };
  const dragged = (e: GestureResponderEvent) =>
    resized(
      durationOf(event) +
        ((e.nativeEvent.pageY - pressedAt.current) / grid.hourHeight) * 60,
    );
  const commit = (minutes: number) => {
    if (onChange && minutes !== durationOf(event))
      onChange(event, {
        start: event.start,
        end: addMinutes(event.start, minutes),
      });
  };

  const shown =
    length === null
      ? event
      : { ...event, end: addMinutes(event.start, length) };
  const height =
    length === null
      ? (box.height as number)
      : Math.max((length / 60) * grid.hourHeight, MIN_HEIGHT);
  const { calendar } = grid;
  const look = eventLook(event, theme, calendar);
  const text = [{ color: look.foreground }, event.canceled && styles.struck];
  const editable = !!onChange && event.editable !== false;

  return (
    <View
      style={[styles.slot, calendar && styles.calendarSlot, box, { height }]}
      testID={testID && `${testID}-slot-${event.id}`}
    >
      <EventSurface
        event={event}
        editable={editable}
        onPress={onPress}
        name={eventName(shown, words)}
        style={[
          styles.card,
          calendar && styles.calendarCard,
          { backgroundColor: look.background, borderStartColor: look.bar },
        ]}
        testID={testID && `${testID}-event-${event.id}`}
      >
        {calendar ? (
          <View style={styles.titleRow}>
            {!!event.completed && (
              <View
                style={[styles.completed, { backgroundColor: look.foreground }]}
              />
            )}
            <Text style={[styles.calendarTitle, text]} numberOfLines={1}>
              {event.title}
            </Text>
          </View>
        ) : (
          <Text style={[styles.title, text]} numberOfLines={1}>
            {titleOf(event)}
          </Text>
        )}
        {height >= TWO_LINES && (
          <Text
            style={[calendar ? styles.calendarDetail : styles.times, text]}
            numberOfLines={1}
          >
            {(calendar && event.detail) || timesOf(shown)}
          </Text>
        )}
      </EventSurface>
      {editable && resizable && (
        <View
          onStartShouldSetResponder={() => true}
          // A scroll view does not take the foot back while it is dragged.
          onResponderTerminationRequest={() => false}
          onResponderGrant={(e) => {
            pressedAt.current = e.nativeEvent.pageY;
          }}
          onResponderMove={(e) => setLength(dragged(e))}
          onResponderRelease={(e) => {
            setLength(null);
            commit(dragged(e));
          }}
          onResponderTerminate={() => setLength(null)}
          accessible
          accessibilityRole="adjustable"
          accessibilityLabel={`${resizeWord}, ${event.title}`}
          accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
          onAccessibilityAction={(e) =>
            commit(
              resized(
                durationOf(event) +
                  (e.nativeEvent.actionName === "increment" ? 1 : -1) *
                    grid.step,
              ),
            )
          }
          style={[styles.handle, Platform.OS === "web" && webResize]}
          testID={testID && `${testID}-resize-${event.id}`}
        />
      )}
    </View>
  );
};

const webResize = { cursor: "ns-resize" } as unknown as ViewStyle;

const makeStyles = (theme: Theme, calendar: boolean) =>
  StyleSheet.create({
    header: {
      flexDirection: "row",
      backgroundColor: theme.colors.surface,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.outlineVariant,
    },
    heading: {
      flex: 1,
      alignItems: "center",
      paddingVertical: theme.spacing.s,
      ...(calendar && {
        paddingHorizontal: theme.spacing.xs,
        gap: theme.spacing.xs / 2,
        borderStartWidth: StyleSheet.hairlineWidth,
        borderStartColor: theme.colors.outlineVariant,
      }),
    },
    weekday: {
      textTransform: "uppercase",
      letterSpacing: (theme.typography.labelSmall.fontSize ?? 0) * 0.06,
      lineHeight: (theme.typography.labelSmall.fontSize ?? 0) + 2,
    },
    count: { lineHeight: (theme.typography.labelSmall.fontSize ?? 0) + 2 },
    dayNumber: {
      width: calendar ? DISC : theme.spacing.xl,
      height: calendar ? DISC : theme.spacing.xl,
      borderRadius: (calendar ? DISC : theme.spacing.xl) / 2,
      alignItems: "center",
      justifyContent: "center",
    },
    now: {
      position: "absolute",
      start: 0,
      end: 0,
      height: NOW_LINE,
      marginTop: -NOW_LINE / 2,
      backgroundColor: theme.colors.error,
    },
    nowDot: {
      position: "absolute",
      start: -NOW_DOT / 2,
      top: -(NOW_DOT - NOW_LINE) / 2,
      width: NOW_DOT,
      height: NOW_DOT,
      borderRadius: NOW_DOT / 2,
      backgroundColor: theme.colors.error,
    },
    gutter: { width: calendar ? theme.spacing.xl * 2 : GUTTER },
    body: { flexDirection: "row" },
    hour: {
      ...(calendar
        ? regularFace(theme, theme.typography.labelSmall)
        : theme.typography.labelSmall),
      position: "absolute",
      start: 0,
      end: calendar ? theme.spacing.s + theme.spacing.xs / 2 : theme.spacing.s,
      textAlign: "right",
      color: theme.colors.onSurfaceVariant,
      // Centred on its line, not hung under it.
      ...(calendar && { marginTop: -theme.spacing.s }),
    },
    lines: {
      position: "absolute",
      top: 0,
      bottom: 0,
      end: 0,
      start: calendar ? theme.spacing.xl * 2 : GUTTER,
    },
    line: {
      position: "absolute",
      start: 0,
      end: 0,
      height: StyleSheet.hairlineWidth,
      backgroundColor: theme.colors.outlineVariant,
    },
    halfLine: { backgroundColor: theme.colors.surfaceContainerHighest },
    column: {
      flex: 1,
      borderStartWidth: StyleSheet.hairlineWidth,
      borderStartColor: theme.colors.outlineVariant,
    },
    landing: {
      position: "absolute",
      start: 0,
      end: theme.spacing.xs,
      borderWidth: 2,
      borderStyle: "dashed",
      borderColor: theme.colors.primary,
      borderRadius: theme.shape.small,
    },
    slot: { position: "absolute", paddingEnd: theme.spacing.xs },
    calendarSlot: {
      paddingStart: theme.spacing.xs - 1,
      paddingEnd: theme.spacing.xs - 1,
    },
    calendarCard: {
      justifyContent: "center",
      gap: 1,
      paddingVertical: theme.spacing.xs / 2,
      paddingHorizontal: theme.spacing.s,
      borderRadius: theme.shape.small - 2,
    },
    titleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      minWidth: 0,
    },
    completed: {
      width: 6,
      height: 6,
      borderRadius: 3,
      opacity: 0.7,
    },
    calendarTitle: {
      ...boldFace(theme, theme.typography.labelMedium),
      flex: 1,
      minWidth: 0,
      letterSpacing: 0,
      lineHeight: 16,
    },
    calendarDetail: {
      ...regularFace(theme, theme.typography.labelSmall),
      letterSpacing: 0,
      lineHeight: (theme.typography.labelSmall.fontSize ?? 0) + 2,
      opacity: 0.8,
    },
    card: {
      flex: 1,
      overflow: "hidden",
      borderRadius: theme.shape.small,
      borderStartWidth: 4,
      paddingHorizontal: theme.spacing.xs,
    },
    title: theme.typography.labelMedium,
    times: theme.typography.bodySmall,
    struck: { textDecorationLine: "line-through" },
    handle: {
      position: "absolute",
      start: 0,
      end: theme.spacing.xs,
      bottom: 0,
      height: HANDLE,
    },
  });

export default DayTimelineGrid;
