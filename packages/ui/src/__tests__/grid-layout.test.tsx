import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import { GridLayout, ThemeProvider, ViewportProvider } from "..";

const LAYOUT = [
  { id: "b", x: 6, y: 0, w: 6, h: 4 },
  { id: "a", x: 0, y: 0, w: 6, h: 2 },
  { id: "c", x: 0, y: 2, w: 3, h: 1 },
  { id: "y", x: 3, y: 2, w: 3, h: 1 }, // no child
];

const draw = (width: number) =>
  render(
    <ThemeProvider>
      <ViewportProvider width={width}>
        <GridLayout testID="grid" layout={LAYOUT}>
          <Text key="a">A</Text>
          <Text key="b">B</Text>
          <Text key="c">C</Text>
          <Text key="z">Z</Text>
        </GridLayout>
      </ViewportProvider>
    </ThemeProvider>,
  );

const scrolls = (view: { toJSON: () => unknown }) =>
  JSON.stringify(view.toJSON()).includes("RCTScrollView");

const flat = (node: any) => StyleSheet.flatten(node.props.style);

describe("GridLayout", () => {
  it("places each child at its cells", async () => {
    const view = await draw(1280);
    expect(flat(view.getByTestId("grid"))).toMatchObject({ height: 240 }); // 4 rows
    expect(flat(view.getByTestId("grid-a"))).toMatchObject({
      position: "absolute",
      left: "0%",
      marginLeft: 0,
      right: "50%",
      marginRight: 8,
      top: 0,
      height: 112,
    });
    expect(flat(view.getByTestId("grid-c"))).toMatchObject({
      top: 128,
      height: 48,
    });
  });

  it("lets a page scroll and a tap land through an item's own scroll view", async () => {
    const view = await draw(1280);
    // Content a row and more taller than its cell: the item scrolls it.
    await fireEvent(view.getByTestId("grid-a").children[0] as any, "layout", {
      nativeEvent: { layout: { height: 200 } },
    });
    expect(scrolls(view)).toBe(true);
    // The view that scrolls an item's overflow: no bounce (iOS would take
    // every vertical pan for it), and a tap reaches a control with the
    // keyboard up instead of only closing the keyboard.
    // Only the two props: printing the whole props (children included) on a
    // failure exhausts jest's memory.
    const { bounces, keyboardShouldPersistTaps } = (
      view.getByTestId("grid-a").children[0] as any
    ).props;
    expect({ bounces, keyboardShouldPersistTaps }).toEqual({
      bounces: false,
      keyboardShouldPersistTaps: "handled",
    });
  });

  it("draws a bounded item clipped, with no scroll view", async () => {
    const view = await render(
      <ThemeProvider>
        <ViewportProvider width={1280}>
          <GridLayout
            testID="grid"
            layout={[{ id: "a", x: 0, y: 0, w: 6, h: 2, bounded: true }]}
          >
            <View key="a" style={{ height: 400 }} />
          </GridLayout>
        </ViewportProvider>
      </ThemeProvider>,
    );
    const item = view.getByTestId("grid-a");
    expect(scrolls(view)).toBe(false);
    expect(flat(item)).toMatchObject({ height: 112, overflow: "hidden" });
  });

  it("takes fills in columns that do not touch to the bottom, bounded", async () => {
    const view = await render(
      <ThemeProvider>
        <ViewportProvider width={1280}>
          <GridLayout
            testID="grid"
            fillHeight={800}
            layout={[
              { id: "a", x: 0, y: 2, w: 7, h: 1, fill: true },
              { id: "b", x: 7, y: 0, w: 3, h: 1, fill: true },
            ]}
          >
            <View key="a" style={{ height: 2000 }} />
            <View key="b" />
          </GridLayout>
        </ViewportProvider>
      </ThemeProvider>,
    );
    const a = flat(view.getByTestId("grid-a"));
    const b = flat(view.getByTestId("grid-b"));
    expect(a.top + a.height).toBe(800);
    expect(b.top + b.height).toBe(800);
    expect(a).toMatchObject({ overflow: "hidden" });
    expect(flat(view.getByTestId("grid"))).toMatchObject({ height: 800 });
    expect(scrolls(view)).toBe(false);
  });

  it("divides the room into fitRows rows, the given row height being the least", async () => {
    const draw = (fillHeight: number) =>
      render(
        <ThemeProvider>
          <ViewportProvider width={1280}>
            <GridLayout
              testID="grid"
              fitRows={15}
              rowHeight={40}
              gap={12}
              fillHeight={fillHeight}
              layout={[{ id: "a", x: 0, y: 1, w: 6, h: 2 }]}
            >
              <View key="a" />
            </GridLayout>
          </ViewportProvider>
        </ThemeProvider>,
      );
    const tall = await draw(900);
    expect(flat(tall.getByTestId("grid-a"))).toMatchObject({
      top: 60,
      height: 108,
    });
    const short = await draw(500);
    expect(flat(short.getByTestId("grid-a"))).toMatchObject({
      top: 52,
      height: 92,
    });
  });

  it("follows a window that gets shorter when it measures its own room", async () => {
    const view = await render(
      <ThemeProvider>
        <ViewportProvider width={1280}>
          <GridLayout
            testID="grid"
            layout={[
              { id: "a", x: 0, y: 0, w: 6, h: 1 },
              { id: "b", x: 0, y: 1, w: 6, h: 2, fill: true },
            ]}
          >
            <View key="a" />
            <View key="b" />
          </GridLayout>
        </ViewportProvider>
      </ThemeProvider>,
    );
    const room = async (height: number) =>
      fireEvent(view.getByTestId("grid"), "layout", {
        nativeEvent: { layout: { height } },
      });
    const fill = () => flat(view.getByTestId("grid-b"));
    // Its rows are 112 tall under a 48 row and a gap: 176 in all.
    await room(900);
    expect(fill().top + fill().height).toBe(900);
    await room(400);
    expect(fill().top + fill().height).toBe(400);
    expect(flat(view.getByTestId("grid"))).toMatchObject({
      flex: 1,
      minHeight: 176,
    });
  });

  it("divides a room that changes again into fitRows rows", async () => {
    const grid = (fillHeight: number) => (
      <ThemeProvider>
        <ViewportProvider width={1280}>
          <GridLayout
            testID="grid"
            fitRows={15}
            rowHeight={40}
            gap={12}
            fillHeight={fillHeight}
            layout={[{ id: "a", x: 0, y: 1, w: 6, h: 2 }]}
          >
            <View key="a" />
          </GridLayout>
        </ViewportProvider>
      </ThemeProvider>
    );
    const view = await render(grid(900));
    expect(flat(view.getByTestId("grid-a"))).toMatchObject({ height: 108 });
    await view.rerender(grid(500));
    expect(flat(view.getByTestId("grid-a"))).toMatchObject({
      top: 52,
      height: 92,
    });
    await view.rerender(grid(1200));
    expect(flat(view.getByTestId("grid-a"))).toMatchObject({
      top: 80,
      height: 148,
    });
  });

  it("draws an overflow of up to a gap as it is, with no scroll view", async () => {
    const native = Platform.OS;
    Platform.OS = "web";
    try {
      await smallOverflow();
    } finally {
      Platform.OS = native;
    }
  });

  const smallOverflow = async () => {
    const view = await render(
      <ThemeProvider>
        <ViewportProvider width={1280}>
          <GridLayout
            testID="grid"
            layout={[{ id: "a", x: 0, y: 0, w: 6, h: 1 }]}
          >
            <View key="a" style={{ height: 56 }} />
          </GridLayout>
        </ViewportProvider>
      </ThemeProvider>,
    );
    await fireEvent(view.getByTestId("grid-a").children[0] as any, "layout", {
      nativeEvent: { layout: { height: 56 } },
    });
    const item = view.getByTestId("grid-a");
    expect(scrolls(view)).toBe(false);
    expect(flat(item)).toMatchObject({ height: 48, overflow: "visible" });
  };

  it("keeps the child mounted as its overflow crosses the gap", async () => {
    const native = Platform.OS;
    for (const os of ["web", native] as const) {
      Platform.OS = os;
      let mounts = 0;
      const Grows = () => {
        React.useEffect(() => {
          mounts += 1;
        }, []);
        return <View />;
      };
      const view = await render(
        <ThemeProvider>
          <ViewportProvider width={1280}>
            <GridLayout
              testID="grid"
              layout={[{ id: "a", x: 0, y: 0, w: 6, h: 1 }]}
            >
              <Grows key="a" />
            </GridLayout>
          </ViewportProvider>
        </ThemeProvider>,
      );
      for (const height of [56, 200, 56, 300]) {
        await fireEvent(
          view.getByTestId("grid-a").children[0] as any,
          "layout",
          { nativeEvent: { layout: { height } } },
        );
      }
      expect(mounts).toBe(1);
      await view.unmount();
    }
    Platform.OS = native;
  });

  it("gives a bounded item its rows on a phone, so a flex child is not taken for hidden", async () => {
    const view = await render(
      <ThemeProvider>
        <ViewportProvider width={360}>
          <GridLayout
            testID="grid"
            layout={[
              { id: "a", x: 0, y: 0, w: 12, h: 2, bounded: true },
              { id: "b", x: 0, y: 2, w: 12, h: 1 },
            ]}
          >
            <View key="a" style={{ flex: 1 }} />
            <Text key="b">B</Text>
          </GridLayout>
        </ViewportProvider>
      </ThemeProvider>,
    );
    const bounded = flat(view.getByTestId("grid-a"));
    expect(bounded).toMatchObject({ height: 112, overflow: "hidden" });
    await fireEvent(view.getByTestId("grid-a"), "layout", {
      nativeEvent: { layout: { height: bounded.height } },
    });
    await fireEvent(view.getByTestId("grid-b"), "layout", {
      nativeEvent: { layout: { height: 20 } },
    });
    expect(flat(view.getByTestId("grid-b")).marginTop).toBe(16);
  });

  it("gives an empty item on a phone no gap", async () => {
    const view = await render(
      <ThemeProvider>
        <ViewportProvider width={360}>
          <GridLayout
            testID="grid"
            layout={[
              { id: "a", x: 0, y: 0, w: 12, h: 1 },
              { id: "b", x: 0, y: 1, w: 12, h: 1 },
              { id: "c", x: 0, y: 2, w: 12, h: 1 },
            ]}
          >
            <Text key="a">A</Text>
            <View key="b" />
            <Text key="c">C</Text>
          </GridLayout>
        </ViewportProvider>
      </ThemeProvider>,
    );
    for (const [id, height] of [
      ["a", 40],
      ["b", 0],
      ["c", 40],
    ] as const) {
      await fireEvent(view.getByTestId(`grid-${id}`), "layout", {
        nativeEvent: { layout: { height } },
      });
    }
    const margin = (id: string) =>
      flat(view.getByTestId(`grid-${id}`))?.marginTop;
    // A, then B (no height, no gap), then C: one gap between A and C.
    expect([margin("a"), margin("b"), margin("c")]).toEqual([0, 0, 16]);
  });

  it("leaves out a child with no place, and a place with no child", async () => {
    const view = await draw(1280);
    expect(view.queryByText("Z")).toBeNull();
    expect(view.queryByTestId("grid-y")).toBeNull();
  });

  it("prerenders at width 0, stacked in reading order", async () => {
    // A static export renders with a 0-wide window: no width to measure,
    // and the same stacked tree the browser hydrates before it knows its size.
    const view = await draw(0);
    expect(
      view.getAllByText(/^[ABC]$/).map((node) => node.props.children),
    ).toEqual(["A", "B", "C"]);
  });

  it("stacks in reading order on a phone", async () => {
    const view = await draw(360);
    expect(
      view.getAllByText(/^[ABC]$/).map((node) => node.props.children),
    ).toEqual(["A", "B", "C"]);
    expect(flat(view.getByTestId("grid-a"))?.position).toBeUndefined();
  });

  it("nests", async () => {
    const view = await render(
      <ThemeProvider>
        <ViewportProvider width={1280}>
          <GridLayout layout={[{ id: "outer", x: 0, y: 0, w: 6, h: 3 }]}>
            <GridLayout
              key="outer"
              testID="inner"
              columns={6}
              layout={[{ id: "n", x: 0, y: 1, w: 6, h: 1 }]}
            >
              <Text key="n">N</Text>
            </GridLayout>
          </GridLayout>
        </ViewportProvider>
      </ThemeProvider>,
    );
    expect(view.getByText("N")).toBeTruthy();
    expect(flat(view.getByTestId("inner-n"))).toMatchObject({
      top: 64,
      left: "0%",
      right: "0%",
    });
  });
});
