import React from "react";
import { AccessibilityInfo, Platform, Text } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import {
  PrevNext,
  ThemeProvider,
  type InteractionFeedbackKind,
  type PrevNextProps,
} from "..";

const draw = (
  props: Partial<PrevNextProps> = {},
  onFeedback?: (kind: InteractionFeedbackKind) => void,
) =>
  render(
    <ThemeProvider onInteractionFeedback={onFeedback}>
      <PrevNext
        label="November 2026"
        onPrevious={() => {}}
        onNext={() => {}}
        {...props}
      />
    </ThemeProvider>,
  );

describe("PrevNext", () => {
  afterEach(() => jest.restoreAllMocks());

  it("steps back and forth from the arrows, named in English by default", async () => {
    const onPrevious = jest.fn();
    const onNext = jest.fn();
    const view = await draw({ onPrevious, onNext });
    expect(view.getByText("November 2026")).toBeTruthy();
    await fireEvent.press(view.getByRole("button", { name: "Previous" }));
    expect(onPrevious).toHaveBeenCalledTimes(1);
    await fireEvent.press(view.getByRole("button", { name: "Next" }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });

  it("disables one side alone", async () => {
    const onPrevious = jest.fn();
    const onNext = jest.fn();
    const view = await draw({ onPrevious, onNext, nextDisabled: true });
    const next = view.getByRole("button", { name: "Next" });
    expect(next).toBeDisabled();
    await fireEvent.press(next);
    expect(onNext).not.toHaveBeenCalled();
    const previous = view.getByRole("button", { name: "Previous" });
    expect(previous).toBeEnabled();
    await fireEvent.press(previous);
    expect(onPrevious).toHaveBeenCalledTimes(1);
  });

  it("names the arrows in the app's language and ids them from testID", async () => {
    const view = await draw({
      previousLabel: "Giorno prima",
      nextLabel: "Giorno dopo",
      testID: "day",
    });
    expect(view.getByTestId("day")).toBeTruthy();
    expect(view.getByTestId("day-previous")).toBe(
      view.getByRole("button", { name: "Giorno prima" }),
    );
    expect(view.getByTestId("day-next")).toBe(
      view.getByRole("button", { name: "Giorno dopo" }),
    );
  });

  it("draws a node label as given", async () => {
    const view = await draw({ label: <Text testID="own">Week 48</Text> });
    expect(view.getByTestId("own")).toBeTruthy();
  });

  it("reaches the 48 dp touch target on a phone, not on the web", async () => {
    const small = await draw({ size: "small", testID: "nav" });
    expect(small.getByTestId("nav-next").props.hitSlop).toBe(8);
    const medium = await draw({ testID: "nav" });
    expect(medium.getByTestId("nav-next").props.hitSlop).toBe(4);
    jest.replaceProperty(Platform, "OS", "web");
    const web = await draw({ size: "small", testID: "nav" });
    expect(web.getByTestId("nav-next").props.hitSlop).toBeUndefined();
  });

  it("reports the press before the handler, unless feedback is off", async () => {
    const kinds: InteractionFeedbackKind[] = [];
    const order: string[] = [];
    const onNext = () => order.push(`next after ${kinds.length}`);
    const view = await draw({ onNext }, (kind) => kinds.push(kind));
    await fireEvent.press(view.getByRole("button", { name: "Next" }));
    expect(kinds).toEqual(["press"]);
    expect(order).toEqual(["next after 1"]);

    const quiet = await draw({ onNext, feedback: false }, (kind) =>
      kinds.push(kind),
    );
    await fireEvent.press(quiet.getByRole("button", { name: "Next" }));
    expect(kinds).toEqual(["press"]);
  });

  it("announces a new label on iOS, not the first one", async () => {
    jest.replaceProperty(Platform, "OS", "ios");
    const announce = jest
      .spyOn(AccessibilityInfo, "announceForAccessibility")
      .mockImplementation(() => {});
    const view = await draw({ label: "November 2026" });
    expect(announce).not.toHaveBeenCalled();
    await view.rerender(
      <ThemeProvider>
        <PrevNext
          label="December 2026"
          onPrevious={() => {}}
          onNext={() => {}}
        />
      </ThemeProvider>,
    );
    expect(announce).toHaveBeenCalledWith("December 2026");
  });
});
