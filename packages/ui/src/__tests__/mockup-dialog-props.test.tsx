import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import { rgba } from "polished";
import {
  Button,
  Checkbox,
  DatePicker,
  DateTimePicker,
  Dialog,
  Input,
  Select,
  StatusBadge,
  NumberField,
  Stepper,
  ThemeProvider,
  useTheme,
  ValueLegend,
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

describe("ValueLegend layout=inline", () => {
  const rows = [
    { color: "primary", label: "Due", value: "€ 1" },
    { color: "error", label: "Late", value: "€ 2", valueColor: "error" },
  ];

  it("lays the rows side by side and wrapping, the column as before", async () => {
    const inline = await draw(
      <ValueLegend layout="inline" rows={rows} testID="inline" />,
    );
    const line = flat(inline.getByTestId("inline") as unknown as Node);
    expect(line.flexDirection).toBe("row");
    expect(line.flexWrap).toBe("wrap");

    const column = await draw(<ValueLegend rows={rows} testID="column" />);
    const stacked = flat(column.getByTestId("column") as unknown as Node);
    expect(stacked.flexDirection).toBeUndefined();
    expect(stacked.gap).toBe(theme.spacing.s);
  });

  it("keeps each value next to its label, not pushed to the end", async () => {
    const inline = await draw(<ValueLegend layout="inline" rows={rows} />);
    expect(
      flat(inline.getByText("Due") as unknown as Node).flex,
    ).toBeUndefined();
    expect(
      flat(inline.getByText("€ 1") as unknown as Node).textAlign,
    ).toBeUndefined();
    const column = await draw(<ValueLegend rows={rows} />);
    expect(flat(column.getByText("Due") as unknown as Node).flex).toBe(1);
    expect(flat(column.getByText("€ 1") as unknown as Node).textAlign).toBe(
      "right",
    );
  });

  it("colours a value with valueColor, and leaves the others in onSurface", async () => {
    const view = await draw(<ValueLegend layout="inline" rows={rows} />);
    expect(flat(view.getByText("€ 2") as unknown as Node).color).toBe(
      theme.colors.error,
    );
    expect(flat(view.getByText("€ 1") as unknown as Node).color).toBe(
      theme.colors.onSurface,
    );
  });
});

describe("Stepper nextDisabled", () => {
  it("holds Next, and the last step's submit, until the step is answered", async () => {
    const onNext = jest.fn();
    const held = await draw(
      <Stepper
        variant="dots"
        steps={3}
        activeStep={1}
        onBack={() => {}}
        onNext={onNext}
        nextDisabled
      />,
    );
    await fireEvent.press(held.getByRole("button", { name: "Next" }));
    expect(onNext).not.toHaveBeenCalled();

    const last = await draw(
      <Stepper
        variant="dots"
        steps={3}
        activeStep={2}
        onNext={onNext}
        submitStep
        nextDisabled
      />,
    );
    await fireEvent.press(last.getByRole("button", { name: "Next" }));
    expect(onNext).not.toHaveBeenCalled();
  });

  it("is enabled by default, as before", async () => {
    const onNext = jest.fn();
    const view = await draw(
      <Stepper variant="dots" steps={3} activeStep={1} onNext={onNext} />,
    );
    await fireEvent.press(view.getByRole("button", { name: "Next" }));
    expect(onNext).toHaveBeenCalledTimes(1);
  });
});

describe("NumberField density", () => {
  it("draws a dense field at 40 px with 14 px text, the normal one at 52 px", async () => {
    const normal = await draw(
      <NumberField value={3} onChange={() => {}} label="Qty" />,
    );
    const heights = (view: typeof normal) =>
      JSON.stringify(view.toJSON()).match(/"height":(40|52)\b/g);
    expect(heights(normal)).toContain('"height":52');

    const dense = await draw(
      <NumberField density="dense" value={3} onChange={() => {}} label="Qty" />,
    );
    expect(heights(dense)).toContain('"height":40');
    expect(flat(dense.getByLabelText("Qty") as unknown as Node).fontSize).toBe(
      theme.typography.bodyMedium.fontSize,
    );
  });
});

describe("Checkbox density", () => {
  it("takes the 8 px above and below the touch area away when dense, and keeps them by default", async () => {
    const pad = async (density?: "dense") => {
      const view = await draw(
        <Checkbox
          checked
          density={density}
          accessibilityLabel="Row"
          onValueChange={() => {}}
        />,
      );
      return flat(view.getByRole("checkbox") as unknown as Node)
        .paddingVertical;
    };
    expect(await pad()).toBe(8);
    expect(await pad("dense")).toBe(0);
  });
});

describe("StatusBadge capitalize", () => {
  it("capitalises each word by default and draws the label as given with capitalize={false}", async () => {
    const transform = async (capitalize?: boolean) => {
      const view = await draw(
        <StatusBadge
          type="error"
          label="€ 43.000 oltre il fido"
          capitalize={capitalize}
        />,
      );
      return flat(
        view.getByText("€ 43.000 oltre il fido", {
          includeHiddenElements: true,
        }) as unknown as Node,
      ).textTransform;
    };
    expect(await transform()).toBe("capitalize");
    expect(await transform(false)).toBe("none");
  });
});

describe("StatusBadge solid", () => {
  const fill = async (props: {
    solid?: boolean;
    type: "error" | "success";
  }) => {
    const view = await draw(<StatusBadge label="Scaduto" {...props} />);
    const label = view.getByText("Scaduto", {
      includeHiddenElements: true,
    }) as unknown as Node;
    return {
      text: flat(label).color,
      pill: flat(label.parent as Node).backgroundColor,
    };
  };

  it("fills the pill with the state colour and its on-colour text, the container roles by default", async () => {
    const solid = await fill({ solid: true, type: "error" });
    expect(solid.pill).toBe(theme.colors.error);
    expect(solid.text).toBe(theme.colors.onError);
    const success = await fill({ solid: true, type: "success" });
    expect(success.pill).toBe(theme.colors.success);
    expect(success.text).toBe(theme.colors.onSuccess);
    const tinted = await fill({ type: "error" });
    expect(tinted.pill).toBe(theme.colors.errorContainer);
    expect(tinted.text).toBe(theme.colors.onErrorContainer);
  });
});

describe("Button disabledTone", () => {
  const look = async (disabledTone?: "faded" | "neutral") => {
    const view = await draw(
      <Button disabled disabledTone={disabledTone}>
        Avanti
      </Button>,
    );
    const button = view.getByRole("button", { name: "Avanti" });
    const text = view.getByText("Avanti") as unknown as Node;
    return { box: flat(button as unknown as Node), text: flat(text) };
  };

  it("draws the grey M3 disabled button when neutral, the faded colours by default", async () => {
    const faded = await look();
    expect(faded.box.opacity).toBe(0.38);
    expect(faded.box.backgroundColor).toBe(theme.colors.primary);

    const neutral = await look("neutral");
    expect(neutral.box.opacity).toBe(1);
    expect(neutral.box.backgroundColor).toBe(
      rgba(theme.colors.onSurface, 0.12),
    );
    expect(neutral.text.color).toBe(rgba(theme.colors.onSurface, 0.38));
  });

  it("leaves an enabled button alone", async () => {
    const view = await draw(<Button disabledTone="neutral">Avanti</Button>);
    const box = flat(
      view.getByRole("button", { name: "Avanti" }) as unknown as Node,
    );
    expect(box.opacity).toBe(1);
    expect(box.backgroundColor).toBe(theme.colors.primary);
  });
});

describe("Stepper buttonStyle and disabledTone", () => {
  it("styles Back and Next after their own and greys them when disabled and neutral", async () => {
    const view = await draw(
      <Stepper
        variant="dots"
        steps={3}
        activeStep={0}
        onBack={() => {}}
        onNext={() => {}}
        nextDisabled
        buttonStyle={{ paddingVertical: 11 }}
        disabledTone="neutral"
      />,
    );
    const back = flat(
      view.getByRole("button", { name: "Back" }) as unknown as Node,
    );
    const next = flat(
      view.getByRole("button", { name: "Next" }) as unknown as Node,
    );
    expect(back.paddingVertical).toBe(11);
    expect(next.paddingVertical).toBe(11);
    expect(next.opacity).toBe(1);
    expect(back.opacity).toBe(1);
  });

  it("leaves them as they were by default", async () => {
    const view = await draw(
      <Stepper
        variant="dots"
        steps={3}
        activeStep={0}
        onNext={() => {}}
        onBack={() => {}}
        nextDisabled
      />,
    );
    const next = flat(
      view.getByRole("button", { name: "Next" }) as unknown as Node,
    );
    expect(next.opacity).toBe(0.38);
    expect(next.paddingVertical).toBe(theme.components.button.paddingVertical);
  });
});

describe("Select quietLabel", () => {
  it("draws the label in onSurfaceVariant when quiet, in primary by default", async () => {
    const color = async (quietLabel?: boolean) => {
      const view = await draw(
        <Select
          label="Pagamento"
          options={[{ label: "A", value: "a" }]}
          value="a"
          onChange={() => {}}
          quietLabel={quietLabel}
        />,
      );
      return flat(view.getByText("Pagamento") as unknown as Node).color;
    };
    expect(await color()).toBe(theme.colors.primary);
    expect(await color(true)).toBe(theme.colors.onSurfaceVariant);
  });
});

describe("DatePicker showIcon", () => {
  it("leaves the calendar icon out when false, and draws it by default", async () => {
    const icons = async (showIcon?: boolean) => {
      const view = await draw(
        <DatePicker
          label="Data"
          value={null}
          onChange={() => {}}
          showIcon={showIcon}
        />,
      );
      return (JSON.stringify(view.toJSON()).match(/"aria-hidden":true/g) ?? [])
        .length;
    };
    expect((await icons()) - (await icons(false))).toBe(1);
  });

  it("opens the calendar on a press of the field, which is then not typed in", async () => {
    const view = await draw(
      <DatePicker
        label="Data"
        value={null}
        onChange={() => {}}
        locale="en-US"
        showIcon={false}
      />,
    );
    expect(view.queryByText("Select date")).toBeNull();
    // Typed in, the field would be a text box and only the icon would open the picker.
    expect(view.queryByRole("button", { name: "Open picker" })).toBeNull();
    await fireEvent.press(view.getByRole("button", { name: "Data" }));
    expect(view.getByText("Select date")).toBeTruthy();
  });

  it("writes the date as digits with dateFormat numeric, in words by default", async () => {
    const shown = async (dateFormat?: "text" | "numeric") => {
      const view = await draw(
        <DatePicker
          label="Data"
          value={new Date(2026, 7, 27)}
          onChange={() => {}}
          locale="en-US"
          showIcon={false}
          dateFormat={dateFormat}
        />,
      );
      return view.queryByText("08/27/2026") !== null;
    };
    expect(await shown()).toBe(false);
    expect(await shown("numeric")).toBe(true);
  });

  it("writes the two ends of a range as digits with dateFormat numeric", async () => {
    const shown = async (dateFormat?: "text" | "numeric") => {
      const view = await draw(
        <DatePicker
          label="Period"
          selectionMode="range"
          value={{
            startDate: new Date(2026, 7, 22),
            endDate: new Date(2026, 8, 30),
          }}
          onChange={() => {}}
          locale="en-US"
          showIcon={false}
          dateFormat={dateFormat}
        />,
      );
      return view.queryByText("08/22/2026 – 09/30/2026") !== null;
    };
    expect(await shown()).toBe(false);
    expect(await shown("numeric")).toBe(true);
  });

  it("writes a date and time as digits and the time with dateFormat numeric", async () => {
    const view = await draw(
      <DateTimePicker
        label="When"
        mode="datetime"
        value={new Date(2026, 7, 26, 9, 0)}
        onChange={() => {}}
        locale="it-IT"
        showIcon={false}
        dateFormat="numeric"
      />,
    );
    expect(view.queryByText("26/08/2026 09:00")).not.toBeNull();
  });

  it("keeps a typed field typed, opened by its icon, by default", async () => {
    const view = await draw(
      <DatePicker
        label="Data"
        value={null}
        onChange={() => {}}
        locale="en-US"
      />,
    );
    expect(view.getByRole("button", { name: "Open picker" })).toBeTruthy();
  });
});

describe("Input textSize", () => {
  it("keeps a dense field at 16 px in the same 40 px box with large, at 14 px by default", async () => {
    const size = async (textSize?: "regular" | "large") => {
      const view = await draw(
        <Input
          density="dense"
          label="Cliente"
          value="Rossi"
          onChange={() => {}}
          textSize={textSize}
        />,
      );
      const text = flat(view.getByDisplayValue("Rossi") as unknown as Node);
      return [
        text.fontSize,
        Math.max(40, text.lineHeight + 2 * text.paddingVertical + 2),
      ];
    };
    // [font size, box height: the 40 px minimum, or the line, its padding and the two borders if taller]
    expect(await size()).toEqual([14, 40]);
    expect(await size("regular")).toEqual([14, 40]);
    expect(await size("large")).toEqual([16, 40]);
  });
});

describe("Dialog maxHeight", () => {
  const card = async (maxHeight?: number | `${number}%`) => {
    const view = await draw(
      <Dialog
        visible
        title="Titolo"
        onClose={() => {}}
        actions={<Button>Ok</Button>}
        maxHeight={maxHeight}
      >
        Corpo
      </Dialog>,
    );
    let node = view.getByTestId("dialog-actions") as unknown as Node;
    while (node.parent && flat(node).maxHeight === undefined)
      node = node.parent;
    return flat(node);
  };

  it("caps the card at the given height, at 90% by default", async () => {
    expect((await card()).maxHeight).toBe("90%");
    expect((await card(852)).maxHeight).toBe(852);
    expect((await card("100%")).maxHeight).toBe("100%");
  });
});
