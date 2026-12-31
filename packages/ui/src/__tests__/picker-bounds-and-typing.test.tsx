import React, { useState } from "react";
import { StyleSheet } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import { DatePicker, DateTimePicker, ThemeProvider, TimePicker } from "..";
import type { DateTimePickerProps, ValidRange } from "..";
import ClockPicker from "../components/ClockPicker";
import {
  applyRangeSelection,
  parseDateInput,
  resolveBounds,
} from "../components/DateTimePicker.shared";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);
const dayLabel = (date: Date) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "full" }).format(date);

const Clock = ({
  initial,
  spy,
  ...rest
}: {
  initial: Date;
  spy: (date: Date) => void;
} & Partial<React.ComponentProps<typeof ClockPicker>>) => {
  const [value, setValue] = useState(initial);
  return (
    <ClockPicker
      locale="en-US"
      {...rest}
      value={value}
      onChange={(next) => {
        spy(next);
        setValue(next);
      }}
    />
  );
};

const at = (h: number, m: number, day = 10) => new Date(2026, 2, day, h, m);

describe("typing a time", () => {
  it("takes two digits, one key at a time", async () => {
    const spy = jest.fn();
    const screen = await draw(
      <Clock
        initial={at(9, 0)}
        spy={spy}
        inputType="keyboard"
        use24HourClock
      />,
    );
    const minutes = screen.getByLabelText("Minutes");
    await fireEvent(minutes, "focus");
    await fireEvent.changeText(minutes, "3");
    // What was typed stays as typed, or the second digit has no room.
    expect(minutes.props.value).toBe("3");
    await fireEvent.changeText(minutes, "30");
    expect(spy).toHaveBeenLastCalledWith(at(9, 30));

    await fireEvent.changeText(minutes, "");
    expect(minutes.props.value).toBe("");
    await fireEvent(minutes, "blur");
    expect(minutes.props.value).toBe("30");
  });

  it("reaches an hour whose first digit is out of range", async () => {
    const spy = jest.fn();
    const screen = await draw(
      <Clock
        initial={at(15, 0)}
        spy={spy}
        inputType="keyboard"
        use24HourClock
        minimumDate={at(14, 0)}
      />,
    );
    const hours = screen.getByLabelText("Hours");
    await fireEvent(hours, "focus");
    await fireEvent.changeText(hours, "1");
    expect(spy).not.toHaveBeenCalled();
    expect(hours.props.value).toBe("1");
    await fireEvent.changeText(hours, "14");
    expect(spy).toHaveBeenLastCalledWith(at(14, 0));
  });
});

describe("a time bound on its own day", () => {
  it("lets the hour of the bound be picked, bringing the minutes inside", async () => {
    const spy = jest.fn();
    const screen = await draw(
      <Clock
        initial={at(10, 0)}
        spy={spy}
        inputType="keyboard"
        use24HourClock
        minimumDate={at(23, 30)}
      />,
    );
    await fireEvent.changeText(screen.getByLabelText("Hours"), "23");
    expect(spy).toHaveBeenLastCalledWith(at(23, 30));
  });

  it("offers PM when any time in it is allowed", async () => {
    const spy = jest.fn();
    const screen = await draw(
      <Clock initial={at(10, 0)} spy={spy} minimumDate={at(23, 30)} />,
    );
    await fireEvent.press(screen.getByLabelText("PM"));
    expect(spy).toHaveBeenLastCalledWith(at(23, 30));
    expect(screen.getByLabelText("AM")).toBeDisabled();
  });

  it("keeps the whole last day when the end is a bare date", () => {
    const { maximumDate } = resolveBounds({ endDate: new Date(2026, 11, 31) });
    expect(maximumDate).toEqual(new Date(2026, 11, 31, 23, 59, 59, 999));
    // A bound with a time is that time.
    expect(resolveBounds({ endDate: at(18, 0) }).maximumDate).toEqual(
      at(18, 0),
    );
  });
});

describe("the am and pm labels", () => {
  it("are the app's when it gives them", async () => {
    const screen = await draw(
      <TimePicker
        variant="static"
        locale="en-US"
        value={at(9, 0)}
        onChange={() => {}}
        labels={{ am: "mattina", pm: "sera" }}
      />,
    );
    expect(screen.getByText("mattina")).toBeTruthy();
    expect(screen.getByText("sera")).toBeTruthy();
  });
});

