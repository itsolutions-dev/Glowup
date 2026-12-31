import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { DataGrid, ThemeProvider, type DataGridSection } from "..";

// The list of a DataGrid, counted as it mounts (as in
// data-grid-empty-then-filled.test.tsx, which covers `data`).
let mockListMounts = 0;
let mockSpinnerMounts = 0;
jest.mock("react-native/Libraries/Lists/FlatList", () => {
  const ReactActual = jest.requireActual("react");
  const Actual = jest.requireActual(
    "react-native/Libraries/Lists/FlatList",
  ).default;
  const Counted = ReactActual.forwardRef((props: object, ref: unknown) => {
    ReactActual.useEffect(() => {
      mockListMounts++;
    }, []);
    return ReactActual.createElement(Actual, { ...props, ref });
  });
  return { __esModule: true, default: Counted };
});
jest.mock(
  "react-native/Libraries/Components/ActivityIndicator/ActivityIndicator",
  () => {
    const ReactActual = jest.requireActual("react");
    const Counted = () => {
      ReactActual.useEffect(() => {
        mockSpinnerMounts++;
      }, []);
      return null;
    };
    return { __esModule: true, default: Counted };
  },
);

const columns = [{ id: "name", label: "Name" }];
const section = (key: string, ...ids: number[]): DataGridSection => ({
  key,
  title: key,
  data: ids.map((id) => ({ id, name: `${key} ${id}` })),
});

beforeEach(() => {
  mockListMounts = 0;
  mockSpinnerMounts = 0;
});
afterEach(() => jest.restoreAllMocks());

const grid = (props: Partial<React.ComponentProps<typeof DataGrid>>) => (
  <ThemeProvider>
    <DataGrid columns={columns} height={400} {...props} />
  </ThemeProvider>
);

describe("DataGrid sections", () => {
  it("start a new list when they arrive in a grid mounted empty, not when one is folded", async () => {
    const view = await render(grid({ sections: [] }));
    expect(mockListMounts).toBe(1);
    await view.rerender(grid({ sections: [section("Open", 1, 2)] }));
    expect(mockListMounts).toBe(2);
    await fireEvent.press(view.getByRole("button", { name: /Open/ }));
    expect(view.queryByText("Open 1")).toBeNull();
    expect(mockListMounts).toBe(2);
  });

  it("may hold the same row twice", async () => {
    const error = jest.spyOn(console, "error").mockImplementation(() => {});
    const view = await render(
      grid({ sections: [section("Starred", 1), section("All", 1, 2)] }),
    );
    expect(view.getByText("Starred 1")).toBeTruthy();
    expect(view.getByText("All 1")).toBeTruthy();
    expect(error).not.toHaveBeenCalled();
  });
});

describe("DataGrid loading", () => {
  it("keeps its spinner turning while the screen re-renders", async () => {
    const view = await render(grid({ loading: true }));
    await view.rerender(grid({ loading: true, hover: true }));
    await view.rerender(grid({ loading: true }));
    expect(mockSpinnerMounts).toBe(1);
  });
});

describe("DataGrid row actions on a clickable row", () => {
  // The row is one element for a screen reader: the buttons in it are out of
  // reach, so the row offers them as its own actions.
  it("are actions of the row, the disabled ones left out", async () => {
    const onEdit = jest.fn();
    const onClick = jest.fn();
    const view = await render(
      grid({
        data: [{ id: 1, name: "Home" }],
        onClick,
        rowActions: () => [
          { icon: "arrow-up", label: "Up", onPress: () => {}, disabled: true },
          { icon: "pencil", label: "Edit", onPress: onEdit },
        ],
      }),
    );
    const row = view.getByRole("button", { name: /Home/ });
    const actions = row.props.accessibilityActions as {
      name: string;
      label: string;
    }[];
    expect(actions.map((action) => action.label)).toEqual(["Edit"]);
    await fireEvent(row, "accessibilityAction", {
      nativeEvent: { actionName: actions[0].name },
    });
    expect(onEdit).toHaveBeenCalledTimes(1);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("stay plain buttons when the row is not clickable", async () => {
    const view = await render(
      grid({
        data: [{ id: 1, name: "Home" }],
        rowActions: () => [
          { icon: "pencil", label: "Edit", onPress: () => {} },
        ],
      }),
    );
    expect(view.getByRole("button", { name: "Edit" })).toBeTruthy();
  });
});
