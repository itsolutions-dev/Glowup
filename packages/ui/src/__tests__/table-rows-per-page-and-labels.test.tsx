import React from "react";
import { StyleSheet, Text } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import {
  DataGrid,
  Table,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  ThemeProvider,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

const columns = [{ id: "name", label: "Name", sortable: true }];
const data = [
  { id: 1, name: "Ada" },
  { id: 2, name: "Grace" },
  { id: 3, name: "Linus" },
];

describe.each([
  ["Table", Table],
  ["DataGrid", DataGrid],
] as const)("%s", (_, Component) => {
  // NaN is never equal to itself: the page was reset on every render, forever.
  it.each([
    ["NaN, from an empty field", NaN],
    ["Infinity, an `All` option", Infinity],
    ["0", 0],
  ])("draws every row, unpaged, with rowsPerPage %s", async (_name, count) => {
    const { getByText, queryByLabelText } = await draw(
      <Component columns={columns} data={data} rowsPerPage={count} />,
    );
    expect(getByText("Ada")).toBeTruthy();
    expect(getByText("Linus")).toBeTruthy();
    expect(queryByLabelText("Pagination")).toBeNull();
  });

  it("translates its pager through labels", async () => {
    const { getByLabelText, getByText } = await draw(
      <Component
        columns={columns}
        data={data}
        rowsPerPage={2}
        labels={{ pagination: { next: "Pagina successiva" } }}
      />,
    );
    await fireEvent.press(getByLabelText("Pagina successiva"));
    expect(getByText("Linus")).toBeTruthy();
    // What is left out stays English.
    expect(getByLabelText("Previous page")).toBeTruthy();
  });
});

describe("Table around its own primitives", () => {
  it("takes tableTitle, width and height with children too", async () => {
    const { getByText, getByTestId } = await draw(
      <Table testID="table" tableTitle="Invoices" width={320} height={200}>
        <TableHead testID="head">
          <TableRow>
            <TableHeaderCell testID="header">Name</TableHeaderCell>
          </TableRow>
        </TableHead>
        <TableRow>
          <TableCell testID="cell">Ada</TableCell>
        </TableRow>
      </Table>,
    );
    const table = getByTestId("table");
    expect(table.props["aria-label"] ?? table.props.accessibilityLabel).toBe(
      "Invoices",
    );
    expect(StyleSheet.flatten(table.props.style)).toMatchObject({
      width: 320,
      height: 200,
    });
    expect(getByText("Invoices")).toBeTruthy();
    for (const id of ["head", "header", "cell"])
      expect(getByTestId(id)).toBeTruthy();
  });
});

describe("DataGrid's own words", () => {
  const two = [
    { id: "name", label: "Nome $&", sortable: true },
    { id: "icon", label: <Text>*</Text>, sortable: true },
  ];

  it("names the sort and reorder buttons from labels", async () => {
    const { getByRole } = await draw(
      <DataGrid
        columns={two}
        data={[]}
        onSort={() => {}}
        onColumnReorder={() => {}}
        labels={{
          sort: "Ordina per {{column}}",
          moveLeft: "Sposta {{column}} a sinistra",
          moveRight: "Sposta {{column}} a destra",
          column: "colonna",
        }}
      />,
    );
    for (const name of [
      "Ordina per Nome $&",
      "Sposta Nome $& a destra",
      "Ordina per colonna",
      "Sposta colonna a sinistra",
    ])
      expect(getByRole("button", { name })).toBeTruthy();
  });

  it("is named by its title, drawn once", async () => {
    const { getAllByText, getByTestId } = await draw(
      <DataGrid testID="grid" tableTitle="Users" columns={two} data={[]} />,
    );
    const grid = getByTestId("grid");
    expect(grid.props["aria-label"] ?? grid.props.accessibilityLabel).toBe(
      "Users",
    );
    expect(getAllByText("Users")).toHaveLength(1);
  });

  it("offers no sort button while nothing listens to onSort", async () => {
    const { queryByRole } = await draw(<DataGrid columns={two} data={[]} />);
    expect(queryByRole("button", { name: /Sort by/ })).toBeNull();
  });
});
