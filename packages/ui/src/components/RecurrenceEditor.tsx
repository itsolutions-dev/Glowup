import { useMemo } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import DatePicker from "./DatePicker";
import Glyph from "./Glyph";
import NumberField from "./NumberField";
import { RadioGroup } from "./RadioButton";
import Select from "./Select";
import ToggleButtonGroup from "./ToggleButton/ToggleButtonGroup";
import Typography from "./Typography";
import WeekdayPicker from "./WeekdayPicker";

export type RecurrenceFrequency = "daily" | "weekly" | "monthly";

/** A schedule's repetition: what `RecurrenceEditor` edits and `describeRecurrence` writes out. */
export interface Recurrence {
  /** `false`: the send happens once, and the rest of the value is ignored. */
  repeats: boolean;
  frequency: RecurrenceFrequency;
  /** Every `interval` days, weeks or months (at least 1). */
  interval: number;
  /** The weekdays of a weekly rule, ISO numbered (1 = Monday … 7 = Sunday). */
  days: number[];
  /** How it stops: on `endDate`, or after `count` occurrences. */
  end: "date" | "count";
  endDate: Date | null;
  count: number;
}

/** What `describeRecurrence` asks its `t` for; see `RecurrenceTranslate`. */
export type RecurrenceKey =
  "once" | RecurrenceFrequency | "onDays" | "untilDate" | "afterCount";

/**
 * The caller's translator: `t(key, values)` returns the text of `key` with
 * `{name}` placeholders filled from `values`. The library holds no language.
 */
export type RecurrenceTranslate = (
  key: RecurrenceKey,
  values?: Record<string, string | number>,
) => string;

const dayNames = (days: number[], locale?: string) =>
  [...days]
    .sort((a, b) => a - b)
    .map((day) =>
      new Intl.DateTimeFormat(locale, { weekday: "long" }).format(
        new Date(2024, 0, day),
      ),
    );

// The list's «and» is the locale's, from `Intl`; where the engine has no
// `Intl.ListFormat` (Hermes may not) the names are only separated by commas.
const joinNames = (names: string[], locale?: string) =>
  typeof Intl.ListFormat === "function"
    ? new Intl.ListFormat(locale, { type: "conjunction" }).format(names)
    : names.join(", ");

/**
 * The sentence that says what a recurrence does. The wording is the caller's:
 * `t` is asked for one of
 * - `once` (no values), when it does not repeat;
 * - `daily`, `weekly` or `monthly`, with `interval`, `days` and `end`, where
 *   `days` and `end` are already-written fragments, or `""` when there is none;
 * - `onDays` (`days`: «Monday and Thursday»), `untilDate` (`date`) and
 *   `afterCount` (`count`), the fragments themselves.
 * Day names, the list's «and» and the date come from `Intl` in `locale`; without `Intl.ListFormat` the days are separated by commas.
 */
export const describeRecurrence = (
  value: Recurrence,
  t: RecurrenceTranslate,
  locale?: string,
): string => {
  if (!value.repeats) return t("once");
  const days =
    value.frequency === "weekly" && value.days.length > 0
      ? t("onDays", { days: joinNames(dayNames(value.days, locale), locale) })
      : "";
  const end =
    value.end === "date"
      ? value.endDate
        ? t("untilDate", {
            date: new Intl.DateTimeFormat(locale).format(value.endDate),
          })
        : ""
      : t("afterCount", { count: value.count });
  return t(value.frequency, { interval: value.interval, days, end });
};

/** Every text the editor draws. */
export interface RecurrenceEditorLabels {
  /** The row of the two choices, «Repeat». */
  repeat: string;
  once: string;
  recurring: string;
  frequency: string;
  daily: string;
  weekly: string;
  monthly: string;
  /** The interval's label, «Every». */
  every: string;
  days: string;
  /** The end choice's label, «End». */
  end: string;
  endOnDate: string;
  endAfterCount: string;
  /** The end date field's label. */
  endDate: string;
  /** The occurrence count field's label. */
  count: string;
}

