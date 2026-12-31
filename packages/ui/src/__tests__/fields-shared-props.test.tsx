import React from "react";
import { act, fireEvent, render } from "@testing-library/react-native";
import {
  Autocomplete,
  Button,
  Checkbox,
  Editable,
  Form,
  FormField,
  Input,
  NumberField,
  PinInput,
  RadioButton,
  RadioGroup,
  Rating,
  SearchBar,
  Select,
  Slider,
  ThemeProvider,
  useFormState,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);
const noop = () => {};
const OPTIONS = [
  { id: "a", label: "Alpha", value: "a" },
  { id: "b", label: "Beta", value: "b" },
];

// What FormField hands a control was dropped by the ones with no such prop: a
// NumberField that failed its rule blocked the submit and said nothing.
describe("a NumberField in a form", () => {
  it("draws its helper text, its asterisk and its error", async () => {
    const view = await draw(
      <Form initialValues={{ guests: 0 }}>
        <FormField
          name="guests"
          label="Guests"
          helperText="Children included"
          rules={[{ required: true }, { min: 1, message: "At least one" }]}
        >
          {(field) => <NumberField {...field} />}
        </FormField>
        <Button type="submit">Book</Button>
      </Form>,
    );
    expect(view.getByText("Guests *")).toBeTruthy();
    expect(view.getByText("Children included")).toBeTruthy();
    await fireEvent.press(view.getByText("Book"));
    expect(view.getByText("At least one")).toBeTruthy();
    expect(view.queryByText("Children included")).toBeNull();
  });

  it("takes onFocus, onBlur, style and testID", async () => {
    const order: string[] = [];
    const view = await draw(
      <NumberField
        value={1}
        onChange={(n) => order.push(`change ${n}`)}
        onFocus={() => order.push("focus")}
        onBlur={() => order.push("blur")}
        style={{ width: 220 }}
        testID="guests"
      />,
    );
    const input = view.getByTestId("guests");
    await fireEvent(input, "focus");
    await fireEvent.changeText(input, "4");
    await fireEvent(input, "blur");
    // The typed number is in before the field says it was left.
    expect(order).toEqual(["focus", "change 4", "blur"]);
    expect(JSON.stringify(view.toJSON())).toContain('"width":220');
  });
});

