import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { DataGrid, Pagination, Table, TableRow, ThemeProvider } from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

const columns = [{ id: "name", label: "Name", sortable: true }];

/** The row of action buttons: the nearest box drawn at an opacity. */
const actionsBox = (name: string) => {
  let box = screen.getByRole("button", { name }).parentElement as HTMLElement;
  while (!getComputedStyle(box).opacity) box = box.parentElement as HTMLElement;
  return box;
};

describe("DataGrid row actions on the web", () => {
  const original = window.matchMedia;
  afterEach(() => {
    window.matchMedia = original;
  });

  it.each([
    ["shown on a touch screen, where nothing hovers", false, "1"],
    ["hidden until the pointer comes, with a mouse", true, "0"],
  ])("revealed on hover are %s", (_, hovers, opacity) => {
    window.matchMedia = ((query: string) => ({
      matches: query === "(hover: hover)" && hovers,
      addEventListener: () => {},
      removeEventListener: () => {},
    })) as unknown as typeof window.matchMedia;
    draw(
      <DataGrid
        columns={columns}
        data={[{ id: 1, name: "Home" }]}
        revealRowActions="hover"
        rowActions={() => [
          { icon: "pencil", label: "Edit", onPress: () => {} },
        ]}
      />,
    );
    expect(getComputedStyle(actionsBox("Edit")).opacity).toBe(opacity);
  });

  it("never press the row they are on, a disabled one included", () => {
    const onClick = jest.fn();
    const onEdit = jest.fn();
    draw(
      <DataGrid
        columns={columns}
        data={[{ id: 1, name: "Home" }]}
        onClick={onClick}
        rowActions={() => [
          { icon: "pencil", label: "Edit", onPress: onEdit },
          {
            icon: "delete",
            label: "Delete",
            onPress: () => {},
            disabled: true,
          },
        ]}
      />,
    );
    // The browser gives a click on a disabled button's edge to the box under it.
    fireEvent.click(actionsBox("Delete"));
    fireEvent.click(screen.getByRole("button", { name: "Edit" }));
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("Home"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe("Table roles on the web", () => {
  it("a grid and a table of primitives are named by their title", () => {
    draw(
      <>
        <DataGrid columns={columns} data={[]} tableTitle="Users" />
        <Table tableTitle="Invoices">
          <TableRow>{null}</TableRow>
        </Table>
      </>,
    );
    expect(screen.getByRole("table", { name: "Users" })).toBeTruthy();
    expect(screen.getByRole("table", { name: "Invoices" })).toBeTruthy();
  });

  it("a section header is a row with a cell", () => {
    draw(
      <DataGrid
        columns={columns}
        sections={[{ key: "a", title: "Area", data: [] }]}
      />,
    );
    const button = screen.getByRole("button", { name: /Area/ });
    expect(button.closest('[role="cell"]')?.parentElement).toBe(
      button.closest('[role="row"]'),
    );
  });

  it("a row that only highlights has no hand cursor", () => {
    draw(
      <>
        <TableRow hover testID="plain">
          {null}
        </TableRow>
        <TableRow hover onClick={() => {}} testID="pressable">
          {null}
        </TableRow>
      </>,
    );
    const cursor = (id: string) =>
      getComputedStyle(screen.getByTestId(id)).cursor;
    expect(cursor("plain")).toBe("auto");
    expect(cursor("pressable")).toBe("pointer");
  });
});

describe("Pagination's page select on the web", () => {
  it("is a listbox whose current page is selected", () => {
    draw(
      <Pagination
        activePage={2}
        totalPages={3}
        onChange={() => {}}
        pageSelect
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Select page" }));
    const hidden = { hidden: true };
    expect(screen.getByRole("listbox", hidden)).toBeTruthy();
    expect(
      screen
        .getAllByRole("option", hidden)
        .map((option) => option.getAttribute("aria-selected")),
    ).toEqual(["false", "true", "false"]);
  });
});
