import React, { useState } from "react";
import { Text } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  BottomSheet,
  Card,
  Dialog,
  Drawer,
  DrawerItem,
  Menu,
  Popover,
  SpeedDial,
  ThemeProvider,
} from "..";

// Where the keyboard starts in an overlay, what it is called, and where a
// click in it goes: what only the DOM shows.
const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);
const pressEscape = () => {
  act(() => {
    fireEvent.keyDown(document, { key: "Escape" });
  });
  act(() => {
    fireEvent.keyUp(document, { key: "Escape" });
  });
};

describe("a Dialog that a click outside closes", () => {
  it("starts on the close icon, not on the scrim behind it", () => {
    const onClose = jest.fn();
    draw(
      <Dialog visible animationType="none" title="Edit" onClose={onClose}>
        Body
      </Dialog>,
    );
    const scrim = screen.getByTestId("dialog-scrim");
    expect(document.activeElement).toBe(screen.getByLabelText("Close"));
    expect(scrim.getAttribute("tabindex")).toBeNull();
    expect(scrim.getAttribute("aria-hidden")).toBe("true");
    fireEvent.click(scrim);
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("the accessible name of an overlay", () => {
  it.each<[string, React.ReactElement]>([
    [
      "Dialog",
      <Dialog key="d" visible animationType="none" title="Filters">
        Body
      </Dialog>,
    ],
    [
      "BottomSheet",
      <BottomSheet key="b" visible title="Filters" onClose={() => {}}>
        <Text>Body</Text>
      </BottomSheet>,
    ],
    [
      "Drawer",
      <Drawer
        key="s"
        variant="swipeable"
        visible
        title="Filters"
        showCloseButton
        onClose={() => {}}
      >
        <Text>Body</Text>
      </Drawer>,
    ],
  ])("is the title of a %s", (_name, ui) => {
    draw(ui);
    expect(screen.getByRole("dialog", { name: "Filters" })).toBeTruthy();
  });
});

describe("a click inside an overlay", () => {
  it.each<[string, React.ReactElement]>([
    [
      "Dialog",
      <Dialog key="d" visible animationType="none" title="Edit">
        Inside
      </Dialog>,
    ],
    [
      "Popover",
      <Popover
        key="p"
        visible
        anchor={<Text>Anchor</Text>}
        onDismiss={() => {}}
      >
        <Text>Inside</Text>
      </Popover>,
    ],
  ])("does not press the card a %s is written in", (_name, overlay) => {
    const onClick = jest.fn();
    draw(<Card onClick={onClick}>{overlay}</Card>);
    fireEvent.click(screen.getByText("Inside"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("does not close a Popover, and one behind it does", () => {
    const onDismiss = jest.fn();
    draw(
      <Popover
        visible
        anchor={<Text>Anchor</Text>}
        onDismiss={onDismiss}
        testID="pop"
      >
        <Text>Inside</Text>
      </Popover>,
    );
    fireEvent.click(screen.getByText("Inside"));
    expect(onDismiss).not.toHaveBeenCalled();
    const backdrop = screen.getByTestId("pop-backdrop");
    expect(backdrop.getAttribute("tabindex")).toBeNull();
    fireEvent.click(backdrop);
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});

describe("Escape", () => {
  it("closes a menu inside a popover, and the popover on the next press", () => {
    const Nested = () => {
      const [outer, setOuter] = useState(true);
      const [inner, setInner] = useState(false);
      return (
        <Popover
          visible={outer}
          onDismiss={() => setOuter(false)}
          anchor={<Text>{outer ? "outer open" : "outer closed"}</Text>}
        >
          <Text onPress={() => setInner(true)}>
            {inner ? "inner open" : "inner closed"}
          </Text>
          <Menu
            visible={inner}
            onClose={() => setInner(false)}
            anchor={<Text>Anchor</Text>}
            items={[{ id: "a", label: "A" }]}
          />
        </Popover>
      );
    };
    draw(<Nested />);
    fireEvent.click(screen.getByText("inner closed"));
    expect(screen.getByText("inner open")).toBeTruthy();
    pressEscape();
    expect(screen.getByText("inner closed")).toBeTruthy();
    expect(screen.getByText("outer open")).toBeTruthy();
    pressEscape();
    expect(screen.getByText("outer closed")).toBeTruthy();
  });

  it("closes an open SpeedDial", () => {
    draw(<SpeedDial mainIcon="plus" actions={[]} defaultOpen />);
    pressEscape();
    expect(screen.getByLabelText("Open actions")).toBeTruthy();
  });
});

it("a Menu's items sit in a menu", () => {
  draw(
    <Menu
      visible
      anchor={<Text>Anchor</Text>}
      items={[{ id: "a", label: "Edit" }]}
      onClose={() => {}}
    />,
  );
  const item = screen.getByRole("menuitem", { name: "Edit" });
  expect(item.closest('[role="menu"]')).not.toBeNull();
});

it("a Menu item with an empty trailing hint puts no text outside a Text", () => {
  const error = jest.spyOn(console, "error").mockImplementation(() => {});
  draw(
    <Menu
      visible
      anchor={<Text>Anchor</Text>}
      items={[{ id: "a", label: "Edit", trailing: "" }]}
      onClose={() => {}}
    />,
  );
  const said = error.mock.calls.map(([message]) => String(message));
  error.mockRestore();
  expect(said.filter((m) => m.includes("Unexpected text node"))).toEqual([]);
});

describe("a sheet whose scrim closes nothing", () => {
  it("does not start the keyboard on that scrim", () => {
    draw(
      <BottomSheet
        visible
        title="Filters"
        showCloseButton
        dismissOnScrimTap={false}
        onClose={() => {}}
        testID="sheet"
      >
        <Text>Body</Text>
      </BottomSheet>,
    );
    expect(
      screen.getByTestId("sheet-scrim").getAttribute("tabindex"),
    ).toBeNull();
    expect(document.activeElement).toBe(screen.getByTestId("sheet-close"));
  });
});

describe("DrawerItem", () => {
  it("disabled, is no anchor the browser could follow", () => {
    draw(
      <Drawer>
        <DrawerItem label="Customers" href="/customers" disabled />
      </Drawer>,
    );
    expect(screen.getByText("Customers").closest("a")).toBeNull();
  });

  it("says its badge after its label", () => {
    draw(
      <Drawer>
        <DrawerItem label="Inbox" badge={24} />
      </Drawer>,
    );
    expect(screen.getByRole("link", { name: "Inbox, 24" })).toBeTruthy();
  });
});
