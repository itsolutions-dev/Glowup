import React from "react";
import { StyleSheet, Text } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import {
  Banner,
  ChoiceCard,
  ChoiceCardGroup,
  ListItem,
  NumberField,
  Select,
  ThemeProvider,
} from "..";

const flat = (node: { props: { style?: unknown } }) =>
  (StyleSheet.flatten(node.props.style as never) ?? {}) as Record<string, any>;

describe("Banner emphasis", () => {
  const draw = (props = {}) =>
    render(
      <ThemeProvider>
        <Banner
          visible
          type="info"
          message="Already in this list at 412,00 € a thousand."
          {...props}
        />
      </ThemeProvider>,
    );

  it("draws the first occurrence of the text in bold and the rest as it was", async () => {
    const view = await draw({ emphasis: "412,00 €" });
    expect(flat(view.getByText("412,00 €")).fontWeight).toBe("700");
    // The sentence is still one text: the words before, the bold figure, the words after.
    expect(
      view.getByText("Already in this list at 412,00 € a thousand."),
    ).toBeTruthy();
  });

  it("leaves the message plain without it, or when it is not in the message", async () => {
    const plain = await draw();
    expect(
      plain.getByText("Already in this list at 412,00 € a thousand."),
    ).toBeTruthy();
    const missing = await draw({ emphasis: "nowhere" });
    expect(
      missing.getByText("Already in this list at 412,00 € a thousand."),
    ).toBeTruthy();
    expect(missing.queryByText("nowhere")).toBeNull();
  });
});

describe("Select fieldTrailing", () => {
  const options = [
    { label: "Consorzi", value: "c", trailing: <Text>EUR</Text> },
    { label: "Cantine", value: "k", trailing: <Text>USD</Text> },
  ];
  const draw = (props = {}) =>
    render(
      <ThemeProvider>
        <Select options={options} value="c" onChange={() => {}} {...props} />
      </ThemeProvider>,
    );

  it("draws the selected option's trailing on the closed field, only that one", async () => {
    const view = await draw({ fieldTrailing: true });
    expect(view.getByText("EUR")).toBeTruthy();
    expect(view.queryByText("USD")).toBeNull();
  });

  it("leaves the closed field to the label alone by default", async () => {
    const view = await draw();
    expect(view.queryByText("EUR")).toBeNull();
  });
});

describe("ChoiceCard look tile", () => {
  const draw = (selected: boolean, look?: "tile") =>
    render(
      <ThemeProvider>
        <ChoiceCardGroup value={selected ? "a" : null} onChange={() => {}}>
          <ChoiceCard
            value="a"
            title="A mille pezzi"
            note="×1.000 pz"
            icon="cube-outline"
            look={look}
          />
        </ChoiceCardGroup>
      </ThemeProvider>,
    );

  it("is a centred column with a 2 px outline when chosen and no check, where the card has a row and a check", async () => {
    const tile = await draw(true, "tile");
    const card = flat(tile.getByRole("radio"));
    expect(card).toMatchObject({ flexDirection: "column", borderWidth: 2 });
    expect(flat(tile.getByText("×1.000 pz")).textAlign).toBe("center");
    // The text block takes the height of its lines: a zero flex basis would let them overflow the tile.
    const textBlock = tile.getByText("×1.000 pz").parent;
    expect(textBlock).not.toBeNull();
    expect(flat(textBlock!)).toMatchObject({
      flexGrow: 0,
      flexBasis: "auto",
    });
    // The note takes the primary colour once chosen, and stays quiet otherwise.
    const rest = await draw(false, "tile");
    expect(flat(rest.getByRole("radio")).borderWidth).toBe(1);
    expect(flat(rest.getByText("×1.000 pz")).color).not.toBe(
      flat(tile.getByText("×1.000 pz")).color,
    );
    // The default look keeps its row, its 1 px outline and its text start-aligned.
    const plain = await draw(true);
    expect(flat(plain.getByRole("radio"))).toMatchObject({
      flexDirection: "row",
      borderWidth: 1,
    });
    expect(flat(plain.getByText("×1.000 pz")).textAlign).toBeUndefined();
  });

  it("presses like a card", async () => {
    const onChange = jest.fn();
    const view = await render(
      <ThemeProvider>
        <ChoiceCardGroup value={null} onChange={onChange}>
          <ChoiceCard value="a" title="Al pezzo" look="tile" />
        </ChoiceCardGroup>
      </ThemeProvider>,
    );
    await fireEvent.press(view.getByText("Al pezzo"));
    expect(onChange).toHaveBeenCalledWith("a");
  });
});

describe("NumberField prefix and suffix", () => {
  const draw = (props = {}) =>
    render(
      <ThemeProvider>
        <NumberField
          label="Price"
          value={412}
          onChange={() => {}}
          stepper={false}
          {...props}
        />
      </ThemeProvider>,
    );

  it("draws the text before and after the number in the quiet colour, and the number beside them", async () => {
    const view = await draw({ prefix: "€", suffix: "bancali" });
    const colour = flat(view.getByText("€")).color;
    expect(colour).toBe(flat(view.getByText("bancali")).color);
    expect(flat(view.getByLabelText("Price")).flex).toBe(1);
  });

  it("draws nothing around the number by default", async () => {
    const view = await draw();
    expect(view.queryByText("€")).toBeNull();
    expect(flat(view.getByLabelText("Price")).flex).toBeUndefined();
  });
});

describe("ListItem hoverActionsLayout", () => {
  const draw = (props = {}) =>
    render(
      <ThemeProvider>
        <ListItem
          primaryText="Cantine 2026"
          secondaryText="36 righe"
          onClick={() => {}}
          hoverActions={<Text>Duplica</Text>}
          action={<Text>36</Text>}
          {...props}
        />
      </ThemeProvider>,
    );
  // The style of the box that holds the hover actions and the action.
  const slot = (view: Awaited<ReturnType<typeof draw>>) =>
    flat(view.getByText("36").parent as never);

  it("stacks the tools over the value in a column at the end of the row", async () => {
    const view = await draw({ hoverActionsLayout: "stacked" });
    expect(slot(view)).toMatchObject({
      flexDirection: "column",
      alignItems: "flex-end",
    });
    expect(view.getByText("Duplica")).toBeTruthy();
  });

  it("keeps them beside the action on one line by default", async () => {
    const view = await draw();
    expect(slot(view)).toMatchObject({ flexDirection: "row" });
  });
});
