import React from "react";
import { AccessibilityInfo, ScrollView, Text } from "react-native";
import { act, render } from "@testing-library/react-native";
import { Carousel, ThemeProvider } from "..";

type Node = { props: Record<string, any> };

const autoPlay = async (reduced: boolean) => {
  jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(reduced);
  const scrollTo = ScrollView.prototype.scrollTo as unknown as jest.Mock;
  const view = await render(
    <ThemeProvider>
      <Carousel autoPlayInterval={1000}>
        <Text>One</Text>
        <Text>Two</Text>
      </Carousel>
    </ThemeProvider>,
  );
  const frame = view.container.queryAll((n: Node) => !!n.props.onLayout)[0];
  await act(() =>
    frame.props.onLayout({
      nativeEvent: { layout: { width: 300, height: 9 } },
    }),
  );
  scrollTo.mockClear();
  await act(() => jest.advanceTimersByTime(1500));
  const calls = scrollTo.mock.calls.length;
  await view.unmount();
  return calls;
};

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it("stops advancing by itself when the OS asks for reduced motion", async () => {
  expect(await autoPlay(false)).toBe(1);
  expect(await autoPlay(true)).toBe(0);
});
