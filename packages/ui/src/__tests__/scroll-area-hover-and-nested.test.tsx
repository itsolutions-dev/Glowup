import React from "react";
import { Platform, StyleSheet } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import { ScrollArea, ThemeProvider } from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);
const hidden = { includeHiddenElements: true };

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

describe("ScrollArea", () => {
  it("does not hold the scrollbar open when it goes away under the pointer (web)", async () => {
    jest.useFakeTimers();
    jest.replaceProperty(Platform, "OS", "web");
    const view = await draw(
      <ScrollArea testID="sa" type="scroll" scrollHideDelay={300} />,
    );
    const viewport = () => view.getByTestId("sa-viewport", hidden);
    const bar = () => view.queryByTestId("sa-scrollbar-vertical", hidden);
    const content = (height: number) =>
      fireEvent(viewport(), "contentSizeChange", 300, height);
    const scroll = (y: number) =>
      fireEvent.scroll(viewport(), {
        nativeEvent: { contentOffset: { x: 0, y } },
      });
    const wait = (ms: number) =>
      act(async () => {
        jest.advanceTimersByTime(ms);
      });
    await fireEvent(viewport(), "layout", {
      nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 400 } },
    });
    await content(1600);
    await scroll(20);
    await fireEvent(bar()!, "pointerEnter");
    // The content shrinks to fit: no pointerleave comes from a removed bar.
    await content(200);
    expect(bar()).toBeNull();
    await content(1600);
    await scroll(40);
    await wait(301);
    expect(StyleSheet.flatten(bar()!.props.style).pointerEvents).toBe("none");
  });

  it("gives both scroll views of orientation=both what decides a touch", async () => {
    const view = await draw(
      <ScrollArea
        testID="sa"
        orientation="both"
        scrollEnabled={false}
        keyboardShouldPersistTaps="handled"
      />,
    );
    for (const id of ["sa-viewport", "sa-viewport-x"]) {
      const { props } = view.getByTestId(id, hidden);
      expect(props.scrollEnabled).toBe(false);
      expect(props.keyboardShouldPersistTaps).toBe("handled");
    }
  });
});
