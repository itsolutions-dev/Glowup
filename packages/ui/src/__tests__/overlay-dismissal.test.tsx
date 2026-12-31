import React from "react";
import { Animated, PanResponder, StyleSheet, Text } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import {
  BottomSheet,
  Drawer,
  DrawerItem,
  Menu,
  Popover,
  ThemeProvider,
} from "..";
import { runRealAnimations } from "./__fixtures__/realAnimations";

// How the overlays let go of the screen: what closes a popover and what does
// not, and a sheet or a drawer touched while it is already on its way out.
const wrap = (ui: React.ReactElement, bottom = 0) => (
  <SafeAreaProvider
    initialMetrics={{
      frame: { x: 0, y: 0, width: 390, height: 844 },
      insets: { top: 0, left: 0, right: 0, bottom },
    }}
  >
    <ThemeProvider>{ui}</ThemeProvider>
  </SafeAreaProvider>
);
const hidden = { includeHiddenElements: true };

type Node = {
  type: string;
  props: Record<string, any>;
  parent?: Node | null;
};
const flat = (node: unknown) =>
  (StyleSheet.flatten((node as Node).props.style) ?? {}) as Record<string, any>;

describe("Popover", () => {
  const popover = (onDismiss: () => void) => (
    <Popover
      visible
      anchor={<Text>Anchor</Text>}
      onDismiss={onDismiss}
      testID="pop"
    >
      <Text>Saturday 3 May</Text>
    </Popover>
  );

  it("stays open on a press on its own content", async () => {
    const onDismiss = jest.fn();
    const view = await render(wrap(popover(onDismiss)));
    await fireEvent.press(view.getByText("Saturday 3 May"));
    expect(onDismiss).not.toHaveBeenCalled();
  });

  it("closes on a press on the layer behind it", async () => {
    const onDismiss = jest.fn();
    const view = await render(wrap(popover(onDismiss)));
    await fireEvent.press(view.getByTestId("pop-backdrop", hidden));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  // An accessible element hides what is inside it from VoiceOver.
  it("puts no accessible element around a menu's items", async () => {
    const view = await render(
      wrap(
        <Menu
          visible
          anchor={<Text>Anchor</Text>}
          items={[{ id: "a", label: "Edit" }]}
          onClose={() => {}}
        />,
      ),
    );
    const item = view.getByRole("button", { name: "Edit" }) as unknown as Node;
    const around: unknown[] = [];
    for (let n = item.parent; n; n = n.parent)
      if (n.props?.accessible) around.push(n);
    expect(around).toHaveLength(0);
  });

  it("closes on VoiceOver's escape gesture, the layer behind it being hidden", async () => {
    const onDismiss = jest.fn();
    const view = await render(wrap(popover(onDismiss)));
    await fireEvent(view.getByTestId("pop-card"), "accessibilityEscape");
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });

  it("leaves its content free to grow after it was measured", async () => {
    const view = await render(wrap(popover(() => {})));
    const card = () => view.getByTestId("pop-card");
    const before = flat(card()).maxWidth;
    await fireEvent(card(), "layout", {
      nativeEvent: { layout: { width: 120, height: 40 } },
    });
    expect(flat(card()).maxWidth).toBe(before);
    expect(before).toBeGreaterThan(300);
  });
});

describe("BottomSheet", () => {
  const handlers = (root: { queryAll: (p: (n: any) => boolean) => any[] }) =>
    root.queryAll((n) => !!n.props.onMoveShouldSetResponder)[0].props;
  const touch = (pageY: number) => ({ nativeEvent: { pageY } });
  const sheet = (visible: boolean, props = {}, bottom = 0) =>
    wrap(
      <BottomSheet visible={visible} onClose={() => {}} testID="s" {...props}>
        <Text>Content</Text>
      </BottomSheet>,
      bottom,
    );

  beforeEach(() => {
    jest.useFakeTimers();
    runRealAnimations();
  });
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });
  const wait = (ms: number) =>
    act(async () => {
      jest.advanceTimersByTime(ms);
    });

  it.each([
    ["a tap on the handle", 0],
    ["a short drag", 40],
    ["a long drag", 300],
  ])("still goes away after %s while it is closing", async (_name, dy) => {
    const view = await render(sheet(true));
    await wait(2000);
    await view.rerender(sheet(false));
    await wait(80);
    const handle = handlers(view.container);
    await act(async () => {
      handle.onResponderGrant(touch(100));
      if (dy) handle.onResponderMove(touch(100 + dy));
      handle.onResponderRelease(touch(100 + dy));
    });
    await wait(3000);
    expect(view.queryByText("Content", hidden)).toBeNull();
  });

  it("goes back up when the app does not close it after a long drag", async () => {
    const onClose = jest.fn();
    const view = await render(sheet(true, { onClose }));
    await wait(2000);
    const spring = jest.mocked(Animated.spring);
    spring.mockClear();
    const handle = handlers(view.container);
    await act(async () => {
      handle.onResponderGrant(touch(100));
      handle.onResponderMove(touch(400));
      handle.onResponderRelease(touch(400));
    });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(spring.mock.calls.filter(([, c]) => c.toValue === 0)).toHaveLength(
      1,
    );
    await wait(2000);
  });

  it("does not close when the system takes the drag over", async () => {
    const onClose = jest.fn();
    const view = await render(sheet(true, { onClose }));
    await wait(2000);
    const handle = handlers(view.container);
    await act(async () => {
      handle.onResponderGrant(touch(100));
      handle.onResponderMove(touch(400));
      handle.onResponderTerminate(touch(400));
    });
    expect(onClose).not.toHaveBeenCalled();
    await wait(2000);
  });

  // With the keyboard open the window is shorter than the sheet's own limit:
  // a sheet that cannot shrink runs its title off the top.
  it("shrinks to the room there is, and keeps clear of the system bar", async () => {
    const card = (view: { container: any }) =>
      flat(
        view.container.queryAll(
          (n: Node) => n.props.accessibilityViewIsModal === true,
        )[0],
      );
    const plain = card(await render(sheet(true)));
    expect(plain.flexShrink).toBe(1);
    expect(plain.paddingBottom).toBe(24);
    const barred = card(await render(sheet(true, {}, 48)));
    expect(barred.paddingBottom).toBeGreaterThan(48);
    await wait(2000);
  });
});

