import React, { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { DatePicker, ThemeProvider, TimePicker } from "..";

// What only the browser shows of the pickers: names, tab stops and keys.
const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);
const at = (h: number, m = 0) => new Date(2026, 2, 10, h, m);

describe("the date and time pickers on the web", () => {
  it("name a field that is not typed in with its value", () => {
    draw(
      <TimePicker
        label="Starts"
        locale="en-US"
        value={at(9)}
        onChange={() => {}}
      />,
    );
    expect(
      screen.getByRole("button", { name: /^Starts, 9:00\sAM$/ }),
    ).toBeTruthy();
  });

  it("work the clock dial with the arrow keys", () => {
    const Clock = () => {
      const [value, setValue] = useState(at(9));
      return (
        <TimePicker
          variant="static"
          locale="en-US"
          value={value}
          onChange={setValue}
        />
      );
    };
    draw(<Clock />);
    const dial = screen.getByRole("slider", { name: "Select time, Hours" });
    expect(dial.tabIndex).toBe(0);
    fireEvent.keyDown(dial, { key: "ArrowUp" });
    expect(dial.getAttribute("aria-valuetext")).toBe("10:00");
    // Enter hands over to the minutes, as lifting the finger does.
    fireEvent.keyDown(dial, { key: "Enter" });
    fireEvent.keyDown(
      screen.getByRole("slider", { name: "Select time, Minutes" }),
      {
        key: "ArrowDown",
      },
    );
    expect(dial.getAttribute("aria-valuetext")).toBe("10:59");
  });

  it("say the day the arrow keys reach", () => {
    draw(
      <DatePicker
        variant="static"
        locale="en-US"
        value={at(0)}
        onChange={() => {}}
        testID="day"
      />,
    );
    const root = screen.getByTestId("day-calendar");
    act(() => root.focus());
    fireEvent.keyDown(root, { key: "ArrowRight" });
    expect(root.querySelector("[aria-live=polite]")?.textContent).toBe(
      "Wednesday, March 11, 2026",
    );
  });

  it("leave a disabled inline calendar out of the keyboard's reach", () => {
    const onChange = jest.fn();
    draw(
      <DatePicker
        variant="static"
        disabled
        locale="en-US"
        value={at(0)}
        onChange={onChange}
        testID="day"
      />,
    );
    const root = screen.getByTestId("day-calendar");
    expect(root.tabIndex).toBe(-1);
    fireEvent.keyDown(root, { key: "ArrowRight" });
    fireEvent.keyDown(root, { key: "Enter" });
    expect(onChange).not.toHaveBeenCalled();
  });
});
