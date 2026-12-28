import React from "react";
import { processColor } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import { ThemeProvider } from "@its/glowup-ui";
import { BarChart } from "..";
import type { BarChartProps } from "..";

const data = [
  { label: "Anna", rate: 60 },
  { label: "Bruno", rate: 40 },
  { label: "Carla", rate: 20 },
];
const series = [{ key: "rate", label: "Rate" }];

const show = async (props: Partial<BarChartProps> = {}, width = 400) => {
  await render(
    <ThemeProvider>
      <BarChart
        data={data}
        series={series}
        testID="c"
        locale="en-US"
        {...props}
      />
    </ThemeProvider>,
  );
  await fireEvent(screen.getByTestId("c"), "layout", {
    nativeEvent: { layout: { width, height: 240, x: 0, y: 0 } },
  });
};

describe("BarChart, as the redemption report draws it", () => {
  it("colours a bar by its category, not by its series", async () => {
    await show();
    const own = screen.getByTestId("c-bar-2-rate").props.fill;
    await screen.unmount();
    await show({
      categoryColor: (_, i) =>
        i === 0 ? "#112233" : i === 1 ? "#445566" : undefined,
    });
    expect(screen.getByTestId("c-bar-0-rate").props.fill).not.toEqual(own);
    expect(screen.getByTestId("c-bar-0-rate").props.fill).not.toEqual(
      screen.getByTestId("c-bar-1-rate").props.fill,
    );
    // no colour for a category: the series' own
    expect(screen.getByTestId("c-bar-2-rate").props.fill).toEqual(own);
  });

  it("writes each value over its bar, toned by the rule the app gives", async () => {
    await show({ valueLabels: true, valueTone: () => "error" });
    const error = screen.getByTestId("c-value-0-rate").props.fill;
    await screen.unmount();
    await show({
      valueLabels: true,
      valueTone: (value) => (value >= 40 ? "success" : "error"),
    });
    const label = (i: number) => screen.getByTestId(`c-value-${i}-rate`).props;
    expect(JSON.stringify(screen.toJSON())).toContain(`"content":"60"`);
    expect(label(0).fill).not.toEqual(error);
    expect(label(1).fill).toEqual(label(0).fill);
    expect(label(2).fill).toEqual(error);
    // over the bar: above its top edge
    expect(Number(label(0).y)).toBeLessThan(
      Number(screen.getByTestId("c-bar-0-rate").props.y),
    );
  });

  it("draws a solid, labelled reference line that the value axis makes room for", async () => {
    await show({ referenceLine: { value: 40, label: "Average 40%" } });
    const line = screen.getByTestId("c-reference").props;
    expect(line.strokeDasharray).toBeUndefined();
    expect(line.y1).toBe(line.y2);
    expect(JSON.stringify(screen.toJSON())).toContain(
      `"content":"Average 40%"`,
    );
    // a line above every bar still widens the value axis up to it
    await show({ referenceLine: { value: 90 } });
    expect(
      Number(screen.getAllByTestId("c-reference")[0].props.y1),
    ).toBeLessThan(Number(screen.getAllByTestId("c-bar-0-rate")[0].props.y));
  });

  it("scrolls the bars sideways under a fixed axis once a category would be narrower than minBarWidth", async () => {
    await show({ minBarWidth: 200 });
    expect(screen.getByTestId("c-scroll")).toBeTruthy();
    const bar = screen.getByTestId("c-bar-0-rate").props;
    // the plot is as wide as the categories need: three at 200
    expect(Number(screen.getByTestId("c-bar-2-rate").props.x)).toBeGreaterThan(
      Number(bar.x) + 2 * 200 - 1,
    );
  });

  it("keeps the usual layout while the categories fit at minBarWidth", async () => {
    await show({ minBarWidth: 40 });
    expect(screen.queryByTestId("c-scroll")).toBeNull();
  });

  const texts = (node: unknown, out: { text: string; y: number }[] = []) => {
    const n = node as
      { props?: Record<string, unknown>; children?: unknown[] } | string | null;
    if (n && typeof n === "object") {
      if (n.props && typeof n.props.content === "string")
        out.push({ text: n.props.content, y: Number(n.props.y) });
      (n.children ?? []).forEach((c) => texts(c, out));
    }
    return out;
  };
  const found = () => {
    const all: { text: string; y: number }[] = [];
    const tree = screen.toJSON();
    (Array.isArray(tree) ? tree : [tree]).forEach((n) => texts(n, all));
    return all;
  };

  it("keeps the category labels inside the chart when the value labels take room above the bars", async () => {
    await show({ valueLabels: true });
    const anna = found().find((x) => x.text === "Anna");
    expect(anna).toBeDefined();
    // the chart is 240 high: the label's baseline is inside it
    expect(anna!.y).toBeLessThanOrEqual(240);
  });

  it("leaves no value tick under the reference line's label", async () => {
    await show({ referenceLine: { value: 40, label: "40,0%" } });
    const labels = found().map((x) => x.text);
    expect(labels).toContain("40,0%");
    expect(labels).toEqual(expect.arrayContaining(["0", "20", "60"]));
    expect(labels).not.toContain("40");
  });
  it("draws no bar wider than maxBarWidth, centred in its category, and the default ignores it", async () => {
    await show();
    const wide = screen.getByTestId("c-bar-0-rate").props;
    await screen.unmount();
    await show({ maxBarWidth: 30 });
    const bar = screen.getByTestId("c-bar-0-rate").props;
    expect(Number(wide.width)).toBeGreaterThan(30);
    expect(Number(bar.width)).toBe(30);
    // still centred: the same middle as the unconstrained bar
    expect(Number(bar.x) + Number(bar.width) / 2).toBeCloseTo(
      Number(wide.x) + Number(wide.width) / 2,
    );
  });

  it("rounds the end of a bar away from the base with barRadius, and keeps the 2 px corners without it", async () => {
    await show();
    expect(screen.getByTestId("c-bar-0-rate").props.rx).toBe(2);
    expect(screen.getByTestId("c-bar-0-rate").props.d).toBeUndefined();
    await screen.unmount();
    await show({ barRadius: 8 });
    const bar = screen.getByTestId("c-bar-0-rate").props;
    expect(bar.rx).toBeUndefined();
    expect(String(bar.d)).toContain("Q");
    // the base stays square: the path starts and ends on the bottom edge
    expect(String(bar.d)).toMatch(/^M[\d.]+,[\d.]+V/);
  });

  it("sets the size and weight of the value labels with valueLabelStyle", async () => {
    await show({ valueLabels: true });
    const own = screen.getByTestId("c-value-0-rate").props;
    await screen.unmount();
    await show({
      valueLabels: true,
      valueLabelStyle: { size: 19, bold: true },
    });
    const big = screen.getByTestId("c-value-0-rate").props;
    expect(own.font.fontSize).not.toBe(19);
    expect(big.font.fontSize).toBe(19);
    expect(big.font.fontWeight).toBe("700");
    expect(own.font.fontWeight).not.toBe("700");
  });

  it("takes the colour, the width and the weight of the reference line from referenceLine, the theme tertiary and 2 px without them", async () => {
    await show({ referenceLine: { value: 40 } });
    const own = screen.getByTestId("c-reference").props;
    expect(own.strokeWidth).toBe(2);
    await screen.unmount();
    await show({
      referenceLine: { value: 40, color: "#445566", width: 3, bold: true },
    });
    const line = screen.getByTestId("c-reference").props;
    expect(line.stroke.payload).toBe(processColor("#445566"));
    expect(line.strokeWidth).toBe(3);
    expect(screen.getByTestId("c-reference-label").props.fill.payload).toBe(
      processColor("#445566"),
    );
    expect(own.stroke.payload).not.toBe(processColor("#445566"));
    // the label is in the bold weight with bold, in the label weight without
    expect(screen.getByTestId("c-reference-label").props.font.fontWeight).toBe(
      "700",
    );
    await screen.unmount();
    await show({ referenceLine: { value: 40, color: "#445566" } });
    expect(
      screen.getByTestId("c-reference-label").props.font.fontWeight,
    ).not.toBe("700");
  });

  it("puts the value ticks every tickStep and the axis ends at a multiple of it", async () => {
    await show({ tickStep: 25 });
    const labels = found().map((x) => x.text);
    expect(labels).toEqual(expect.arrayContaining(["0", "25", "50", "75"]));
    expect(labels).not.toContain("10");
  });

  it("draws the grid dashed, with a stronger line at zero, only with dashedGrid", async () => {
    type Line = { y: number; opacity: unknown };
    const dashed = (node: unknown, out: Line[] = []): Line[] => {
      const n = node as {
        props?: Record<string, unknown>;
        children?: unknown[];
      } | null;
      if (!n || typeof n !== "object") return out;
      if (Array.isArray(n.props?.strokeDasharray))
        out.push({
          y: Number(n.props?.y1),
          opacity: n.props?.strokeOpacity,
        });
      (n.children ?? []).forEach((c) => dashed(c, out));
      return out;
    };
    const lines = () => {
      const tree = screen.toJSON();
      return (Array.isArray(tree) ? tree : [tree]).flatMap((n) => dashed(n));
    };
    await show();
    expect(lines()).toHaveLength(0);
    await screen.unmount();
    await show({ dashedGrid: true });
    const grid = lines();
    expect(grid.length).toBeGreaterThan(1);
    // zero is the line lowest on the chart: it alone is the stronger one
    const zero = grid.reduce((low, line) => (line.y > low.y ? line : low));
    expect(zero.opacity).toBe(0.5);
    const others = grid.filter((line) => line !== zero);
    expect(others.every((line) => line.opacity === 1)).toBe(true);
  });
});
