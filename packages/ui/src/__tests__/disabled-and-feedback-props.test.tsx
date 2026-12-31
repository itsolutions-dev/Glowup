import React from "react";
import { StyleSheet, Text } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import {
  Accordion,
  Button,
  ButtonGroup,
  Card,
  ChipGroup,
  ThemeProvider,
} from "..";

const options = [
  { value: "a", label: "A" },
  { value: "b", label: "B" },
];

const draw = (ui: React.ReactElement, onFeedback?: (kind: string) => void) =>
  render(
    <ThemeProvider onInteractionFeedback={onFeedback}>{ui}</ThemeProvider>,
  );

describe("disabled", () => {
  it("Accordion: the header does not toggle, and says so", async () => {
    const onClick = jest.fn();
    const view = await draw(
      <Accordion title="More" disabled onClick={onClick}>
        Body
      </Accordion>,
    );
    const header = view.getByRole("button");
    expect(header.props.accessibilityState).toMatchObject({
      disabled: true,
      expanded: false,
    });
    await fireEvent.press(header);
    expect(onClick).not.toHaveBeenCalled();
    expect(view.queryByText("Body")).toBeNull();
  });

  it.each([
    ["ButtonGroup", ButtonGroup, "onValueChange"],
    ["ChipGroup", ChipGroup, "onChange"],
  ])("%s: every option", async (_name, Group: any, handler) => {
    const onChange = jest.fn();
    const view = await draw(
      <Group
        options={options}
        value="a"
        disabled
        {...{ [handler]: onChange }}
      />,
    );
    const items = view.getAllByRole("radio");
    expect(items).toHaveLength(2);
    for (const item of items) {
      expect(item.props.accessibilityState).toMatchObject({ disabled: true });
      await fireEvent.press(item);
    }
    expect(onChange).not.toHaveBeenCalled();
  });

  it("Card: the area does not press, its actions still do", async () => {
    const onClick = jest.fn();
    const onAction = jest.fn();
    const view = await draw(
      <Card testID="card" onClick={onClick} disabled>
        <Text>Body</Text>
        <Card.Actions>
          <Button onClick={onAction}>Go</Button>
        </Card.Actions>
      </Card>,
    );
    const area = view.getByTestId("card");
    expect(area.props.accessibilityState).toMatchObject({ disabled: true });
    await fireEvent.press(area);
    expect(onClick).not.toHaveBeenCalled();
    await fireEvent.press(view.getByText("Go"));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("Card: faded, pressable or not", async () => {
    for (const onClick of [undefined, () => {}]) {
      const view = await draw(
        <Card testID="card" onClick={onClick} disabled>
          <Text>Body</Text>
        </Card>,
      );
      expect(
        StyleSheet.flatten(view.getByTestId("card").props.style).opacity,
      ).toBe(0.38);
    }
  });
});

describe("feedback", () => {
  it.each([
    ["ButtonGroup", ButtonGroup, "onValueChange", "multiSelect"],
    ["ChipGroup", ChipGroup, "onChange", "multiple"],
  ])("%s reports a choice, a toggle, or nothing", async (...args) => {
    const [, Group, handler, many] = args as [string, any, string, string];
    const kinds: string[] = [];
    const press = async (props: object) => {
      const view = await draw(
        <Group options={options} {...{ [handler]: () => {} }} {...props} />,
        (kind) => kinds.push(kind),
      );
      await fireEvent.press(view.getByLabelText("B"));
    };
    await press({ value: "a" });
    await press({ value: [], [many]: true });
    expect(kinds).toEqual(["selection", "toggle"]);
    await press({ value: "a", feedback: false });
    expect(kinds).toHaveLength(2);
  });
});
