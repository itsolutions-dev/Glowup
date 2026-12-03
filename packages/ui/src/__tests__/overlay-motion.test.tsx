import React from "react";
import { AccessibilityInfo, Animated, Text } from "react-native";
import { act, render } from "@testing-library/react-native";
import {
  Dialog,
  Menu,
  Snackbar,
  ThemeProvider,
  useMotion,
  type MenuItem,
} from "..";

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
