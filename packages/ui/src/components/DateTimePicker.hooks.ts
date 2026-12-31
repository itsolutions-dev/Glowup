import { useCallback, useMemo, useState } from "react";
import {
  DateSelectionMode,
  DateTimePickerProps,
  MultipleDateTimePickerProps,
  RangeDateTimePickerProps,
  SingleDateTimePickerProps,
  EMPTY_RANGE,
  clampDate,
  formatDateInput,
  formatDateTime,
  getDateInputHint,
  getDeviceLocale,
  makeDayPredicate,
  parseDateInput,
  resolveBounds,
  useLabels,
} from "./DateTimePicker.shared";
import type { PickerFieldProps } from "./DateTimePicker.field";
import type {
  PickerSelection,
  PickerSurfaceProps,
} from "./DateTimePicker.surface";

// Stable, so a picker without a value does not redo its work at every render.
const NO_DATES: Date[] = [];

const validOrNull = (date: Date | null | undefined) =>
  date && !Number.isNaN(date.getTime()) ? date : null;

/**
 * Everything the native and the web picker need in common: locale resolution,
 * the field's display text, typed entry, and turning a confirmed draft (or, in
 * the static variant, each live change) back into the caller's own `onChange`
 * shape.
 */
const usePickerController = (props: DateTimePickerProps) => {
  const {
    mode = "date",
    locale: localeProp,
    labels: labelOverrides,
    relativeLabels,
    validRange,
    isDateDisabled,
    inputEnabled = true,
    use24HourClock,
  } = props;

  const locale = localeProp ?? getDeviceLocale();
  const labels = useLabels(labelOverrides);
  const selectionMode: DateSelectionMode =
    mode === "time" ? "single" : (props.selectionMode ?? "single");

  const { minimumDate, maximumDate } = useMemo(
    () => resolveBounds(validRange),
    [validRange],
  );
  const isDayDisabled = useMemo(
    () => makeDayPredicate(validRange, isDateDisabled),
    [validRange, isDateDisabled],
  );

  const single = props as SingleDateTimePickerProps;
  const rangeProps = props as RangeDateTimePickerProps;
  const multipleProps = props as MultipleDateTimePickerProps;

  // A `FormField` hands `undefined` to a field its form starts without, whatever
  // the types say.
  const singleValue =
    selectionMode === "single" ? validOrNull(single.value) : null;
  const range = (selectionMode === "range" && rangeProps.value) || EMPTY_RANGE;
  const dates =
    (selectionMode === "multiple" && multipleProps.value) || NO_DATES;

  /** The text the closed field shows. */
  const displayValue = useMemo(() => {
    if (selectionMode === "range") {
      const { startDate, endDate } = range;
      if (!startDate && !endDate) return "";
      const start = startDate
        ? formatDateTime(startDate, "date", locale, relativeLabels)
        : labels.startDate;
      const end = endDate
        ? formatDateTime(endDate, "date", locale, relativeLabels)
        : labels.endDate;
      return `${start} – ${end}`;
    }
    if (selectionMode === "multiple") {
      if (dates.length === 0) return "";
      // A couple of dates fit; beyond that the count is more readable.
      if (dates.length <= 2) {
        return dates
          .map((date) => formatDateTime(date, "date", locale, relativeLabels))
          .join(", ");
      }
      return labels.selectedCount.replace("{{count}}", String(dates.length));
    }
    return singleValue
      ? formatDateTime(
          singleValue,
          mode,
          locale,
          relativeLabels,
          use24HourClock,
        )
      : "";
  }, [
    selectionMode,
    range,
    dates,
    singleValue,
    mode,
    locale,
    relativeLabels,
    use24HourClock,
    labels,
  ]);

  /** The draft handed to the surface when it opens. */
  const selection = useMemo<PickerSelection>(() => {
    if (selectionMode === "range") {
      return { selectionMode: "range", value: range };
    }
    if (selectionMode === "multiple") {
      return { selectionMode: "multiple", value: dates };
    }
    return { selectionMode: "single", value: singleValue };
  }, [selectionMode, range, dates, singleValue]);

  const handleConfirm = useCallback(
    (confirmed: PickerSelection) => {
      if (confirmed.selectionMode === "range") {
        rangeProps.onChange(confirmed.value);
        return;
      }
      if (confirmed.selectionMode === "multiple") {
        multipleProps.onChange(confirmed.value);
        return;
      }
      if (confirmed.value) {
        // A date is a whole day, and the calendar only offers the allowed ones;
        // the bounds' own time of day is for the clock.
        single.onChange(
          mode === "date"
            ? confirmed.value
            : clampDate(confirmed.value, minimumDate, maximumDate),
        );
      }
    },
    // Reading the callbacks off the props object keeps this stable across the
    // three shapes without re-deriving the union on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.onChange, mode, minimumDate, maximumDate],
  );

  // --- Typed entry in the closed field --------------------------------------
  // Only a single calendar date fits in one text box; a range types its two
  // ends inside the dialog, and a time has no unambiguous short form.
  const fieldEditable =
    inputEnabled && mode === "date" && selectionMode === "single";
  const inputHint = getDateInputHint(locale);
  const [inputText, setInputText] = useState<string | null>(null);

  const fieldText =
    inputText ??
    (singleValue && fieldEditable ? formatDateInput(singleValue, locale) : "");

  const [inputError, setInputError] = useState<string | undefined>();

  // A value set by the app (a form reset, a "today" button) replaces what was
  // left half-typed, and its error.
  const valueTime = singleValue?.getTime();
  const [shownTime, setShownTime] = useState(valueTime);
  if (valueTime !== shownTime) {
    setShownTime(valueTime);
    setInputText(null);
    setInputError(undefined);
  }

  const handleInputChange = useCallback((text: string) => {
    setInputText(text);
    setInputError(undefined);
  }, []);

  /** Commits on blur so the field does not fight the user mid-keystroke. */
  const handleInputBlur = useCallback(() => {
    if (inputText === null) return;
    if (!inputText.trim()) {
      setInputText(null);
      setInputError(undefined);
      props.onClear?.();
      return;
    }
    const parsed = parseDateInput(inputText, locale);
    if (!parsed) {
      setInputError(labels.invalidDate);
      return;
    }
    if (isDayDisabled(parsed)) {
      setInputError(labels.dateOutOfRange);
      return;
    }
    setInputError(undefined);
    setInputText(null);
    single.onChange(parsed);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inputText, locale, isDayDisabled, labels, props.onClear, props.onChange]);

  /** Drops any half-typed text so the field re-renders the committed value. */
  const resetInput = useCallback(() => {
    setInputText(null);
    setInputError(undefined);
  }, []);

  return {
    locale,
    labels,
    selectionMode,
    displayValue,
    selection,
    handleConfirm,
    fieldEditable,
    fieldText,
    inputHint,
    inputError,
    handleInputChange,
    handleInputBlur,
    resetInput,
  };
};