describe("validateOn=blur", () => {
  const Errors = () => {
    const { errors } = useFormState();
    return <Input label="errors" value={errors.x ?? ""} onChange={noop} />;
  };
  const inForm = (value: unknown, field: (f: any) => React.ReactNode) =>
    draw(
      <Form initialValues={{ x: value }} validateOn="blur">
        <FormField name="x" rules={[{ required: true, message: "Needed" }]}>
          {field}
        </FormField>
        <Errors />
      </Form>,
    );
  type View = Awaited<ReturnType<typeof inForm>>;
  const error = (view: View) => view.getAllByLabelText("errors")[0].props.value;

  it("an Autocomplete validates when it is left", async () => {
    const view = await inForm("", (f) => (
      <Autocomplete {...f} label="City" options={[]} />
    ));
    await fireEvent(view.getByLabelText("City"), "focus");
    expect(error(view)).toBe("");
    await fireEvent(view.getByLabelText("City"), "blur");
    expect(error(view)).toBe("Needed");
  });

  it("a Select validates when its list closes, with the pick already in", async () => {
    const view = await inForm(null, (f) => (
      <Select {...f} testID="role" options={OPTIONS} />
    ));
    await fireEvent.press(view.getByTestId("role"));
    expect(error(view)).toBe("");
    await fireEvent.press(view.getByTestId("role-option-a"));
    expect(error(view)).toBe("");
  });

  it("a Select closed without a pick is a Select that was left", async () => {
    const onBlur = jest.fn();
    const view = await draw(
      <Select testID="role" options={OPTIONS} onBlur={onBlur} defaultOpen />,
    );
    await fireEvent(view.getByTestId("role-option-a"), "accessibilityEscape");
    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("a PinInput is left when focus leaves its row, not when it moves on", async () => {
    jest.useFakeTimers();
    const onBlur = jest.fn();
    const view = await draw(
      <PinInput label="PIN" value="" onChange={noop} onBlur={onBlur} />,
    );
    const cell = (n: number) => view.getByLabelText(`PIN ${n}/6`);
    await fireEvent(cell(1), "focus");
    await fireEvent(cell(1), "blur");
    await fireEvent(cell(2), "focus");
    await act(async () => jest.runAllTimers());
    expect(onBlur).not.toHaveBeenCalled();
    await fireEvent(cell(2), "blur");
    await act(async () => jest.runAllTimers());
    expect(onBlur).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });
});

describe("Select", () => {
  it("draws a helper text, which an error replaces", async () => {
    const view = await draw(
      <Select options={OPTIONS} helperText="Pick a role" />,
    );
    expect(view.getByText("Pick a role")).toBeTruthy();
    await view.rerender(
      <ThemeProvider>
        <Select options={OPTIONS} helperText="Pick a role" error="Needed" />
      </ThemeProvider>,
    );
    expect(view.queryByText("Pick a role")).toBeNull();
    expect(view.getByText("Needed")).toBeTruthy();
  });

  it("takes a name it does not draw, which Editable gives it", async () => {
    const view = await draw(
      <Select options={OPTIONS} value="a" accessibilityLabel="Role" />,
    );
    expect(view.getByLabelText("Role, Alpha")).toBeTruthy();
    expect(view.queryByText("Role")).toBeNull();
    await view.unmount();

    const editable = await draw(
      <Editable
        type="select"
        options={OPTIONS}
        value="a"
        label="Role"
        editing
      />,
    );
    expect(editable.getByLabelText("Role, Alpha")).toBeTruthy();
    expect(editable.queryByText("Role")).toBeNull();
  });

  it("says what is selected with `multiple`", async () => {
    const view = await draw(
      <Select label="Roles" multiple options={OPTIONS} value={["a", "b"]} />,
    );
    expect(view.getByLabelText("Roles").props.accessibilityValue).toEqual({
      text: "Alpha, Beta",
    });
  });
});

describe("RadioGroup", () => {
  it("draws a helper text, the asterisk, and announces its error", async () => {
    const props = { options: OPTIONS, value: null, onValueChange: noop };
    const view = await draw(
      <RadioGroup
        {...props}
        label="Size"
        required
        helperText="One of these"
        style={{ width: 111 }}
        testID="size"
      />,
    );
    expect(view.getByText("Size *")).toBeTruthy();
    expect(view.getByText("One of these")).toBeTruthy();
    expect(view.getByTestId("size")).toHaveStyle({ width: 111 });
    expect(view.getByTestId("size").props.accessibilityLabel).toBe("Size");
    await view.rerender(
      <ThemeProvider>
        <RadioGroup {...props} helperText="One of these" error="Pick one" />
      </ThemeProvider>,
    );
    expect(view.queryByText("One of these")).toBeNull();
    expect(view.getByText("Pick one").props.accessibilityLiveRegion).toBe(
      "polite",
    );
  });

  it("pressing the selected option again gives no haptic feedback", async () => {
    const onValueChange = jest.fn();
    const onInteractionFeedback = jest.fn();
    const view = await render(
      <ThemeProvider onInteractionFeedback={onInteractionFeedback}>
        <RadioGroup options={OPTIONS} value="a" onValueChange={onValueChange} />
      </ThemeProvider>,
    );
    await fireEvent.press(view.getByLabelText("Alpha"));
    // Still reported: an app may use it to take the choice back.
    expect(onValueChange).toHaveBeenLastCalledWith("a");
    expect(onInteractionFeedback).not.toHaveBeenCalled();
    await fireEvent.press(view.getByLabelText("Beta"));
    expect(onValueChange).toHaveBeenLastCalledWith("b");
    expect(onInteractionFeedback).toHaveBeenCalledTimes(1);
  });
});

it("controls drawn without words take a name and a testID", async () => {
  const view = await draw(
    <>
      <Checkbox
        accessibilityLabel="Select row 1"
        testID="check"
        checked={false}
        onValueChange={noop}
      />
      <RadioButton
        accessibilityLabel="Default address"
        testID="radio"
        selected={false}
        onPress={noop}
      />
      <Slider
        accessibilityLabel="Zoom"
        testID="slider"
        value={1}
        onValueChange={noop}
      />
      <Rating accessibilityLabel="Service" testID="rating" value={3} />
      <SearchBar testID="search" value="" onChange={noop} />
    </>,
  );
  const name = (id: string) => view.getByTestId(id).props.accessibilityLabel;
  expect(name("check")).toBe("Select row 1");
  expect(name("radio")).toBe("Default address");
  expect(name("slider")).toBe("Zoom");
  expect(name("rating")).toBe("Service: 3 of 5");
  await fireEvent.changeText(view.getByTestId("search"), "a");
});

it("an interactive Rating is a group of its buttons, not a slider", async () => {
  const view = await draw(<Rating value={3} onChange={noop} />);
  const group = view.getByLabelText("Rating: 3 of 5");
  expect(group.props.role).toBe("group");
  expect(group.props.accessibilityRole).toBeUndefined();
});

describe("Autocomplete", () => {
  it("is 40 high when dense, 52 otherwise", async () => {
    const view = await draw(
      <Autocomplete value="" onChange={noop} options={[]} />,
    );
    expect(JSON.stringify(view.toJSON())).toContain('"minHeight":52');
    await view.rerender(
      <ThemeProvider>
        <Autocomplete value="" onChange={noop} options={[]} density="dense" />
      </ThemeProvider>,
    );
    expect(JSON.stringify(view.toJSON())).toContain('"minHeight":40');
  });

  it("keeps the line under the field when reserveHelperText says so", async () => {
    const view = await draw(
      <Autocomplete value="" onChange={noop} options={[]} reserveHelperText />,
    );
    expect(view.getByText(" ", { includeHiddenElements: true })).toBeTruthy();
  });

  it("names its clear button by default", async () => {
    const view = await draw(
      <Autocomplete value="x" onChange={noop} options={[]} />,
    );
    expect(view.getByLabelText("Clear")).toBeTruthy();
  });

  it("keeps a picked default option when only options are allowed", async () => {
    const onChange = jest.fn();
    const onSelectedChange = jest.fn();
    const Host = () => {
      const [value, setValue] = React.useState("");
      return (
        <Autocomplete
          label="City"
          value={value}
          onChange={(text) => {
            onChange(text);
            setValue(text);
          }}
          options={[]}
          defaultOptions={OPTIONS}
          allowCustomValue={false}
          onSelectedChange={onSelectedChange}
        />
      );
    };
    const view = await draw(<Host />);
    await fireEvent(view.getByLabelText("City"), "focus");
    await fireEvent.press(view.getByText("Alpha"));
    await fireEvent(view.getByLabelText("City"), "blur");
    expect(onChange).toHaveBeenCalledTimes(1);
    expect(view.getByLabelText("City").props.value).toBe("Alpha");
  });
});
