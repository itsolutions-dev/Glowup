import React from "react";
import { fireEvent, render, waitFor } from "@testing-library/react-native";
import { ThemeProvider, Tree, type TreeNode } from "..";
import { resetDevWarnings } from "../components/internal/devWarning";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

afterEach(() => jest.restoreAllMocks());

describe("Tree with checkboxes", () => {
  // A selection saved earlier names nodes whose parents are not loaded yet.
  it("keeps the selected ids it does not know when another box is checked", async () => {
    const onSelectedChange = jest.fn();
    const { getByText } = await draw(
      <Tree
        data={[
          { id: "a", label: "A", hasChildren: true },
          { id: "b", label: "B" },
        ]}
        selectionMode="multiple"
        checkboxes
        defaultSelected={["a/deep"]}
        onSelectedChange={onSelectedChange}
      />,
    );
    await fireEvent.press(getByText("B"));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["a/deep", "b"]);
    await fireEvent.press(getByText("B"));
    expect(onSelectedChange).toHaveBeenLastCalledWith(["a/deep"]);
  });
});

describe("Tree loadChildren", () => {
  // Folder A holds a link C back to A: the tree went round it until the stack ran out.
  it("does not draw a node whose id is already in the tree, and says so", async () => {
    resetDevWarnings();
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    const nodes: Record<string, TreeNode[]> = {
      a: [
        { id: "c", label: "C", hasChildren: true },
        { id: "d", label: "D", children: [{ id: "a", label: "A nested" }] },
      ],
      c: [
        { id: "a", label: "A again", hasChildren: true },
        { id: "e", label: "E" },
      ],
    };
    const { getByText, queryByText } = await draw(
      <Tree
        data={[{ id: "a", label: "A", hasChildren: true }]}
        defaultExpanded={["a", "c", "d"]}
        loadChildren={async ({ id }) => nodes[id]}
      />,
    );
    await waitFor(() => expect(getByText("E")).toBeTruthy());
    expect(getByText("D")).toBeTruthy();
    expect(queryByText("A again")).toBeNull();
    expect(queryByText("A nested")).toBeNull();
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('"a"'));
  });

  it("shows the retry row when loadChildren throws instead of rejecting", async () => {
    const onLoadError = jest.fn();
    const { getByText } = await draw(
      <Tree
        data={[{ id: "a", label: "A", hasChildren: true }]}
        loadChildren={() => {
          throw new Error("no session");
        }}
        onLoadError={onLoadError}
      />,
    );
    await fireEvent.press(getByText("A"));
    await waitFor(() =>
      expect(getByText("Could not load. Try again")).toBeTruthy(),
    );
    expect(onLoadError).toHaveBeenCalledTimes(1);
  });
});

describe("Tree badge", () => {
  it("is read after the row's name", async () => {
    const { getByRole } = await draw(
      <Tree
        data={[{ id: "inbox", label: "Inbox", badge: 12 }]}
        selectionMode="single"
      />,
    );
    expect(
      getByRole("button", { name: "Inbox" }).props.accessibilityValue,
    ).toEqual({ text: "12" });
  });
});
