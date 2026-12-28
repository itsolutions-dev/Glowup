import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import {
  AvatarGroup,
  ChoiceCard,
  ChoiceCardGroup,
  FilterButton,
  Chip,
  FilterDropdownChip,
  FunnelSteps,
  MetricTile,
  ScorePill,
  SegmentedProgress,
  SortButton,
  StagePath,
  StatusTile,
  ThemeProvider,
  useTheme,
  ValueLegend,
  WeekdayPicker,
  type Theme,
} from "..";

type Node = { props: { style?: unknown }; parent?: Node | null };

let theme: Theme;
const Probe = () => {
  const current = useTheme().theme;
  useEffect(() => {
    theme = current;
  });
  return null;
};

const draw = (ui: React.ReactElement) =>
  render(
    <ThemeProvider>
      <Probe />
      {ui}
    </ThemeProvider>,
  );

const flat = (node: Node): Record<string, any> =>
  StyleSheet.flatten(node.props.style as never) ?? {};

describe("FilterDropdownChip", () => {
  const options = [
    { value: "a", label: "Alpha" },
    { value: "b", label: "Beta" },
  ];

  it("chooses an option, and choosing the one already set clears it", async () => {
    const onChange = jest.fn();
    const rest = await draw(
      <FilterDropdownChip
        label="Branch"
        options={options}
        onChange={onChange}
      />,
    );
    await fireEvent.press(rest.getByRole("button"));
    await fireEvent.press(rest.getByText("Beta"));
    expect(onChange).toHaveBeenLastCalledWith("b");

    const set = await draw(
      <FilterDropdownChip
        label="Zone"
        options={options}
        value="a"
        onChange={onChange}
      />,
    );
    // Set, the pill carries the option and is tonal rather than outlined.
    const pill = set.getByRole("button");
    expect(set.getByText("Zone · Alpha")).toBeTruthy();
    expect(flat(pill).backgroundColor).not.toBe("transparent");
    await fireEvent.press(pill);
    await fireEvent.press(set.getByText("Alpha"));
    expect(onChange).toHaveBeenLastCalledWith(null);
  });
});

