import React from "react";
import { Text } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import {
  Banner,
  BottomSheet,
  Menu,
  Popover,
  Snackbar,
  SplitButton,
  ThemeProvider,
  Tooltip,
  palettes,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);
const hidden = { includeHiddenElements: true };

beforeEach(() => jest.useFakeTimers());
afterEach(async () => {
  await act(async () => {
    jest.advanceTimersByTime(5000);
  });
  jest.useRealTimers();
});

describe("Banner", () => {
  it("takes the name of its close button and a testID", async () => {
    const onDismiss = jest.fn();
    const view = await draw(
      <Banner
        visible
        message="Offline"
        dismissable
        onDismiss={onDismiss}
        closeLabel="Chiudi avviso"
        testID="offline"
      />,
    );
    expect(view.getByTestId("offline")).toBeTruthy();
    await fireEvent.press(view.getByLabelText("Chiudi avviso"));
    await fireEvent.press(view.getByTestId("offline-close"));
    expect(onDismiss).toHaveBeenCalledTimes(2);
  });

  it('has a "success" type in the success tokens', async () => {
    const view = await draw(<Banner visible message="Saved" type="success" />);
    const out = JSON.stringify(view.toJSON());
    expect(out).toContain(palettes.baseline.light.successContainer);
    expect(out).toContain(palettes.baseline.light.onSuccessContainer);
  });
});

describe("testID", () => {
  it("is on a Snackbar, its action and its close button", async () => {
    const view = await draw(
      <Snackbar
        visible
        message="Deleted"
        action={{ label: "Undo", onClick: () => {} }}
        onClose={() => {}}
        testID="snack"
      />,
    );
    for (const id of ["snack", "snack-action", "snack-close"])
      expect(view.getByTestId(id)).toBeTruthy();
  });

  it("is on a Menu, its card and its items", async () => {
    const onClick = jest.fn();
    const view = await draw(
      <Menu
        visible
        anchor={<Text>More</Text>}
        items={[{ id: "edit", label: "Edit", testID: "edit-row", onClick }]}
        onClose={() => {}}
        testID="menu"
      />,
    );
    expect(view.getByTestId("menu")).toBeTruthy();
    expect(view.getByTestId("menu-card")).toBeTruthy();
    await fireEvent.press(view.getByTestId("edit-row"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("is on a Popover, its card and the layer behind it", async () => {
    const view = await draw(
      <Popover
        visible
        anchor={<Text>More</Text>}
        onDismiss={() => {}}
        testID="pop"
      >
        <Text>Body</Text>
      </Popover>,
    );
    for (const id of ["pop", "pop-card", "pop-backdrop"])
      expect(view.getByTestId(id, hidden)).toBeTruthy();
  });

  it("is on a Tooltip and on its tip", async () => {
    const view = await draw(
      <Tooltip content="Details" testID="tip">
        <Text>i</Text>
      </Tooltip>,
    );
    expect(view.getByTestId("tip")).toBeTruthy();
    await fireEvent(view.getByText("i"), "longPress");
    expect(view.getByTestId("tip-tip")).toBeTruthy();
  });

  it("is on a BottomSheet's scrim and close button", async () => {
    const view = await draw(
      <BottomSheet visible showCloseButton onClose={() => {}} testID="sheet">
        <Text>Body</Text>
      </BottomSheet>,
    );
    expect(view.getByTestId("sheet-close")).toBeTruthy();
    expect(view.getByTestId("sheet-scrim", hidden)).toBeTruthy();
  });
});

describe("SplitButton feedback", () => {
  const split = async (feedback?: boolean) => {
    const kinds: string[] = [];
    const view = await render(
      <ThemeProvider onInteractionFeedback={(kind) => kinds.push(kind)}>
        <SplitButton onPress={() => {}} items={[]} feedback={feedback}>
          Save
        </SplitButton>
      </ThemeProvider>,
    );
    await fireEvent.press(view.getByLabelText("Save"));
    return kinds;
  };

  it("reports the main action as a press", async () => {
    expect(await split()).toEqual(["press"]);
  });

  it("is switched off with feedback={false}", async () => {
    expect(await split(false)).toEqual([]);
  });
});
