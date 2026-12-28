import React from "react";
import { Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import {
  DataGrid,
  DataGridRowCells,
  DragDropProvider,
  PortalHost,
  ThemeProvider,
  type DataGridKey,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(
    <ThemeProvider>
      <PortalHost>{ui}</PortalHost>
    </ThemeProvider>,
  );

const columns = [
  { id: "name", label: "Name", width: 200 },
  { id: "city", label: "City", width: 100 },
];
const rows = [
  { id: 1, name: "Ada", city: "Rome" },
  { id: 2, name: "Bob", city: "Milan" },
  { id: 3, name: "Cy", city: "Turin" },
];

type Node = ReturnType<typeof screen.getByText>;

/** The nearest ancestor (or the node itself) whose props satisfy `test`. */
const upwards = (node: Node | null, test: (p: any) => boolean) => {
  for (let n = node; n; n = n.parent) if (test(n.props)) return n;
  return null;
};

describe("DataGrid lists", () => {
  afterEach(() => jest.restoreAllMocks());

  it("hideHeader leaves out the header row", async () => {
    const plain = await draw(<DataGrid data={rows} columns={columns} />);
    expect(plain.getByText("Name")).toBeTruthy();
    const bare = await draw(
      <DataGrid data={rows} columns={columns} hideHeader />,
    );
    expect(bare.queryByText("Name")).toBeNull();
    expect(bare.getByText("Ada")).toBeTruthy();
  });

  it("a column's flex is its weight in the free width, and wins over width", async () => {
    const out = JSON.stringify(
      (
        await draw(
          <DataGrid
            data={rows}
            columns={[
              { id: "name", label: "Name", flex: 2, width: 50 },
              { id: "city", label: "City", flex: 1 },
              { id: "id", label: "Id", width: 38 },
            ]}
          />,
        )
      ).toJSON(),
    );
    expect(out).toContain(`"flex":2`);
    expect(out).toContain(`"flex":1`);
    expect(out).not.toContain(`"width":50`);
  });

  it("rowStyle may be a function of the row returning any style", async () => {
    const out = JSON.stringify(
      (
        await draw(
          <DataGrid
            data={rows}
            columns={columns}
            rowStyle={(row) => (row.id === 2 ? [{ opacity: 0.42 }] : undefined)}
          />,
        )
      ).toJSON(),
    );
    expect(out.match(/"opacity":0\.42/g)).toHaveLength(1);
  });

  it("selection ticks rows by key and all of them, and bulkBar replaces the header once one is ticked", async () => {
    const onChange = jest.fn();
    const Grid = ({ selected }: { selected: DataGridKey[] }) => (
      <DataGrid
        data={rows}
        columns={columns}
        selection={{ selected, onChange }}
        bulkBar={(keys) => <Text>{`${keys.length} selected`}</Text>}
      />
    );
    const view = await draw(<Grid selected={[]} />);
    expect(screen.getByText("Name")).toBeTruthy();
    await fireEvent.press(screen.getAllByLabelText("Select row")[1]);
    expect(onChange).toHaveBeenLastCalledWith([2]);
    await fireEvent.press(screen.getByLabelText("Select all"));
    expect(onChange).toHaveBeenLastCalledWith([1, 2, 3]);

    await view.rerender(
      <ThemeProvider>
        <PortalHost>
          <Grid selected={[1, 3]} />
        </PortalHost>
      </ThemeProvider>,
    );
    expect(screen.getByText("2 selected")).toBeTruthy();
    expect(screen.queryByText("Name")).toBeNull();
  });

  it("selection draws a ticked row selected", async () => {
    jest.replaceProperty(Platform, "OS", "web");
    const out = JSON.stringify(
      (
        await draw(
          <DataGrid
            data={rows}
            columns={columns}
            selection={{ selected: [1, 3], onChange: () => {} }}
          />,
        )
      ).toJSON(),
    );
    expect(out.match(/"aria-selected":true/g)).toHaveLength(2);
  });

  it("renderSubRows unfolds under its row, lined up with the parent's columns", async () => {
    const onExpandedChange = jest.fn();
    await draw(
      <DataGrid
        data={rows}
        columns={columns}
        onExpandedChange={onExpandedChange}
        renderSubRows={(row) =>
          row.id === 3 ? null : (
            <DataGridRowCells
              cells={{ name: `send of ${row.name}`, city: "x" }}
            />
          )
        }
      />,
    );
    // The row with nothing under it has no chevron.
    expect(screen.getAllByLabelText("Expand")).toHaveLength(2);
    expect(screen.queryByText("send of Ada")).toBeNull();
    await fireEvent.press(screen.getAllByLabelText("Expand")[0]);
    expect(onExpandedChange).toHaveBeenLastCalledWith([1]);
    const sub = screen.getByText("send of Ada");
    expect(
      upwards(sub, (p) => StyleSheet.flatten(p.style)?.width === 200),
    ).toBeTruthy();
    await fireEvent.press(screen.getByLabelText("Collapse"));
    expect(screen.queryByText("send of Ada")).toBeNull();
  });

  it("a sub row's `actions` fill the grid's actions column, drawn as a parent row's are", async () => {
    await draw(
      <DataGrid
        data={rows}
        columns={columns}
        rowActions={(row) => <Text>{`Open ${row.name}`}</Text>}
        rowActionsWidth={60}
        revealRowActions="always"
        expanded={[1]}
        renderSubRows={(row) => (
          <DataGridRowCells
            cells={{ name: `send of ${row.name}` }}
            actions={<Text>Remove</Text>}
          />
        )}
      />,
    );
    const cell = upwards(
      screen.getByText("Remove"),
      (p) => StyleSheet.flatten(p.style)?.width === 60,
    );
    // The column the parent rows' actions are in, and the same width.
    expect(cell).toBeTruthy();
    expect(
      upwards(
        screen.getByText("Open Ada"),
        (p) => StyleSheet.flatten(p.style)?.width === 60,
      ),
    ).toBeTruthy();
  });

  it("footerRow is drawn outside the scrolling rows", async () => {
    await draw(
      <DataGrid
        data={rows}
        columns={columns}
        footerRow={<DataGridRowCells cells={{ name: "Total" }} />}
      />,
    );
    const total = screen.getByText("Total");
    expect(upwards(total, (p) => "keyExtractor" in p)).toBeNull();
    expect(
      upwards(screen.getByText("Ada"), (p) => "keyExtractor" in p),
    ).toBeTruthy();
  });

  it("headerAfterChevron sets the first header label after the chevron's room", async () => {
    const left = (view: Awaited<ReturnType<typeof draw>>) =>
      upwards(view.getByText("Name"), (p) => {
        const style = StyleSheet.flatten(p.style) as { paddingLeft?: number };
        return style?.paddingLeft === 12 + 36;
      });
    const plain = await draw(
      <DataGrid data={rows} columns={columns} renderSubRows={() => <></>} />,
    );
    expect(left(plain)).toBeNull();
    const aligned = await draw(
      <DataGrid
        data={rows}
        columns={columns}
        renderSubRows={() => <></>}
        headerAfterChevron
      />,
    );
    expect(left(aligned)).not.toBeNull();
  });

  it("rowActions given as a node show while the pointer is over the row, and keep their place", async () => {
    jest.replaceProperty(Platform, "OS", "web");
    await draw(
      <DataGrid
        data={rows}
        columns={columns}
        rowActions={(row) => <Text>{`Delete ${row.name}`}</Text>}
      />,
    );
    const opacity = (text: string) =>
      StyleSheet.flatten(
        upwards(
          screen.getByText(text),
          (p) => StyleSheet.flatten(p.style)?.opacity !== undefined,
        )?.props.style,
      ).opacity;
    expect(opacity("Delete Ada")).toBe(0);
    const row = upwards(
      screen.getByText("Delete Ada"),
      (p) => p.onPointerEnter,
    );
    await fireEvent(row!, "pointerEnter");
    expect(opacity("Delete Ada")).toBe(1);
    expect(opacity("Delete Bob")).toBe(0);
  });
});

describe("DataGrid reorderable", () => {
  // The test renderer cannot measure: each view's window rect comes from its testID.
  const RECTS: Record<string, [number, number, number, number]> = {
    "g-rows": [0, 0, 300, 136],
    "g-row-1": [0, 0, 300, 40],
    "g-row-2": [0, 48, 300, 40],
    "g-row-3": [0, 96, 300, 40],
    // A second grid below the first, with the same row keys.
    "h-rows": [0, 300, 300, 136],
    "h-row-1": [0, 300, 300, 40],
    "h-row-2": [0, 348, 300, 40],
    "h-row-3": [0, 396, 300, 40],
  };
  beforeEach(() => {
    jest.useFakeTimers();
    for (const component of [View, ScrollView]) {
      jest
        .spyOn(component.prototype as any, "measureInWindow")
        .mockImplementation(function (this: any, cb: any) {
          cb(...(RECTS[this.props?.testID] ?? [0, 0, 0, 0]));
        });
    }
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const at = (x: number, y: number) => ({
    nativeEvent: { pageX: x, pageY: y },
  });

  it("moves a row dropped among the others: onReorder gets from and to, as splice does", async () => {
    const onReorder = jest.fn();
    await draw(
      <DataGrid
        testID="g"
        data={rows}
        columns={columns}
        reorderable
        onReorder={onReorder}
      />,
    );
    const first = screen.getByTestId("g-row-1");
    first.props.onStartShouldSetResponderCapture(at(20, 20));
    await fireEvent(first, "responderGrant", at(20, 20));
    await act(async () => {
      jest.advanceTimersByTime(250);
    });
    await fireEvent(first, "responderMove", at(20, 130));
    await fireEvent(first, "responderRelease", at(20, 130));
    expect(onReorder).toHaveBeenCalledWith(0, 2);
  });

  it("scopes a row's drag id to its grid: two grids with the same row keys in one provider do not collide", async () => {
    const onFirst = jest.fn();
    const onSecond = jest.fn();
    await render(
      <ThemeProvider>
        <PortalHost>
          <DragDropProvider>
            <DataGrid
              testID="g"
              data={rows}
              columns={columns}
              reorderable
              onReorder={onFirst}
            />
            <DataGrid
              testID="h"
              data={rows}
              columns={columns}
              reorderable
              onReorder={onSecond}
            />
          </DragDropProvider>
        </PortalHost>
      </ThemeProvider>,
    );
    const row = screen.getByTestId("g-row-1");
    row.props.onStartShouldSetResponderCapture(at(20, 20));
    await fireEvent(row, "responderGrant", at(20, 20));
    await act(async () => {
      jest.advanceTimersByTime(250);
    });
    await fireEvent(row, "responderMove", at(20, 130));
    await fireEvent(row, "responderRelease", at(20, 130));
    expect(onFirst).toHaveBeenCalledWith(0, 2);
    expect(onSecond).not.toHaveBeenCalled();
  });
});
