import React from "react";
import { Platform, Text } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import { HoverCard, ThemeProvider } from "..";

const card = (props: Partial<React.ComponentProps<typeof HoverCard>>) => (
  <ThemeProvider>
    <HoverCard
      content={<Text>Ada Lovelace</Text>}
      testID="hc"
      openDelay={0}
      closeDelay={0}
      {...props}
    >
      <Text>@ada</Text>
    </HoverCard>
  </ThemeProvider>
);

describe("a disabled HoverCard on the web", () => {
  beforeEach(() => {
    jest.replaceProperty(Platform, "OS", "web");
    (globalThis as Record<string, unknown>).document = {
      addEventListener: () => {},
      removeEventListener: () => {},
    };
  });
  afterEach(() => jest.restoreAllMocks());

  it("reports no opening, and does not appear once enabled", async () => {
    const onOpenChange = jest.fn();
    const view = await render(card({ disabled: true, onOpenChange }));
    await fireEvent(view.getByTestId("hc"), "pointerEnter");
    await fireEvent(view.getByTestId("hc"), "pointerLeave");
    expect(onOpenChange).not.toHaveBeenCalled();
    await view.rerender(card({ disabled: false, onOpenChange }));
    expect(view.queryByText("Ada Lovelace")).toBeNull();
  });

  it("closed by `disabled`, it does not come back when enabled again", async () => {
    const view = await render(card({}));
    await fireEvent(view.getByTestId("hc"), "pointerEnter");
    expect(view.getByText("Ada Lovelace")).toBeTruthy();
    await view.rerender(card({ disabled: true }));
    expect(view.queryByText("Ada Lovelace")).toBeNull();
    await view.rerender(card({ disabled: false }));
    expect(view.queryByText("Ada Lovelace")).toBeNull();
    await act(async () => {});
  });
});

it("a HoverCard writes no generated id on iOS and Android", async () => {
  const view = await render(card({ defaultOpen: true }));
  expect(view.getByTestId("hc-card").props.nativeID).toBeUndefined();
  expect(view.getByTestId("hc").props["aria-describedby"]).toBeUndefined();
});