describe("the calendar's years", () => {
  const month = (screen: Awaited<ReturnType<typeof draw>>, text: string) =>
    screen.queryByText(text);

  it("stop the arrows at endYear", async () => {
    const screen = await draw(
      <DatePicker
        variant="static"
        locale="en-US"
        value={new Date(2030, 11, 5)}
        onChange={() => {}}
        endYear={2030}
      />,
    );
    expect(screen.getByLabelText("Next month")).toBeDisabled();
    await fireEvent.press(screen.getByLabelText("Next month"));
    expect(month(screen, "December 2030")).toBeTruthy();
  });

  it("disable the years outside startYear and endYear", async () => {
    const screen = await draw(
      <DatePicker
        variant="static"
        locale="en-US"
        value={new Date(2025, 5, 5)}
        onChange={() => {}}
        startYear={2024}
        endYear={2026}
      />,
    );
    await fireEvent.press(screen.getByLabelText("Select year"));
    expect(screen.getByText("2023")).toBeDisabled();
    expect(screen.getByText("2024")).toBeEnabled();
    expect(screen.getByText("2027")).toBeDisabled();
  });

  it("open inside them when there is no value", async () => {
    const screen = await draw(
      <DatePicker
        variant="static"
        locale="en-US"
        value={null}
        onChange={() => {}}
        startYear={2000}
        endYear={2010}
      />,
    );
    expect(month(screen, "December 2010")).toBeTruthy();
  });

  it("reach a value older than the default hundred years", async () => {
    const screen = await draw(
      <DatePicker
        variant="static"
        locale="en-US"
        value={new Date(1900, 4, 5)}
        onChange={() => {}}
      />,
    );
    expect(month(screen, "May 1900")).toBeTruthy();
    expect(
      screen.getByLabelText(dayLabel(new Date(1900, 4, 5))),
    ).toBeSelected();
  });
});

describe("values that are not there", () => {
  it("a range or a set without a value is empty, not a crash", async () => {
    const none = undefined as any;
    const screen = await draw(
      <>
        <DatePicker
          label="Period"
          selectionMode="range"
          value={none}
          onChange={() => {}}
        />
        <DatePicker
          label="Days"
          selectionMode="multiple"
          value={none}
          onChange={() => {}}
        />
      </>,
    );
    expect(screen.getByText("Period")).toBeTruthy();
    expect(screen.getByText("Days")).toBeTruthy();
  });

  it("an invalid date is no date", async () => {
    const screen = await draw(
      <DateTimePicker
        label="When"
        placeholder="Pick one"
        mode="datetime"
        value={new Date(NaN)}
        onChange={() => {}}
      />,
    );
    expect(screen.getByText("Pick one")).toBeTruthy();
  });
});

describe("typed dates", () => {
  it("wait for a whole year", () => {
    expect(parseDateInput("15/03/202", "it-IT")).toBeNull();
    expect(parseDateInput("15/03/20244", "it-IT")).toBeNull();
    expect(parseDateInput("15/03/24", "it-IT")).toEqual(new Date(2024, 2, 15));
    expect(parseDateInput("15/03/2024", "it-IT")).toEqual(
      new Date(2024, 2, 15),
    );
  });

  it("carry their day to the clock of a datetime picker", async () => {
    const onChange = jest.fn();
    const screen = await draw(
      <DateTimePicker
        mode="datetime"
        label="When"
        locale="en-US"
        defaultOpen
        defaultInputType="keyboard"
        value={at(9, 0)}
        onChange={onChange}
      />,
    );
    await fireEvent.changeText(
      screen.getByPlaceholderText("MM/DD/YYYY"),
      "03/20/2026",
    );
    await fireEvent.press(screen.getByText("OK"));
    // The way back to the calendar step names the day that was typed.
    expect(screen.getByText(/Mar 20/)).toBeTruthy();
    await fireEvent.press(screen.getByText("OK"));
    expect(onChange).toHaveBeenCalledWith(at(9, 0, 20));
  });

  it("drop a wrong text when the app sets another value", async () => {
    const Field = ({ value }: { value: Date | null }) => (
      <ThemeProvider>
        <DatePicker
          label="Day"
          locale="en-US"
          value={value}
          onChange={() => {}}
        />
      </ThemeProvider>
    );
    const screen = await render(<Field value={null} />);
    const input = screen.getByLabelText("Day");
    await fireEvent.changeText(input, "99/99/2026");
    await fireEvent(input, "blur");
    expect(screen.getByText("Not a valid date")).toBeTruthy();
    await screen.rerender(<Field value={new Date(2026, 2, 10)} />);
    expect(screen.queryByText("Not a valid date")).toBeNull();
    expect(screen.getByLabelText("Day").props.value).toBe("03/10/2026");
  });

  it("report leaving the field through onBlur", async () => {
    const onBlur = jest.fn();
    const screen = await draw(
      <DatePicker
        label="Day"
        locale="en-US"
        value={null}
        onChange={() => {}}
        onBlur={onBlur}
      />,
    );
    await fireEvent(screen.getByLabelText("Day"), "blur");
    expect(onBlur).toHaveBeenCalledTimes(1);
  });
});