export interface RecurrenceEditorProps {
  value: Recurrence;
  /** Called with the whole new recurrence on every change. */
  onChange: (value: Recurrence) => void;
  labels: RecurrenceEditorLabels;
  /**
   * Draws the summary sentence under the fields, through `describeRecurrence`
   * with this translator. Left out, there is no sentence.
   */
  t?: RecurrenceTranslate;
  /** The locale of the day letters, the dates and the sentence. Defaults to the device's. */
  locale?: string;
  /**
   * Draws the field after the end choice: the date it ends on, or the count it ends after. `false`
   * leaves it out, for a send whose end date is a field of its own and whose end choice only says
   * which of the two counts (the labels then carry the date and the count). Defaults to `true`.
   */
  endField?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
}

/**
 * Edits when a send repeats: once or repeating, every N days, weeks or months,
 * on which weekdays (weekly only), and how it ends, on a date or after a count.
 * Owns no state: `value` is the caller's, and a sentence under the fields says
 * what it adds up to.
 */
const RecurrenceEditor = ({
  value,
  onChange,
  labels,
  t,
  locale,
  endField = true,
  disabled = false,
  style,
  testID,
}: RecurrenceEditorProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const set = (patch: Partial<Recurrence>) => onChange({ ...value, ...patch });
  const weekly = value.frequency === "weekly";

  return (
    <View testID={testID} style={[styles.column, style]}>
      <RadioGroup
        label={labels.repeat}
        direction="row"
        disabled={disabled}
        value={value.repeats}
        onValueChange={(repeats: boolean) => set({ repeats })}
        options={[
          { id: "once", label: labels.once, value: false },
          { id: "recurring", label: labels.recurring, value: true },
        ]}
      />

      {value.repeats && (
        <View style={styles.row}>
          <View style={styles.frequency}>
            <Select
              label={labels.frequency}
              disabled={disabled}
              value={value.frequency}
              onChange={(frequency: RecurrenceFrequency) => set({ frequency })}
              options={[
                { value: "daily", label: labels.daily },
                { value: "weekly", label: labels.weekly },
                { value: "monthly", label: labels.monthly },
              ]}
            />
          </View>
          <NumberField
            label={labels.every}
            disabled={disabled}
            min={1}
            value={value.interval}
            onChange={(interval) => set({ interval })}
          />
          <View style={styles.field}>
            <Typography variant="labelMedium" color="onSurfaceVariant">
              {labels.days}
            </Typography>
            <WeekdayPicker
              testID={testID && `${testID}-days`}
              disabled={disabled || !weekly}
              locale={locale}
              value={value.days}
              onChange={(days) => set({ days })}
            />
          </View>
          <View style={styles.field}>
            <Typography variant="labelMedium" color="onSurfaceVariant">
              {labels.end}
            </Typography>
            <ToggleButtonGroup
              accessibilityLabel={labels.end}
              value={value.end}
              onValueChange={(end: Recurrence["end"]) => set({ end })}
              options={[
                { value: "date", label: labels.endOnDate },
                { value: "count", label: labels.endAfterCount },
              ]}
              disabled={disabled}
            />
          </View>
          {!endField ? null : value.end === "date" ? (
            <DatePicker
              label={labels.endDate}
              disabled={disabled}
              value={value.endDate}
              onChange={(endDate) => set({ endDate })}
            />
          ) : (
            <NumberField
              label={labels.count}
              disabled={disabled}
              min={1}
              value={value.count}
              onChange={(count) => set({ count })}
            />
          )}
        </View>
      )}

      {t && (
        <View style={styles.summary}>
          <Glyph
            name="clock-outline"
            size={theme.iconSize.small}
            color={theme.colors.onSurfaceVariant}
          />
          <Typography
            variant="bodyMedium"
            color="onSurfaceVariant"
            style={styles.sentence}
            testID={testID && `${testID}-summary`}
          >
            {describeRecurrence(value, t, locale)}
          </Typography>
        </View>
      )}
    </View>
  );
};

export default RecurrenceEditor;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    column: { gap: theme.spacing.m },
    row: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "flex-end",
      gap: theme.spacing.m,
    },
    frequency: { minWidth: theme.spacing.xl * 5 },
    field: { gap: theme.spacing.xs },
    summary: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
      paddingVertical: theme.spacing.s,
      paddingHorizontal: theme.spacing.m,
      borderRadius: theme.shape.medium,
      backgroundColor: theme.colors.surfaceContainerHigh,
    },
    sentence: { flex: 1 },
  });
