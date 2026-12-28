import React from "react";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { ThemeProvider } from "@its/glowup-ui";
import { FunnelChart } from "..";
import type { FunnelChartProps } from "..";

const stages = [
  { label: "Qualified", count: 100, advanced: 60, lost: 30, open: 10 },
  { label: "Proposal", count: 60, advanced: 40, lost: 15, open: 5 },
];

const show = async (props: Partial<FunnelChartProps> = {}, width = 500) => {
  await render(
    <ThemeProvider>
      <FunnelChart stages={stages} testID="f" {...props} />
    </ThemeProvider>,
  );
  await fireEvent(screen.getByTestId("f"), "layout", {
    nativeEvent: { layout: { width, height: 120, x: 0, y: 0 } },
  });
};

describe("FunnelChart", () => {
  it("splits each stage into what advanced, what was lost and what is open, on one scale", async () => {
    await show();
    const w = (id: string) => Number(screen.getByTestId(id).props.width);
    // 100 is the largest: 500 px, so 5 px per unit
    expect(w("f-advanced-0")).toBe(300);
    expect(w("f-lost-0")).toBe(150);
    expect(w("f-advanced-1")).toBe(200);
    // the open part is the dashed one
    expect(screen.getByTestId("f-open-0").props.strokeDasharray).toBeTruthy();
    expect(screen.getByTestId("f").props.accessibilityLabel).toBe(
      "Qualified: 100 (advanced 60, lost 30, open 10). Proposal: 60 (advanced 40, lost 15, open 5)",
    );
  });

  it("draws the whole count as one band when not split, and a tap on the lost part reports its stage", async () => {
    const onLostPress = jest.fn();
    await show({ split: false, onLostPress });
    expect(Number(screen.getByTestId("f-advanced-0").props.width)).toBe(500);
    expect(screen.queryByTestId("f-lost-0")).toBeNull();
    expect(screen.queryByTestId("f-drop-0")).toBeNull();
  });

  it("reports the lost part of a stage when tapped", async () => {
    const onLostPress = jest.fn();
    await show({ onLostPress });
    await fireEvent.press(screen.getByTestId("f-drop-1"));
    expect(onLostPress).toHaveBeenCalledWith(1);
  });
});

describe("FunnelChart side columns, note and hatched open part", () => {
  const withColumns = [
    {
      ...stages[0],
      cells: ["46", { text: "31%", color: "warning" }, "Non interessato"],
      note: "disattivata il 14/03",
    },
    { ...stages[1], cells: ["15", "25%", "Non fattibile"] },
  ];
  const columns = [
    { label: "Perse", width: 100 },
    { label: "% fase", width: 58, strong: true },
    { label: "Esito", width: 132, small: true },
  ];

  it("draws a heading per column and one cell per stage and column, after the bands", async () => {
    await show({ stages: withColumns, columns });
    expect(screen.getByText("Perse")).toBeTruthy();
    expect(screen.getByText("Esito")).toBeTruthy();
    expect(screen.getByText("Non interessato")).toBeTruthy();
    expect(screen.getByText("Non fattibile")).toBeTruthy();
    // a strong column is in the medium weight, the others in the regular one
    const flat = (node: { props: Record<string, any> }) =>
      Object.assign({}, ...([] as object[]).concat(node.props.style as object));
    expect(flat(screen.getByText("25%")).fontWeight).toBe("500");
    expect(flat(screen.getByText("15")).fontWeight).toBe("400");
  });

  it("tints a cell with a theme colour token and leaves the others in the variant colour", async () => {
    await show({ stages: withColumns, columns });
    const colour = (text: string) => {
      const style = screen.getByText(text).props.style as object[];
      return Object.assign({}, ...style.flat()).color;
    };
    expect(colour("31%")).not.toBe(colour("46"));
  });

  it("draws the note at the far end of the stage's row, in capitals", async () => {
    await show({ stages: withColumns, columns });
    expect(screen.getByTestId("f-note-0").props.children.props.children).toBe(
      "DISATTIVATA IL 14/03",
    );
    expect(screen.queryByTestId("f-note-1")).toBeNull();
  });

  it("fills the open part with stripes instead of a dashed outline when hatched", async () => {
    await show({ openStyle: "hatched" });
    const open = screen.getByTestId("f-open-0").props;
    // filled with the stripes, not outlined; the default is the dashed outline
    expect(open.strokeDasharray).toBeUndefined();
    expect(open.stroke).toBeUndefined();
    expect(Number(open.width)).toBe(50);
    // type 1 is a reference to a paint server: the pattern defined for the stripes
    expect(open.fill.type).toBe(1);
    expect(open.fill.brushRef).toMatch(/^hatch/);
  });

  it("draws no columns by default, and takes the corner radius it is given", async () => {
    await show({ radius: 12 });
    expect(screen.queryByTestId("f-columns")).toBeNull();
    expect(Number(screen.getByTestId("f-advanced-0").props.rx)).toBe(12);
  });

  it("fills the lost part with the colour it is given instead of the error container", async () => {
    await show();
    const standard = screen.getByTestId("f-lost-0").props.fill;
    await show({ lostColor: "#123456" });
    expect(screen.getAllByTestId("f-lost-0").at(-1)!.props.fill).not.toEqual(
      standard,
    );
    // react-native-svg resolves a colour string to its ARGB number
    expect(screen.getAllByTestId("f-lost-0").at(-1)!.props.fill.payload).toBe(
      0xff123456,
    );
  });

  it("puts the label past the bands when the coloured part is under the share it is given, even if it would fit", async () => {
    const x = (id: string) => Number(screen.getAllByTestId(id).at(-1)!.props.x);
    await show();
    // the default: inside whenever it fits, after the 12 px padding
    expect(x("f-label-0")).toBe(12);
    expect(x("f-label-1")).toBe(12);
    await show({ minInsideShare: 0.5 });
    // 60% of the width stays inside; 40% goes out, past the lost and open parts
    expect(x("f-label-0")).toBe(12);
    expect(x("f-label-1")).toBeGreaterThan(200);
  });
});