describe("Chip fillOpacity", () => {
  it("draws a filled chip's accent at that opacity", async () => {
    const solid = await draw(<Chip label="Failed" color="error" />);
    const light = await draw(
      <Chip label="Failed" color="error" fillOpacity={0.6} />,
    );
    const bg = (view: typeof solid) => {
      for (let node = view.getByText("Failed"); node; node = node.parent!) {
        const value = flat(node).backgroundColor;
        if (value) return value as string;
      }
    };
    expect(bg(solid)).toBe(theme.colors.error);
    expect(bg(light)).toMatch(/^rgba\(/);
  });
});

describe("FilterDropdownChip compact", () => {
  it("draws the name in the small body type", async () => {
    const options = [{ value: "a", label: "Alpha" }];
    const normal = await draw(
      <FilterDropdownChip
        label="Zone"
        options={options}
        onChange={jest.fn()}
      />,
    );
    const compact = await draw(
      <FilterDropdownChip
        label="Zone"
        options={options}
        onChange={jest.fn()}
        compact
      />,
    );
    const weight = (view: typeof normal) =>
      flat(view.getByText("Zone")).fontWeight;
    // The button's label is medium weight; bodySmall is regular.
    expect(weight(normal)).not.toBe(weight(compact));
    // And it carries no outer margin: the bar's gap spaces it.
    expect(flat(compact.getByRole("button")).margin).toBe(0);
    expect(flat(normal.getByRole("button")).margin).toBeUndefined();
  });

  it("is neutral at rest and keeps the accent once an option is set", async () => {
    const options = [{ value: "a", label: "Alpha" }];
    const colour = async (value: string | null) =>
      flat(
        (
          await draw(
            <FilterDropdownChip
              label="Zone"
              options={options}
              value={value}
              onChange={jest.fn()}
              compact
            />,
          )
        ).getByText(value ? "Zone · Alpha" : "Zone"),
      ).color;
    expect(await colour(null)).toBe(theme.colors.onSurfaceVariant);
    expect(await colour("a")).not.toBe(theme.colors.onSurfaceVariant);
  });
});

describe("FilterButton", () => {
  it("is outlined at rest, tonal with the count while filtering", async () => {
    const onPress = jest.fn();
    const rest = await draw(<FilterButton label="Filters" onPress={onPress} />);
    expect(flat(rest.getByRole("button")).backgroundColor).toBe("transparent");
    expect(rest.queryByText("0")).toBeNull();

    const zero = await draw(
      <FilterButton label="Filters" count={0} onPress={onPress} />,
    );
    expect(flat(zero.getByRole("button")).backgroundColor).toBe("transparent");

    const on = await draw(
      <FilterButton label="Filters" count={3} onPress={onPress} />,
    );
    expect(flat(on.getByRole("button")).backgroundColor).not.toBe(
      "transparent",
    );
    expect(on.getByText("3")).toBeTruthy();
    await fireEvent.press(on.getByRole("button"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe("FilterButton count colour", () => {
  it("draws the count pill in the primary colour, not the error red", async () => {
    const view = await draw(
      <FilterButton label="Filters" count={3} onPress={jest.fn()} />,
    );
    const pill = (() => {
      for (let n: any = view.getByText("3"); n; n = n.parent) {
        if (flat(n).backgroundColor) return flat(n).backgroundColor;
      }
      return undefined;
    })();
    expect(pill).toBe(theme.colors.primary);
    expect(pill).not.toBe(theme.colors.error);
  });
});

describe("SortButton", () => {
  it("draws a different arrow for each direction and reports a press", async () => {
    const onToggle = jest.fn();
    const glyph = (view: { container: any }) =>
      view.container
        .queryAll((n: Node) => flat(n).fontFamily === "material-community")
        .map((n: any) => n.props.children)
        .join("");
    const desc = await draw(
      <SortButton label="Code" direction="desc" onToggle={onToggle} />,
    );
    const down = glyph(desc);
    const asc = await draw(
      <SortButton label="Code" direction="asc" onToggle={onToggle} />,
    );
    expect(asc.getByText("Code")).toBeTruthy();
    expect(glyph(asc)).toBeTruthy();
    expect(glyph(asc)).not.toBe(down);
    await fireEvent.press(asc.getByRole("button"));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
});

describe("SegmentedProgress", () => {
  it("fills the first segments in the colour, clamped to the total", async () => {
    const paint = async (filled: number) => {
      const view = await draw(
        <SegmentedProgress total={5} filled={filled} testID="p" />,
      );
      return view
        .getAllByTestId("p-segment")
        .map((segment) => flat(segment).backgroundColor);
    };
    const three = await paint(3);
    expect(three).toHaveLength(5);
    expect(
      three.filter((color) => color === theme.colors.primary),
    ).toHaveLength(3);
    expect(three.slice(0, 3).every((c) => c === theme.colors.primary)).toBe(
      true,
    );
    expect(
      (await paint(9)).every((color) => color === theme.colors.primary),
    ).toBe(true);
  });
});

describe("StagePath", () => {
  const stages = [
    { label: "New", color: "primary" },
    { label: "Won", color: "success" },
    { label: "Lost", color: "error" },
  ];

  it("marks the current stage and reports a press, but only with onSelect", async () => {
    const onSelect = jest.fn();
    const live = await draw(
      <StagePath stages={stages} current={1} onSelect={onSelect} />,
    );
    expect(live.getAllByRole("button")).toHaveLength(3);
    expect(live.getByLabelText("Won").props.accessibilityState).toMatchObject({
      selected: true,
    });
    expect(live.getByLabelText("New").props.accessibilityState).toMatchObject({
      selected: false,
    });
    await fireEvent.press(live.getByText("Lost"));
    expect(onSelect).toHaveBeenCalledWith(2);

    const readOnly = await draw(<StagePath stages={stages} current={1} />);
    expect(readOnly.queryAllByRole("button")).toHaveLength(0);
    expect(readOnly.getByText("Lost")).toBeTruthy();
  });
});

describe("ScorePill", () => {
  const band = { label: "High", color: "success" };

  it("sm is the version and the score; lg is a circle with the band's name", async () => {
    const sm = await draw(
      <ScorePill score={89} version="v4" band={band} size="sm" />,
    );
    expect(sm.getByText("v4")).toBeTruthy();
    expect(sm.getByText("89")).toBeTruthy();
    expect(sm.queryByText("High")).toBeNull();

    const lg = await draw(
      <ScorePill
        score={89}
        version="v4"
        caption="Score"
        band={band}
        size="lg"
      />,
    );
    expect(lg.getByText("89")).toBeTruthy();
    expect(lg.getByText("High")).toBeTruthy();
    expect(lg.getByText("Score v4")).toBeTruthy();
    expect(flat(lg.getByText("High")).color).toBe(theme.colors.success);
  });
});

describe("ValueLegend", () => {
  it("colours a delta by its sign", async () => {
    const view = await draw(
      <ValueLegend
        locale="en"
        rows={[
          { color: "primary", label: "Up", value: "10", delta: 4 },
          { color: "error", label: "Down", value: "6", delta: -2 },
          { color: "outline", label: "Flat", value: "5", delta: 0 },
          { color: "primary", label: "Text", value: "1", delta: "−3" },
        ]}
      />,
    );
    expect(flat(view.getByText("+4")).color).toBe(theme.colors.success);
    expect(flat(view.getByText("-2")).color).toBe(theme.colors.error);
    expect(flat(view.getByText("0")).color).toBe(theme.colors.onSurfaceVariant);
    expect(flat(view.getByText("−3")).color).toBe(theme.colors.error);
    expect(view.getByText("Up")).toBeTruthy();
  });

  it("sets the rows closer together when dense, and 8 px apart without", async () => {
    const rows = [{ color: "primary", label: "A", value: "1" }];
    const view = await draw(<ValueLegend testID="v" rows={rows} />);
    const standard = flat(view.getByTestId("v")).gap;
    await view.unmount();
    const dense = await draw(<ValueLegend testID="v" rows={rows} dense />);
    expect(standard).toBe(theme.spacing.s);
    expect(flat(dense.getByTestId("v")).gap).toBe(theme.spacing.xs);
  });
});

describe("StatusTile", () => {
  it("shows the accent, the state and the figure, and runs its action", async () => {
    const onPress = jest.fn();
    const view = await draw(
      <StatusTile
        testID="t"
        accent="warning"
        title="Prices"
        status={{ label: "attention", tone: "warning" }}
        count="16"
        unit="rows failed"
        caption="last good run 06:05"
        action={{ label: "Sync", icon: "sync", onPress }}
      />,
    );
    expect(flat(view.getByTestId("t-accent")).backgroundColor).toBe(
      theme.colors.warning,
    );
    for (const text of [
      "Prices",
      "attention",
      "16",
      "rows failed",
      "last good run 06:05",
    ])
      expect(view.getByText(text)).toBeTruthy();
    await fireEvent.press(view.getByText("Sync"));
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe("MetricTile", () => {
  it("is a button only with onPress, and the selected one is tinted", async () => {
    const onPress = jest.fn();
    const readOnly = await draw(
      <MetricTile color="primary" label="Sent" value="10" />,
    );
    expect(readOnly.queryAllByRole("button")).toHaveLength(0);

    const live = await draw(
      <MetricTile
        color="primary"
        label="Sent"
        value="10"
        share="97%"
        selected
        onPress={onPress}
      />,
    );
    const tile = live.getByRole("button");
    expect(flat(tile).backgroundColor).toBe(theme.colors.secondaryContainer);
    await fireEvent.press(tile);
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});

describe("FunnelSteps compact", () => {
  it("draws the tiles with less padding", async () => {
    const steps = [{ key: "a", label: "A", value: 10, color: "primary" }];
    const pad = async (compact: boolean) =>
      flat(
        (await draw(<FunnelSteps steps={steps} compact={compact} />)).getByText(
          "A",
        ).parent!.parent!,
      ).paddingVertical;
    expect(await pad(true)).toBeLessThan((await pad(false)) ?? Infinity);
  });

  it("draws the figure at the title size", async () => {
    const steps = [{ key: "a", label: "A", value: 10, color: "primary" }];
    const line = async (compact: boolean) =>
      flat(
        (await draw(<FunnelSteps steps={steps} compact={compact} />)).getByText(
          "10",
        ),
      ).lineHeight;
    expect(await line(true)).toBe(theme.typography.titleLarge.lineHeight);
    expect(await line(false)).toBe(theme.typography.headlineSmall.lineHeight);
  });
});

describe("FunnelSteps formatValue", () => {
  it("writes the figures as the caller does", async () => {
    const view = await draw(
      <FunnelSteps
        steps={[
          { key: "a", label: "A", value: 3752, color: "primary" },
          { key: "b", label: "B", value: 3638, color: "success" },
        ]}
        formatValue={(value) => `n${value}`}
      />,
    );
    expect(view.getByText("n3752")).toBeTruthy();
    expect(view.getByText("−n114")).toBeTruthy();
  });
});

describe("FunnelSteps", () => {
  const steps = [
    {
      key: "sent",
      label: "Sent",
      value: 1000,
      color: "primary",
      caption: "of 1000",
    },
    { key: "delivered", label: "Delivered", value: 970, color: "success" },
    { key: "opened", label: "Opened", value: 400, color: "warning" },
  ];

  it("takes % from the step before, flags a fall past the threshold, and toggles a step", async () => {
    const onSelect = jest.fn();
    const view = await draw(
      <FunnelSteps
        locale="en"
        steps={steps}
        selected="opened"
        onSelect={onSelect}
        formatDrop={(lost, previous) => `−${lost} vs ${previous.label}`}
      />,
    );
    // 970 / 1000 and 400 / 970, rounded; the first step has none.
    expect(view.getByText("97%")).toBeTruthy();
    expect(view.getByText("41%")).toBeTruthy();
    expect(view.getByText("of 1000")).toBeTruthy();
    // Losing 30 is under 30% of the first step, losing 570 is over it.
    expect(flat(view.getByText("−30 vs Sent")).color).toBe(
      theme.colors.onSurfaceVariant,
    );
    expect(flat(view.getByText("−570 vs Delivered")).color).toBe(
      theme.colors.error,
    );

    await fireEvent.press(view.getByLabelText("Delivered, 970, 97%"));
    expect(onSelect).toHaveBeenLastCalledWith("delivered");
    await fireEvent.press(view.getByLabelText("Opened, 400, 41%"));
    expect(onSelect).toHaveBeenLastCalledWith(null);
  });
});

describe("ChoiceCard", () => {
  it("a disabled card is dashed and takes no press; a group chooses one value", async () => {
    const onPress = jest.fn();
    const off = await draw(
      <ChoiceCard title="PDF" disabled onPress={onPress} />,
    );
    expect(flat(off.getByRole("radio")).borderStyle).toBe("dashed");
    await fireEvent.press(off.getByRole("radio"));
    expect(onPress).not.toHaveBeenCalled();

    const onChange = jest.fn();
    const group = await draw(
      <ChoiceCardGroup value="xls" onChange={onChange}>
        <ChoiceCard title="Excel" note="Attached" value="xls" />
        <ChoiceCard title="Body" value="body" />
      </ChoiceCardGroup>,
    );
    expect(
      group.getByLabelText("Excel").props.accessibilityState,
    ).toMatchObject({
      checked: true,
    });
    expect(group.getByLabelText("Body").props.accessibilityState).toMatchObject(
      {
        checked: false,
      },
    );
    await fireEvent.press(group.getByText("Body"));
    expect(onChange).toHaveBeenCalledWith("body");
  });
});

describe("WeekdayPicker", () => {
  it("letters seven days Monday first, toggles several, or chooses one with single", async () => {
    const onChange = jest.fn();
    const multi = await draw(
      <WeekdayPicker locale="it" value={[1, 5]} onChange={onChange} />,
    );
    expect(
      multi.getAllByText(/^[LMGVSD]$/).map((n) => n.props.children),
    ).toEqual(["L", "M", "M", "G", "V", "S", "D"]);
    await fireEvent.press(multi.getByLabelText("mercoledì"));
    expect(onChange).toHaveBeenLastCalledWith([1, 3, 5]);
    await fireEvent.press(multi.getByLabelText("lunedì"));
    expect(onChange).toHaveBeenLastCalledWith([5]);

    const one = await draw(
      <WeekdayPicker single locale="it" value={[1]} onChange={onChange} />,
    );
    await fireEvent.press(one.getByLabelText("sabato"));
    expect(onChange).toHaveBeenLastCalledWith([6]);
  });
});

describe("AvatarGroup", () => {
  const people = ["Ann A", "Bob B", "Cy C", "Di D", "Ed E"].map((name) => ({
    name,
  }));

  it("draws up to max avatars and counts the rest as +k", async () => {
    const onPressMore = jest.fn();
    const view = await draw(
      <AvatarGroup people={people} max={3} onPressMore={onPressMore} />,
    );
    for (const initials of ["AA", "BB", "CC"])
      expect(view.getByText(initials)).toBeTruthy();
    expect(view.queryByText("DD")).toBeNull();
    expect(view.queryByText("EE")).toBeNull();
    await fireEvent.press(view.getByText("+2"));
    expect(onPressMore).toHaveBeenCalledTimes(1);

    const all = await draw(<AvatarGroup people={people} max={5} />);
    expect(all.getByText("EE")).toBeTruthy();
    expect(all.queryByText(/^\+/)).toBeNull();
  });
});