/**
 * The field and the surface, wired to one controller: everything the native
 * dialog and the web popover render identically. Each platform file adds only
 * its own shell — a Modal on native, an anchored portal on web — and its own
 * way of opening, so a prop threaded through one cannot be forgotten on the
 * other.
 */
export const usePickerParts = (props: DateTimePickerProps) => {
  const {
    label,
    placeholder,
    fieldVariant,
    mode = "date",
    disabled,
    required,
    error,
    helperText,
    clearable,
    onClear,
    onBlur,
    validRange,
    isDateDisabled,
    labels: labelOverrides,
    firstDayOfWeek,
    minuteInterval,
    use24HourClock,
    defaultInputType,
    scrollMode,
    startYear,
    endYear,
    showToday,
    showOkButton,
    style,
    testID,
    defaultOpen = false,
  } = props;
  const live = props.variant === "static";

  const controller = usePickerController(props);
  const [open, setOpen] = useState(defaultOpen);
  const close = useCallback(() => setOpen(false), []);

  const confirm = (selection: PickerSelection) => {
    close();
    controller.handleConfirm(selection);
  };

  const fieldProps: Omit<PickerFieldProps, "onClick"> = {
    label,
    variant: fieldVariant,
    required,
    displayValue: controller.displayValue,
    placeholder,
    icon: mode === "time" ? "clock-outline" : "calendar-blank-outline",
    active: open,
    disabled,
    error: error ?? controller.inputError,
    helperText,
    clearable,
    onClear: () => {
      controller.resetInput();
      onClear?.();
    },
    clearAccessibilityLabel: controller.labels.clear,
    accessibilityLabel: label ?? controller.labels.openPicker,
    editable: controller.fieldEditable,
    inputValue: controller.fieldText,
    onInputChange: controller.handleInputChange,
    onInputBlur: () => {
      controller.handleInputBlur();
      onBlur?.();
    },
    // The app's own placeholder wins over the typing hint.
    inputPlaceholder: placeholder ?? controller.inputHint,
    openAccessibilityLabel: controller.labels.openPicker,
    style,
    testID,
  };

  const surfaceProps: PickerSurfaceProps = {
    mode,
    fieldLabel: label,
    selection: controller.selection,
    // An inline picker has no dialog to close: each change is the answer.
    onConfirm: live ? controller.handleConfirm : confirm,
    onRequestClose: live ? undefined : close,
    live,
    disabled: live ? disabled : undefined,
    validRange,
    isDateDisabled,
    locale: controller.locale,
    firstDayOfWeek,
    labels: labelOverrides,
    minuteInterval,
    use24HourClock,
    scrollMode,
    startYear,
    endYear,
    showToday,
    showOkButton,
    defaultInputType,
    // The popup's field owns `style` and `testID`; inline there is no field.
    style: live ? style : undefined,
    testID: live ? testID : testID ? `${testID}-surface` : undefined,
  };

  return { controller, open, setOpen, close, fieldProps, surfaceProps };
};
