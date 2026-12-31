import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  DragDropProvider,
  Draggable,
  GridLayout,
  ThemeProvider,
  Tree,
  ViewportProvider,
  type TreeNode,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);
describe("Tree on the web", () => {
  it("retries a failed load from the keyboard, and gives the focus back to the row", async () => {
    const loadChildren = jest
      .fn<Promise<TreeNode[]>, [TreeNode]>()
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce([{ id: "kid", label: "Kid" }]);
    draw(
      <Tree
        data={[{ id: "root", label: "Root", hasChildren: true }]}
        defaultExpanded={["root"]}
        loadChildren={loadChildren}
      />,
    );
    const retry = await screen.findByRole("button", { name: /Try again/ });
    expect(retry.tabIndex).toBe(0);
    act(() => retry.focus());
    // A <button>: the browser clicks it for Enter and Space, jsdom does not.
    expect(retry.tagName).toBe("BUTTON");
    fireEvent.click(retry);
    expect(await screen.findByText("Kid")).toBeTruthy();
    expect(loadChildren).toHaveBeenCalledTimes(2);
    expect(document.activeElement).toBe(
      screen.getByRole("treeitem", { name: "Root" }),
    );
  });

  it("steps through the labels when one letter is typed again quickly", () => {
    draw(
      <Tree
        data={["Alpha", "Beta", "Atlas", "Acorn"].map((label) => ({
          id: label,
          label,
        }))}
      />,
    );
    const item = (name: string) => screen.getByRole("treeitem", { name });
    act(() => item("Alpha").focus());
    fireEvent.keyDown(item("Alpha"), { key: "a" });
    expect(document.activeElement).toBe(item("Atlas"));
    fireEvent.keyDown(item("Atlas"), { key: "a" });
    expect(document.activeElement).toBe(item("Acorn"));
  });

  it("still finds a label that starts with a doubled letter", () => {
    draw(
      <Tree
        data={["Atlas", "Alpha", "Aardvark"].map((label) => ({
          id: label,
          label,
        }))}
      />,
    );
    const item = (name: string) => screen.getByRole("treeitem", { name });
    act(() => item("Atlas").focus());
    fireEvent.keyDown(item("Atlas"), { key: "a" });
    fireEvent.keyDown(document.activeElement!, { key: "a" });
    expect(document.activeElement).toBe(item("Aardvark"));
  });

  it("names a row by its label and its count", () => {
    draw(<Tree data={[{ id: "inbox", label: "Inbox", badge: 12 }]} />);
    expect(screen.getByRole("treeitem", { name: "Inbox 12" })).toBeTruthy();
  });
});

describe("Draggable on the web", () => {
  it("is pressed by Enter and Space, but not by a key in a control inside it", () => {
    const onPress = jest.fn();
    draw(
      <DragDropProvider>
        <Draggable id="a" testID="a" onPress={onPress}>
          <input aria-label="inside" />
        </Draggable>
      </DragDropProvider>,
    );
    const item = screen.getByTestId("a");
    expect(item.tabIndex).toBe(0);
    // Prevented, or Space would scroll the page.
    expect(fireEvent.keyDown(item, { key: " " })).toBe(false);
    fireEvent.keyDown(item, { key: "Enter" });
    fireEvent.keyDown(item, { key: "a" });
    fireEvent.keyDown(screen.getByLabelText("inside"), { key: "Enter" });
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it("disabled takes no key and says so", () => {
    const onPress = jest.fn();
    draw(
      <DragDropProvider>
        <Draggable id="a" testID="a" onPress={onPress} disabled>
          x
        </Draggable>
      </DragDropProvider>,
    );
    fireEvent.keyDown(screen.getByTestId("a"), { key: "Enter" });
    expect(onPress).not.toHaveBeenCalled();
    expect(screen.getByTestId("a").getAttribute("aria-disabled")).toBe("true");
  });

  it("lets an item of an editable GridLayout be selected from the keyboard", () => {
    const onSelect = jest.fn();
    draw(
      <ViewportProvider width={1280}>
        <GridLayout
          editable
          testID="grid"
          onSelect={onSelect}
          layout={[{ id: "a", x: 0, y: 0, w: 4, h: 2 }]}
        >
          <span key="a">A</span>
        </GridLayout>
      </ViewportProvider>,
    );
    fireEvent.keyDown(screen.getByTestId("grid-a"), { key: "Enter" });
    expect(onSelect).toHaveBeenCalledWith("a");
    expect(screen.getByLabelText("Resize e")).toBeTruthy();
  });
});
