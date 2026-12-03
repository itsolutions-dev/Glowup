import React from "react";
import { AccessibilityInfo, Animated, Text } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import {
  Dialog,
  Menu,
  Pagination,
  Popover,
  Snackbar,
  ThemeProvider,
  useMotion,
  type MenuItem,
} from "..";
import PickerDialog from "../components/DateTimePicker.dialog";

const noop = () => {};

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

/** The `Animated.timing` configs started so far. */
const configs = (timing: jest.SpyInstance) =>
  timing.mock.calls.map(([, config]) => config);

// The reduce-motion read is one promise for the whole app: settle it before the
// component under test mounts, as a real app has by the time a screen opens.
const settleReduceMotion = async (reduced: boolean) => {
  jest
    .spyOn(AccessibilityInfo, "isReduceMotionEnabled")
    .mockResolvedValue(reduced);
  const Probe = () => {
    useMotion();
    return null;
  };
  const { unmount } = await render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );
  await act(async () => {});
  await unmount();
};

/** Whether a press on the node would be swallowed by a `pointerEvents="none"` ancestor. */
const blocked = (node: {
  props: Record<string, any>;
  parent?: any;
}): boolean => {
  for (let n: any = node; n; n = n.parent) {
    if (n.props?.pointerEvents === "none") return true;
  }
  return false;
};

/** The handler the Modal around the node would call on Escape or back. */
const requestClose = (node: { parent?: any }) => {
  for (let n: any = node; n; n = n.parent) {
    if (n.props?.onRequestClose) return n.props.onRequestClose as () => void;
  }
  throw new Error("no Modal above the node");
};

const items: MenuItem[] = [{ id: "edit", label: "Edit" }];
const anchor = <Text>Anchor</Text>;

