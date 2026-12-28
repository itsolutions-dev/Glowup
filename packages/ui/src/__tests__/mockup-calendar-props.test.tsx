import React from "react";
import { StyleSheet } from "react-native";
import { fireEvent, render, within } from "@testing-library/react-native";
import { ButtonGroup, FilterButton, ThemeProvider } from "..";

const OPTIONS = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
];

describe("ButtonGroup height, paddingHorizontal and quietLabels", () => {
  const draw = (props = {}) =>
    render(
      <ThemeProvider>
        <ButtonGroup
          type="segmented"
          size="xs"
          options={OPTIONS}
          value="week"
          onValueChange={() => {}}
          {...props}
        />
      </ThemeProvider>,
    );
  const button = (view: Awaited<ReturnType<typeof draw>>, name: string) =>
    StyleSheet.flatten(view.getByLabelText(name).props.style);

  it("takes its height and the space at its sides from the props instead of the size's", async () => {
    const plain = await draw();
    expect(button(plain, "Day")).toMatchObject({
      height: 32,
      paddingHorizontal: 12,
    });
    const roomy = await draw({ height: 30, paddingHorizontal: 16 });
    expect(button(roomy, "Day")).toMatchObject({
      height: 30,
      paddingHorizontal: 16,
    });
  });

  it("draws the labels that are not picked in the regular weight, the picked one in the label's", async () => {
    const face = (view: Awaited<ReturnType<typeof draw>>, name: string) => {
      const { fontFamily, fontWeight, fontSize } = StyleSheet.flatten(
        within(view.getByLabelText(name)).getByText(name).props.style,
      );
      return { fontFamily, fontWeight, fontSize };
    };
    const plain = await draw();
    expect(face(plain, "Day")).toEqual(face(plain, "Week"));
    const quiet = await draw({ quietLabels: true });
    expect(face(quiet, "Day").fontSize).toBe(14);
    expect(face(quiet, "Day")).not.toEqual(face(quiet, "Week"));
  });
});

describe("FilterButton look strong", () => {
  const draw = (props = {}) =>
    render(
      <ThemeProvider>
        <FilterButton
          label="Filters"
          look="strong"
          width={110}
          onPress={() => {}}
          {...props}
        />
      </ThemeProvider>,
    );

  it("is a fixed-width outlined pill with the funnel at its end, and presses", async () => {
    const onPress = jest.fn();
    const view = await draw({ onPress });
    const pill = view.getByRole("button", { name: "Filters" });
    expect(StyleSheet.flatten(pill.props.style)).toMatchObject({
      width: 110,
      borderWidth: 1,
      backgroundColor: "transparent",
    });
    await fireEvent.press(pill);
    expect(onPress).toHaveBeenCalled();
  });

  it("fills while filtering and writes the count in a pill, the funnel gone", async () => {
    const view = await draw({ count: 3 });
    const pill = view.getByRole("button", { name: "Filters, 3" });
    expect(StyleSheet.flatten(pill.props.style).backgroundColor).not.toBe(
      "transparent",
    );
    expect(within(pill).getByText("3")).toBeTruthy();
  });

  it("leaves the default look as it was: a button, with no fixed width", async () => {
    const view = await render(
      <ThemeProvider>
        <FilterButton label="Filters" onPress={() => {}} />
      </ThemeProvider>,
    );
    expect(
      StyleSheet.flatten(view.getByRole("button").props.style),
    ).not.toHaveProperty("width", 110);
  });
});
