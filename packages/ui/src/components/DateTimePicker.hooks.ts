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
    inputEnabled: inputAllowed = true,
    showIcon = true,
    dateFormat = "text",
  } = props;
  // The icon is what opens a field you type in; without it the whole row opens
  // the picker, so the field is not typed in.
  const inputEnabled = inputAllowed && showIcon;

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

  const range = selectionMode === "range" ? rangeProps.value : EMPTY_RANGE;
  const dates = useMemo(
    () => (selectionMode === "multiple" ? multipleProps.value : []),
    [selectionMode, multipleProps.value],
  );

  /** The text the closed field shows. */
  const displayValue = useMemo(() => {
    if (selectionMode === "range") {
      const { startDate, endDate } = range;
      if (!startDate && !endDate) return "";
      // `dateFormat="numeric"` writes the two ends as digits, as it does a single date.
      const write = (date: Date) =>
        dateFormat === "numeric"
          ? formatDateInput(date, locale)
          : formatDateTime(date, "date", locale, relativeLabels);
      const start = startDate ? write(startDate) : labels.startDate;
      const end = endDate ? write(endDate) : labels.endDate;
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
    if (!single.value) return "";
    if (dateFormat === "numeric" && mode === "date")
      return formatDateInput(single.value, locale);
    // A date and a time: the day as digits, then the time as the picker writes it.
    if (dateFormat === "numeric" && mode === "datetime")
      return `${formatDateInput(single.value, locale)} ${formatDateTime(single.value, "time", locale, relativeLabels)}`;
    return formatDateTime(single.value, mode, locale, relativeLabels);
  }, [
    dateFormat,
    selectionMode,
    range,
    dates,
    single.value,
    mode,
    locale,
    relativeLabels,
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
    return { selectionMode: "single", value: single.value };
  }, [selectionMode, range, dates, single.value]);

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
        single.onChange(clampDate(confirmed.value, minimumDate, maximumDate));
      }
    },
    // Reading the callbacks off the props object keeps this stable across the
    // three shapes without re-deriving the union on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [props.onChange, minimumDate, maximumDate],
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
    (single.value && fieldEditable
      ? formatDateInput(single.value, locale)
      : "");

  const [inputError, setInputError] = useState<string | undefined>();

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
    minimumDate,
    maximumDate,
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
    density,
    showIcon = true,
    fieldVariant,
    mode = "date",
    disabled,
    required,
    error,
    helperText,
    clearable,
    onClear,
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
    density,
    icon: showIcon
      ? mode === "time"
        ? "clock-outline"
        : "calendar-blank-outline"
      : undefined,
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
    onInputBlur: controller.handleInputBlur,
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