describe("overlay motion", () => {
  beforeEach(async () => {
    await settleReduceMotion(false);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  describe("Dialog", () => {
    it("enters with medium2", async () => {
      const timing = jest.spyOn(Animated, "timing");
      await draw(
        <Dialog visible onClose={noop} title="T">
          x
        </Dialog>,
      );
      expect(timing).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ duration: 300 }),
      );
    });

    it("exits with short3 and stays mounted until the exit ends", async () => {
      jest.useFakeTimers();
      const timing = jest.spyOn(Animated, "timing");
      const ui = (visible: boolean) => (
        <ThemeProvider>
          <Dialog visible={visible} onClose={noop} title="T">
            x
          </Dialog>
        </ThemeProvider>
      );
      const { rerender, queryByText } = await render(ui(true));
      await act(async () => {
        jest.advanceTimersByTime(300);
      });
      await rerender(ui(false));
      expect(configs(timing).at(-1)).toMatchObject({
        toValue: 0,
        duration: 150,
      });
      expect(queryByText("x")).not.toBeNull();
      await act(async () => {
        jest.advanceTimersByTime(200);
      });
      expect(queryByText("x")).toBeNull();
    });

    it.each([false, true])(
      "takes no presses while it leaves (fullScreen %s)",
      async (fullScreen) => {
        jest.useFakeTimers();
        const ui = (visible: boolean) => (
          <ThemeProvider>
            <Dialog
              visible={visible}
              fullScreen={fullScreen}
              onClose={noop}
              title="T"
            >
              x
            </Dialog>
          </ThemeProvider>
        );
        const { rerender, getByText } = await render(ui(true));
        await act(async () => {
          jest.advanceTimersByTime(400);
        });
        expect(blocked(getByText("x"))).toBe(false);
        await rerender(ui(false));
        expect(blocked(getByText("x"))).toBe(true);
      },
    );

    it("closed before the enter ends unmounts after the exit", async () => {
      jest.useFakeTimers();
      const ui = (visible: boolean) => (
        <ThemeProvider>
          <Dialog visible={visible} onClose={noop} title="T">
            x
          </Dialog>
        </ThemeProvider>
      );
      const { rerender, queryByText } = await render(ui(true));
      await rerender(ui(false));
      await act(async () => {
        jest.advanceTimersByTime(200);
      });
      expect(queryByText("x")).toBeNull();
    });

    it("animationType none does not animate", async () => {
      const timing = jest.spyOn(Animated, "timing");
      const ui = (visible: boolean) => (
        <ThemeProvider>
          <Dialog visible={visible} animationType="none" onClose={noop}>
            x
          </Dialog>
        </ThemeProvider>
      );
      const { rerender, queryByText } = await render(ui(true));
      expect(queryByText("x")).not.toBeNull();
      await rerender(ui(false));
      expect(queryByText("x")).toBeNull();
      expect(timing).not.toHaveBeenCalled();
    });

    it("a full-screen dialog slides with the tokens", async () => {
      const timing = jest.spyOn(Animated, "timing");
      await draw(
        <Dialog visible fullScreen onClose={noop} title="T">
          x
        </Dialog>,
      );
      expect(configs(timing)).toContainEqual(
        expect.objectContaining({ toValue: 1, duration: 300 }),
      );
    });

    it("honours reduce motion", async () => {
      await settleReduceMotion(true);
      const timing = jest.spyOn(Animated, "timing");
      await draw(
        <Dialog visible onClose={noop} title="T">
          x
        </Dialog>,
      );
      expect(timing).toHaveBeenCalled();
      expect(configs(timing).every((c) => c.duration === 0)).toBe(true);
    });
  });

  describe("Menu (Popover)", () => {
    it("enters with medium2", async () => {
      const timing = jest.spyOn(Animated, "timing");
      await draw(<Menu visible anchor={anchor} items={items} onClose={noop} />);
      expect(timing).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({ duration: 300 }),
      );
    });

    it("exits with short3 and unmounts after it", async () => {
      jest.useFakeTimers();
      const ui = (visible: boolean) => (
        <ThemeProvider>
          <Menu
            visible={visible}
            anchor={anchor}
            items={items}
            onClose={noop}
          />
        </ThemeProvider>
      );
      const { rerender, queryByText } = await render(ui(true));
      await act(async () => {
        jest.advanceTimersByTime(300);
      });
      const timing = jest.spyOn(Animated, "timing");
      await rerender(ui(false));
      expect(configs(timing).at(-1)).toMatchObject({
        toValue: 0,
        duration: 150,
      });
      expect(queryByText("Edit")).not.toBeNull();
      await act(async () => {
        jest.advanceTimersByTime(200);
      });
      expect(queryByText("Edit")).toBeNull();
    });
  });

  describe("Escape and Android back while leaving", () => {
    it("a Dialog reports the close once, not again while it leaves", async () => {
      jest.useFakeTimers();
      const onClose = jest.fn();
      const ui = (visible: boolean) => (
        <ThemeProvider>
          <Dialog visible={visible} onClose={onClose} title="T">
            x
          </Dialog>
        </ThemeProvider>
      );
      const { rerender, getByText } = await render(ui(true));
      await act(async () => {
        jest.advanceTimersByTime(400);
      });
      requestClose(getByText("x"))();
      expect(onClose).toHaveBeenCalledTimes(1);
      await rerender(ui(false));
      requestClose(getByText("x"))();
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("a Menu reports the dismiss once, not again while it leaves", async () => {
      jest.useFakeTimers();
      const onClose = jest.fn();
      const ui = (visible: boolean) => (
        <ThemeProvider>
          <Menu
            visible={visible}
            anchor={anchor}
            items={items}
            onClose={onClose}
          />
        </ThemeProvider>
      );
      const { rerender, getByText } = await render(ui(true));
      await act(async () => {
        jest.advanceTimersByTime(400);
      });
      requestClose(getByText("Edit"))();
      expect(onClose).toHaveBeenCalledTimes(1);
      await rerender(ui(false));
      requestClose(getByText("Edit"))();
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  describe("Menu and Popover with reduce motion", () => {
    it("run with duration 0 and close at once", async () => {
      await settleReduceMotion(true);
      jest.useFakeTimers();
      const timing = jest.spyOn(Animated, "timing");
      const ui = (visible: boolean) => (
        <ThemeProvider>
          <Menu
            visible={visible}
            anchor={anchor}
            items={items}
            onClose={noop}
          />
          <Popover visible={visible} anchor={anchor} onDismiss={noop}>
            <Text>Body</Text>
          </Popover>
        </ThemeProvider>
      );
      const { rerender, queryByText } = await render(ui(true));
      expect(queryByText("Edit")).not.toBeNull();
      expect(queryByText("Body")).not.toBeNull();
      await rerender(ui(false));
      expect(timing).toHaveBeenCalled();
      expect(configs(timing).every((c) => c.duration === 0)).toBe(true);
      // One frame, far short of the 150 ms exit: with duration 0 there is no
      // exit to wait for.
      await act(async () => {
        jest.advanceTimersByTime(16);
      });
      expect(queryByText("Edit")).toBeNull();
      expect(queryByText("Body")).toBeNull();
    });
  });

  describe("PickerDialog", () => {
    const ui = (visible: boolean, onClose: () => void = noop) => (
      <ThemeProvider>
        <PickerDialog visible={visible} onClose={onClose} closeLabel="Close">
          <Text>Body</Text>
        </PickerDialog>
      </ThemeProvider>
    );

    it("enters with medium2, exits with short3 and unmounts after it", async () => {
      jest.useFakeTimers();
      const timing = jest.spyOn(Animated, "timing");
      const { rerender, queryByText } = await render(ui(true));
      expect(configs(timing).at(-1)).toMatchObject({
        toValue: 1,
        duration: 300,
      });
      await act(async () => {
        jest.advanceTimersByTime(300);
      });
      await rerender(ui(false));
      expect(configs(timing).at(-1)).toMatchObject({
        toValue: 0,
        duration: 150,
      });
      expect(queryByText("Body")).not.toBeNull();
      await act(async () => {
        jest.advanceTimersByTime(200);
      });
      expect(queryByText("Body")).toBeNull();
    });

    it("takes no presses and reports no second close while it leaves", async () => {
      jest.useFakeTimers();
      const onClose = jest.fn();
      const { rerender, getByText } = await render(ui(true, onClose));
      await act(async () => {
        jest.advanceTimersByTime(400);
      });
      expect(blocked(getByText("Body"))).toBe(false);
      await rerender(ui(false, onClose));
      expect(blocked(getByText("Body"))).toBe(true);
      requestClose(getByText("Body"))();
      expect(onClose).not.toHaveBeenCalled();
    });

    it("honours reduce motion", async () => {
      await settleReduceMotion(true);
      jest.useFakeTimers();
      const timing = jest.spyOn(Animated, "timing");
      const { rerender, queryByText } = await render(ui(true));
      await rerender(ui(false));
      expect(configs(timing).every((c) => c.duration === 0)).toBe(true);
      await act(async () => {
        jest.advanceTimersByTime(16);
      });
      expect(queryByText("Body")).toBeNull();
    });
  });

  describe("Pagination page menu", () => {
    const pages = (onChange: (page: number) => void = noop) => (
      <ThemeProvider>
        <Pagination
          activePage={1}
          totalPages={5}
          onChange={onChange}
          pageSelect
        />
      </ThemeProvider>
    );

    it("enters with medium2, exits with short3 and takes no presses while it leaves", async () => {
      jest.useFakeTimers();
      const timing = jest.spyOn(Animated, "timing");
      const { getByRole, getByLabelText, queryByLabelText } =
        await render(pages());
      await fireEvent.press(getByRole("button", { name: "Select page" }));
      expect(configs(timing).at(-1)).toMatchObject({
        toValue: 1,
        duration: 300,
      });
      await act(async () => {
        jest.advanceTimersByTime(400);
      });
      expect(blocked(getByLabelText("Search page"))).toBe(false);
      await fireEvent.press(getByRole("menuitem", { name: "Page 1" }));
      expect(configs(timing).at(-1)).toMatchObject({
        toValue: 0,
        duration: 150,
      });
      expect(blocked(getByLabelText("Search page"))).toBe(true);
      await act(async () => {
        jest.advanceTimersByTime(200);
      });
      expect(queryByLabelText("Search page")).toBeNull();
    });

    it("honours reduce motion", async () => {
      await settleReduceMotion(true);
      jest.useFakeTimers();
      const timing = jest.spyOn(Animated, "timing");
      const { getByRole, queryByLabelText } = await render(pages());
      await fireEvent.press(getByRole("button", { name: "Select page" }));
      await fireEvent.press(getByRole("menuitem", { name: "Page 1" }));
      expect(configs(timing).every((c) => c.duration === 0)).toBe(true);
      await act(async () => {
        jest.advanceTimersByTime(16);
      });
      expect(queryByLabelText("Search page")).toBeNull();
    });
  });

  describe("Menu leaving", () => {
    it("takes no presses while it leaves", async () => {
      jest.useFakeTimers();
      const ui = (visible: boolean) => (
        <ThemeProvider>
          <Menu
            visible={visible}
            anchor={anchor}
            items={items}
            onClose={noop}
          />
        </ThemeProvider>
      );
      const { rerender, getByText } = await render(ui(true));
      await act(async () => {
        jest.advanceTimersByTime(400);
      });
      expect(blocked(getByText("Edit"))).toBe(false);
      await rerender(ui(false));
      expect(blocked(getByText("Edit"))).toBe(true);
    });
  });

  describe("Snackbar", () => {
    const bar = (visible: boolean) => (
      <ThemeProvider>
        <Snackbar visible={visible} message="Saved" onDismiss={noop} />
      </ThemeProvider>
    );

    it("enters with medium1 and leaves with short4", async () => {
      const timing = jest.spyOn(Animated, "timing");
      const { rerender } = await render(bar(true));
      expect(configs(timing).map((c) => c.duration)).toEqual([250, 250]);
      timing.mockClear();
      await rerender(bar(false));
      expect(configs(timing).map((c) => c.duration)).toEqual([200, 200]);
    });

    it("respects reduce motion", async () => {
      await settleReduceMotion(true);
      const timing = jest.spyOn(Animated, "timing");
      const { rerender } = await render(bar(true));
      await rerender(bar(false));
      expect(timing).toHaveBeenCalled();
      expect(configs(timing).every((c) => c.duration === 0)).toBe(true);
    });
  });
});
