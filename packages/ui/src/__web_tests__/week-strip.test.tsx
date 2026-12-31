import React from "react";
import { render, screen } from "@testing-library/react";
import { ThemeProvider, WeekStrip } from "..";

it("says which day is chosen", () => {
  render(
    <ThemeProvider>
      <WeekStrip
        value={new Date(2026, 10, 3)}
        onChange={() => {}}
        locale="en-US"
      />
    </ThemeProvider>,
  );
  const day = (name: string) =>
    screen
      .getByRole("button", { name: new RegExp(name) })
      .getAttribute("aria-pressed");
  expect(day("November 3")).toBe("true");
  expect(day("November 4")).toBe("false");
});