describe("a swipeable Drawer", () => {
  type Config = Record<string, (e: unknown, g: object) => any>;
  const drawer = (visible: boolean) =>
    wrap(
      <Drawer variant="swipeable" visible={visible} onClose={() => {}}>
        <DrawerItem label="Inbox" />
      </Drawer>,
    );
  const drag = (dx: number) => ({ dx, dy: 0, vx: 0, vy: 0 });

  beforeEach(() => {
    jest.useFakeTimers();
    runRealAnimations();
  });
  afterEach(() => {
    jest.restoreAllMocks();
    jest.useRealTimers();
  });
  const wait = (ms: number) =>
    act(async () => {
      jest.advanceTimersByTime(ms);
    });

  it("claims no drag while it is closing", async () => {
    const create = jest.spyOn(PanResponder, "create");
    const view = await render(drawer(true));
    const config = create.mock.calls.at(-1)![0] as unknown as Config;
    expect(config.onMoveShouldSetPanResponder({}, drag(-40))).toBe(true);
    await view.rerender(drawer(false));
    expect(config.onMoveShouldSetPanResponder({}, drag(-40))).toBe(false);
    create.mockRestore();
    await wait(2000);
  });

  it.each([-40, -300])(
    "still goes away when a drag of %d px ends after the app closed it",
    async (dx) => {
      const create = jest.spyOn(PanResponder, "create");
      const view = await render(drawer(true));
      await wait(1000);
      const config = create.mock.calls.at(-1)![0] as unknown as Config;
      await act(async () => {
        config.onPanResponderGrant({}, drag(0));
        config.onPanResponderMove({}, drag(dx / 2));
      });
      await view.rerender(drawer(false));
      await wait(80);
      await act(async () => {
        config.onPanResponderMove({}, drag(dx));
        config.onPanResponderRelease({}, drag(dx));
      });
      await wait(2000);
      expect(view.queryByText("Inbox", hidden)).toBeNull();
      create.mockRestore();
    },
  );

  it("draws no close control on a scrim that closes nothing", async () => {
    const view = await render(
      wrap(
        <Drawer variant="swipeable" visible testID="nav">
          <DrawerItem label="Inbox" />
        </Drawer>,
      ),
    );
    const scrim = view.getByTestId("nav-scrim", hidden).props;
    expect(scrim.accessible).toBeUndefined();
    expect(scrim.accessibilityElementsHidden).toBe(true);
    await wait(1000);
  });
});
