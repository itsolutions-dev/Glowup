import React from "react";
import { Text } from "react-native";
import {
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react-native";
import { ThemeProvider } from "@its/glowup-ui";
import { PivotEngine } from "../index";
import PivotGrid from "../PivotGrid";
import type { PivotConfigurations } from "../grid/props";

const engineFor = () => {
  const engine = new PivotEngine();
  engine.setLocale("en-US");
  engine.setData([
    {
      site: { type: "string", caption: "Site" },
      n: { type: "number", caption: "Count" },
      p: { type: "number", caption: "Prob" },
    },
    { site: "A", n: 5, p: 2 },
    { site: "B", n: 7, p: 3 },
  ]);
  engine.setSlice({
    rows: [{ uniqueName: "site" }],
    columns: [],
    measures: [{ uniqueName: "n", aggregation: "sum" }],
    filters: [],
    expands: { expandAll: true },
  } as never);
  return engine;
};

const show = (
  engine: PivotEngine,
  props: {
    configurations?: PivotConfigurations;
    toolbar?: React.ComponentProps<typeof PivotGrid>["toolbar"];
  },
) =>
  render(
    <ThemeProvider>
      <PivotGrid engine={engine} toolbar {...props} />
    </ThemeProvider>,
  );

describe("PivotGrid toolbar, own items and saved configurations", () => {
  test("toolbar.leading puts the app's own controls in the toolbar", async () => {
    await show(engineFor(), { toolbar: { leading: <Text>Mine</Text> } });
    expect(await screen.findByText("Mine")).toBeTruthy();
    expect(screen.getByLabelText("Fields")).toBeTruthy();
  });

  test("a configuration is created, renamed, saved and deleted through the app's callbacks, after a name or a yes", async () => {
    const onChange = jest.fn();
    const onCreate = jest.fn();
    const onRename = jest.fn();
    const onDelete = jest.fn();
    const onSave = jest.fn();
    await show(engineFor(), {
      configurations: {
        items: [
          { id: "a", name: "By site" },
          { id: "b", name: "Export only" },
        ],
        value: "a",
        onChange,
        onCreate,
        onRename,
        onDelete,
        onSave,
      },
    });
    // The select names the one on show; Save is immediate.
    expect(await screen.findByText("By site")).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Save"));
    expect(onSave).toHaveBeenCalledWith("a");

    // Another one is picked.
    await fireEvent.press(screen.getByTestId("pivot-configurations"));
    await fireEvent.press(
      await screen.findByTestId("pivot-configurations-option-b"),
    );
    expect(onChange).toHaveBeenCalledWith("b");

    // Rename asks for the name first.
    await fireEvent.press(screen.getByLabelText("Rename"));
    const dialog = await screen.findByTestId("pivot-configuration-name");
    await fireEvent.changeText(
      within(dialog).getByDisplayValue("By site"),
      "By team",
    );
    await fireEvent.press(screen.getByTestId("pivot-configuration-confirm"));
    expect(onRename).toHaveBeenCalledWith("a", "By team");

    // «Create new» asks for a name; an empty one cannot be confirmed.
    await fireEvent.press(screen.getByTestId("pivot-configurations"));
    await fireEvent.press(await screen.findByText("Create new"));
    await fireEvent.press(screen.getByTestId("pivot-configuration-confirm"));
    expect(onCreate).not.toHaveBeenCalled();
    await fireEvent.changeText(
      within(
        await screen.findByTestId("pivot-configuration-name"),
      ).getByLabelText("Name"),
      " New one ",
    );
    await fireEvent.press(screen.getByTestId("pivot-configuration-confirm"));
    expect(onCreate).toHaveBeenCalledWith("New one");

    // Delete asks first.
    await fireEvent.press(screen.getByLabelText("Delete"));
    expect(onDelete).not.toHaveBeenCalled();
    await fireEvent.press(await screen.findByText("Delete"));
    expect(onDelete).toHaveBeenCalledWith("a");
  });
});
