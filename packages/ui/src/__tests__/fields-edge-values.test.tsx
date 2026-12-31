import React, { useState } from "react";
import { fireEvent, render } from "@testing-library/react-native";
import {
  Autocomplete,
  Checkbox,
  CheckboxGroup,
  Form,
  FormField,
  Input,
  NumberField,
  PinInput,
  SearchBar,
  Select,
  Slider,
  ThemeProvider,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

// A FormField hands `undefined` to a field its form starts without, and `null`
// is what an API gives for "no value". PasswordField took it (29/10); these
// crashed, or wrote "undefined" in the box (31/12).
describe.each([undefined, null])("a field whose form value is %s", (start) => {
  const inForm = (field: (f: any) => React.ReactNode, trigger = "onChange") => (
    <Form initialValues={{ x: start }}>
      <FormField name="x" trigger={trigger}>
        {field}
      </FormField>
    </Form>
  );

  it.each<[string, React.ReactElement]>([
    ["Autocomplete", inForm((f) => <Autocomplete {...f} options={[]} />)],
    ["PinInput", inForm((f) => <PinInput {...f} />)],
    [
      "Input with a decimal comma",
      inForm((f) => <Input type="number" decimalSeparator="," {...f} />),
    ],
    ["SearchBar", inForm((f) => <SearchBar {...f} />)],
    [
      "CheckboxGroup",
      inForm((f) => (
        <CheckboxGroup {...f} options={[{ label: "A", value: "a" }]} />
      )),
    ],
    ["Slider", inForm((f) => <Slider {...f} />, "onValueChange")],
  ])("%s draws empty", async (_name, ui) => {
    const view = await draw(ui);
    expect(JSON.stringify(view.toJSON())).not.toMatch(/NaN|undefined%/);
  });

  it("a Slider sits at its minimum", async () => {
    const view = await draw(
      <Slider
        label="Volume"
        min={10}
        value={start as unknown as number}
        onValueChange={() => {}}
      />,
    );
    expect(
      view.getByLabelText("Volume").props.accessibilityValue,
    ).toMatchObject({ now: 10 });
  });

  it("a NumberField is empty, and can be typed in and stepped", async () => {
    const onChange = jest.fn();
    const view = await draw(
      <NumberField
        label="Guests"
        value={start as unknown as number}
        min={1}
        onChange={onChange}
      />,
    );
    const input = view.getByPlaceholderText("0");
    expect(input.props.value).toBe("");
    await fireEvent(input, "blur");
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent.press(view.getByLabelText("Increment Guests"));
    expect(onChange).toHaveBeenLastCalledWith(1);
    await fireEvent.changeText(input, "7");
    await fireEvent(input, "blur");
    expect(onChange).toHaveBeenLastCalledWith(7);
  });
});

it("a NumberField with NaN is empty, not an endless render", async () => {
  const view = await draw(<NumberField value={NaN} onChange={() => {}} />);
  expect(view.getByPlaceholderText("0").props.value).toBe("");
});

describe("a fraction as the step", () => {
  it("NumberField reaches its max and its min", async () => {
    const onChange = jest.fn();
    const props = { label: "Q", step: 0.1, onChange };
    const view = await draw(<NumberField {...props} value={0.2} max={0.3} />);
    await fireEvent.press(view.getByLabelText("Increment Q"));
    expect(onChange).toHaveBeenLastCalledWith(0.3);
    await view.rerender(
      <ThemeProvider>
        <NumberField {...props} value={0.3} min={0.2} />
      </ThemeProvider>,
    );
    await fireEvent.press(view.getByLabelText("Decrement Q"));
    expect(onChange).toHaveBeenLastCalledWith(0.2);
  });

  it("NumberField steps by less than a millionth", async () => {
    const onChange = jest.fn();
    const view = await draw(
      <NumberField label="Q" value={0} step={1e-7} onChange={onChange} />,
    );
    await fireEvent.press(view.getByLabelText("Increment Q"));
    expect(onChange).toHaveBeenLastCalledWith(1e-7);
  });

  it("Slider shows and reports 0.3, not 0.30000000000000004", async () => {
    const onValueChange = jest.fn();
    const view = await draw(
      <Slider
        label="Opacity"
        value={0.3}
        min={0}
        max={1}
        step={0.1}
        showValueLabel
        onValueChange={onValueChange}
      />,
    );
    expect(view.getByText("0.3")).toBeTruthy();
    const slider = view.getByLabelText("Opacity");
    expect(slider.props.accessibilityValue.now).toBe(0.3);
    await fireEvent(slider, "accessibilityAction", {
      nativeEvent: { actionName: "increment" },
    });
    expect(onValueChange).toHaveBeenLastCalledWith(0.4);
  });
});

it("a click Slider completes with the value it set, wherever the finger lifts", async () => {
  const onSlidingComplete = jest.fn();
  const Host = () => {
    const [value, setValue] = useState(0);
    return (
      <Slider
        label="Volume"
        interaction="click"
        value={value}
        onValueChange={setValue}
        onSlidingComplete={onSlidingComplete}
      />
    );
  };
  const view = await draw(<Host />);
  const area = view.getByLabelText("Volume");
  await fireEvent(area.children[0] as never, "layout", {
    nativeEvent: { layout: { width: 200 } },
  });
  const at = (percent: number) => ({
    nativeEvent: { pageX: 10 + percent * 2, locationX: 10 + percent * 2 },
  });
  await fireEvent(area, "responderGrant", at(25));
  await fireEvent(area, "responderMove", at(60));
  await fireEvent(area, "responderRelease", at(90));
  expect(onSlidingComplete).toHaveBeenCalledTimes(1);
  expect(onSlidingComplete).toHaveBeenCalledWith(25);
});

describe("a disabled field", () => {
  it("Select's chips cannot be removed", async () => {
    const onChange = jest.fn();
    const props = {
      multiple: true,
      showAsChips: true,
      options: ["Rome", "Milan"],
      value: ["Rome"],
      onChange,
    };
    const view = await draw(<Select {...props} disabled />);
    expect(view.getByText("Rome")).toBeTruthy();
    expect(view.queryByLabelText("Close Rome")).toBeNull();
    await view.rerender(
      <ThemeProvider>
        <Select {...props} />
      </ThemeProvider>,
    );
    await fireEvent.press(view.getByLabelText("Close Rome"));
    expect(onChange).toHaveBeenCalledWith([]);
  });

  it("SearchBar cannot be cleared", async () => {
    const view = await draw(
      <SearchBar value="abc" disabled onChange={() => {}} />,
    );
    expect(view.queryByLabelText("Clear search")).toBeNull();
  });
});

describe("PinInput with a later cell typed first", () => {
  it("leaves the cells before it empty", async () => {
    const view = await draw(
      <PinInput label="PIN" length={4} mask value="  5" onChange={() => {}} />,
    );
    const cells = [1, 2, 3, 4].map(
      (n) => view.getByLabelText(`PIN ${n}/4`).props.value,
    );
    expect(cells).toEqual(["", "", "•", ""]);
  });

  it("Backspace on an empty cell goes back without moving the digits", async () => {
    const onChange = jest.fn();
    const view = await draw(
      <PinInput label="PIN" length={4} value="  5" onChange={onChange} />,
    );
    const press = { nativeEvent: { key: "Backspace" } };
    await fireEvent(view.getByLabelText("PIN 2/4"), "keyPress", press);
    expect(onChange).not.toHaveBeenCalled();
    await fireEvent(view.getByLabelText("PIN 3/4"), "keyPress", press);
    expect(onChange).toHaveBeenCalledWith("");
  });
});

it("a Checkbox's long label wraps instead of running past a narrow parent", async () => {
  const view = await draw(
    <Checkbox
      label="I have read the terms and I accept them"
      checked={false}
      onValueChange={() => {}}
    />,
  );
  expect(view.getByRole("checkbox")).toHaveStyle({ flexShrink: 1 });
  expect(view.getByText(/I have read/)).toHaveStyle({ flexShrink: 1 });
});
