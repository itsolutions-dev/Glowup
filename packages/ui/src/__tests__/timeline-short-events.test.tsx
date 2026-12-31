import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { DayTimeline, PortalHost, ThemeProvider } from "..";
import type { DayTimelineEvent } from "..";
import {
  overlapLanes,
  verticalPlacement,
} from "../components/internal/timeGrid";

const at = (h: number, m = 0) => new Date(2026, 10, 2, h, m);
const event = (start: Date, end: Date): DayTimelineEvent => ({
  id: 1,
  title: "Visit",
  start,
  end,
});
const point = (y: number) => ({ nativeEvent: { pageX: 0, pageY: y } });

const draw = async (
  e: DayTimelineEvent,
  onEventChange: jest.Mock,
  endHour = 20,
) => {
  const view = await render(
    <ThemeProvider>
      <PortalHost>
        <DayTimeline
          layout="grid"
          days={[at(0)]}
          events={[e]}
          endHour={endHour}
          onEventChange={onEventChange}
          resizable
          testID="tl"
        />
      </PortalHost>
    </ThemeProvider>,
  );
  const foot = view.getByTestId("tl-resize-1");
  return async (from: number, to: number) => {
    await fireEvent(foot, "responderGrant", point(from));
    await fireEvent(foot, "responderMove", point(to));
    await fireEvent(foot, "responderRelease", point(to));
  };
};

describe("the foot of an event in the grid", () => {
  it("leaves an event off the step as it is when it is only tapped", async () => {
    const spy = jest.fn();
    const drag = await draw(event(at(9), at(9, 50)), spy);
    await drag(100, 101);
    expect(spy).not.toHaveBeenCalled();
    await drag(100, 124);
    expect(spy).toHaveBeenCalledTimes(1);
  });

  it("does not cut an event that runs past the grid's end", async () => {
    const spy = jest.fn();
    const drag = await draw(event(at(17), at(19)), spy, 18);
    await drag(100, 148);
    expect(spy).not.toHaveBeenCalled();
    // An hour up at 48 dp an hour.
    await drag(100, 52);
    expect(spy.mock.calls[0][1]).toEqual({ start: at(17), end: at(18) });
  });
});

describe("events in the grid's geometry", () => {
  it("leaves out an event that ends when the grid begins", () => {
    expect(
      verticalPlacement({ start: at(7), end: at(8) }, 8, 20, 48, 20),
    ).toBeNull();
    // One with no length at that hour is still on the grid.
    expect(
      verticalPlacement({ start: at(8), end: at(8) }, 8, 20, 48, 20),
    ).toEqual({ top: 0, height: 20 });
  });

  it("puts side by side events too short to be drawn one under the other", () => {
    const short = [
      { start: at(9), end: at(9, 10) },
      { start: at(9, 10), end: at(9, 20) },
    ];
    // At 48 dp an hour the shortest card, 20 dp, covers 25 minutes.
    expect(overlapLanes(short, 25)).toEqual([
      { lane: 0, lanes: 2 },
      { lane: 1, lanes: 2 },
    ]);
  });
});