describe("what a pick returns", () => {
  it("is midnight in date mode, today included", async () => {
    const onChange = jest.fn();
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const range: ValidRange = {
      startDate: new Date(today.getTime() + 60 * 60 * 1000),
    };
    const props: DateTimePickerProps = {
      variant: "static",
      locale: "en-US",
      value: null,
      onChange,
      validRange: range,
    };
    const screen = await draw(<DatePicker {...props} />);
    await fireEvent.press(screen.getByLabelText(dayLabel(today)));
    expect(onChange).toHaveBeenCalledWith(today);
  });

  it("is a range that never ends before it starts", () => {
    const { startDate, endDate } = applyRangeSelection(
      { startDate: at(14, 0), endDate: null },
      at(0, 0),
    );
    expect(startDate).toEqual(at(0, 0));
    expect(endDate).toEqual(at(0, 0));
  });
});

describe("use24HourClock", () => {
  it("reaches the text of the field", async () => {
    const screen = await draw(
      <TimePicker
        label="At"
        locale="en-US"
        use24HourClock
        value={at(14, 30)}
        onChange={() => {}}
      />,
    );
    expect(screen.getByText("14:30")).toBeTruthy();
  });
});

describe('a disabled variant="static" picker', () => {
  it("disables its days, its arrows and its clock", async () => {
    const screen = await draw(
      <>
        <DatePicker
          variant="static"
          disabled
          locale="en-US"
          value={at(0, 0)}
          onChange={() => {}}
        />
        <TimePicker
          variant="static"
          disabled
          locale="en-US"
          value={at(9, 0)}
          onChange={() => {}}
          testID="time"
        />
      </>,
    );
    expect(screen.getByLabelText(dayLabel(at(0, 0, 12)))).toBeDisabled();
    expect(screen.getByLabelText("Next month")).toBeDisabled();
    expect(screen.getByLabelText("PM")).toBeDisabled();
    expect(
      screen.getByTestId("time-clock-dial").props.accessibilityState,
    ).toEqual({ disabled: true });
    expect(StyleSheet.flatten(screen.getByTestId("time").props.style)).toEqual(
      expect.objectContaining({ opacity: 0.38 }),
    );
  });
});

describe("the clock dial for a screen reader", () => {
  it("is named and steps with increment and decrement, over what is out of range", async () => {
    const spy = jest.fn();
    const screen = await draw(
      <Clock
        initial={at(9, 0)}
        spy={spy}
        testID="clock"
        minimumDate={at(9, 0)}
      />,
    );
    const dial = screen.getByTestId("clock-dial");
    expect(dial.props.accessibilityLabel).toBe("Select time, Hours");
    const step = (actionName: string) =>
      fireEvent(dial, "accessibilityAction", { nativeEvent: { actionName } });
    await step("increment");
    expect(spy).toHaveBeenLastCalledWith(at(10, 0));
    await step("decrement");
    expect(spy).toHaveBeenLastCalledWith(at(9, 0));
    // 08:00 is out of range, and so is every hour before it: around to 23:00.
    await step("decrement");
    expect(spy).toHaveBeenLastCalledWith(at(23, 0));
  });
});
