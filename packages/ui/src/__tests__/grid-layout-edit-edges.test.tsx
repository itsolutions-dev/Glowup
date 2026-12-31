import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import {
  GridLayout,
  PortalHost,
  ThemeProvider,
  ViewportProvider,
  type GridLayoutItem,
} from "..";

// The grid of grid-layout-edit.test.tsx: a 100 dp column pitch, a 50 dp row pitch.
const RECTS: Record<string, [number, number, number, number]> = {
  grid: [0, 0, 1190, 400],
  "grid-a|b": [0, 0, 390, 90],
};
const LAYOUT: GridLayoutItem[] = [{ id: "a|b", x: 0, y: 0, w: 4, h: 2 }];
const at = (x: number, y: number) => ({ nativeEvent: { pageX: x, pageY: y } });

beforeEach(() => {
  jest.useFakeTimers();
  for (const component of [View, ScrollView]) {
    jest
      .spyOn(component.prototype as any, "measureInWindow")
      .mockImplementation(function (this: any, cb: any) {
        cb(...(RECTS[this.props?.testID] ?? [0, 0, 0, 0]));
      });
  }
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const setup = async () => {
  const onLayoutChange = jest.fn();
  const view = await render(
    <ThemeProvider>
      <ViewportProvider width={1280}>
        <PortalHost>
          <GridLayout
            editable
            testID="grid"
            selected="a|b"
            layout={LAYOUT}
            gap={10}
            rowHeight={40}
            onLayoutChange={onLayoutChange}
          >
            <Text key="a|b">A</Text>
          </GridLayout>
        </PortalHost>
      </ViewportProvider>
    </ThemeProvider>,
  );
  await fireEvent(view.getByTestId("grid-space"), "layout", {
    nativeEvent: { layout: { x: 0, y: 0, width: 1190, height: 400 } },
  });
  return { view, onLayoutChange };
};

describe("GridLayout editable", () => {
  it("shows where an item lands whatever its id is spelled with", async () => {
    const { view } = await setup();
    const item = view.getByTestId("grid-a|b");
    item.props.onStartShouldSetResponderCapture(at(10, 10));
    item.props.onStartShouldSetResponder(at(10, 10));
    await fireEvent(item, "responderGrant", at(10, 10));
    await act(async () => {
      jest.advanceTimersByTime(250);
    });
    await fireEvent(item, "responderMove", at(10, 160));
    expect(
      StyleSheet.flatten(view.getByTestId("grid-landing").props.style),
    ).toMatchObject({ top: 150, height: 90, left: "0%" });
    expect(
      StyleSheet.flatten(view.getByTestId("grid").props.style).height,
    ).toBe(9 * 40 + 8 * 10);
    await fireEvent(item, "responderTerminate", at(10, 160));
  });

  it("reports no change for a handle pressed and let go, or pulled back", async () => {
    const { view, onLayoutChange } = await setup();
    const east = view.getByLabelText("Resize e");
    await fireEvent(east, "responderGrant", at(390, 45));
    await fireEvent(east, "responderRelease", at(390, 45));
    await fireEvent(east, "responderGrant", at(390, 45));
    await fireEvent(east, "responderMove", at(490, 45));
    await fireEvent(east, "responderRelease", at(392, 45));
    expect(onLayoutChange).not.toHaveBeenCalled();
    await fireEvent(east, "responderGrant", at(390, 45));
    await fireEvent(east, "responderRelease", at(490, 45));
    expect(onLayoutChange).toHaveBeenCalledWith([{ ...LAYOUT[0], w: 5 }]);
  });
});
