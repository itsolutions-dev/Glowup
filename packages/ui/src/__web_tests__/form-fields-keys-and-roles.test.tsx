import React, { useState } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  Autocomplete,
  Checkbox,
  CheckboxGroup,
  Dialog,
  Editable,
  Form,
  FormControl,
  FormField,
  Input,
  InputArea,
  NumberField,
  PinInput,
  RadioGroup,
  Rating,
  SearchBar,
  Select,
  Slider,
  ThemeProvider,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);
const noop = () => {};

const CITIES = ["Rome", "Romford", "Milan"].map((label, i) => ({
  id: String(i),
  label,
  value: label,
}));

/** Enter, and what the browser does with it: submits the form unless prevented. */
const enter = (field: HTMLElement) => {
  if (fireEvent.keyDown(field, { key: "Enter" })) {
    field
      .closest("form")
      ?.querySelector<HTMLButtonElement>("button[type=submit]")
      ?.click();
  }
};

// react-native-web's TextInput stops a keydown on its way up, so the listener
// on the document never saw a key typed in the field: arrows, Enter and Escape
// did nothing in a real page (31/12). The tests sent the key to the body.
describe("Autocomplete from the keyboard", () => {
  const onSubmit = jest.fn();
  const onSelectedChange = jest.fn();
  beforeEach(() => jest.clearAllMocks());
  const City = (props: Partial<React.ComponentProps<typeof Autocomplete>>) => {
    const [value, setValue] = useState("ro");
    return (
      <Form onSubmit={onSubmit}>
        <Autocomplete
          label="City"
          value={value}
          onChange={setValue}
          options={CITIES}
          onSelectedChange={onSelectedChange}
          {...(props as object)}
        />
      </Form>
    );
  };
  const open = (ui: React.ReactElement) => {
    draw(ui);
    const field = screen.getByRole("combobox", { name: "City" });
    act(() => field.focus());
    return field as HTMLInputElement;
  };
  const current = (field: HTMLElement) => {
    const id = field.getAttribute("aria-activedescendant");
    return id ? document.getElementById(id)?.textContent : null;
  };

  it("arrows point at an option, Enter picks it without submitting", () => {
    const field = open(<City />);
    expect(current(field)).toBeNull();
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(current(field)).toContain("Rome");
    fireEvent.keyDown(field, { key: "ArrowDown" });
    expect(current(field)).toContain("Romford");
    expect(
      screen
        .getByRole("option", { name: "Romford" })
        .getAttribute("aria-selected"),
    ).toBe("true");
    enter(field);
    expect(field.value).toBe("Romford");
    expect(onSelectedChange).toHaveBeenCalledWith(CITIES[1]);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  it("ArrowUp starts from the last option", () => {
    const field = open(<City />);
    fireEvent.keyDown(field, { key: "ArrowUp" });
    expect(current(field)).toContain("Romford");
    fireEvent.keyDown(field, { key: "ArrowUp" });
    expect(current(field)).toContain("Rome");
  });

  it("Enter keeps the free text and submits the form", () => {
    const field = open(<City />);
    enter(field);
    expect(field.value).toBe("ro");
    expect(onSelectedChange).not.toHaveBeenCalled();
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("Enter takes the first option where only options are allowed", () => {
    const field = open(<City allowCustomValue={false} />);
    expect(current(field)).toContain("Rome");
    enter(field);
    expect(field.value).toBe("Rome");
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("the Enter that ends an IME composition picks nothing", () => {
    const field = open(<City allowCustomValue={false} />);
    fireEvent.keyDown(field, { key: "Enter", isComposing: true });
    expect(field.value).toBe("ro");
  });

  it("is a combobox tied to its listbox, out of the Tab order", () => {
    const field = open(<City error="Pick one" required />);
    const list = screen.getByRole("listbox", { name: "City" });
    expect(field.getAttribute("aria-controls")).toBe(list.id);
    expect(field.getAttribute("aria-expanded")).toBe("true");
    expect(field.getAttribute("aria-autocomplete")).toBe("list");
    expect(field.getAttribute("aria-invalid")).toBe("true");
    expect(field.getAttribute("aria-required")).toBe("true");
    for (const option of screen.getAllByRole("option")) {
      expect(option.tabIndex).toBe(-1);
    }
  });

  it("marks the chosen options with `multiple`", () => {
    open(<City multiple selected={[CITIES[0]] as never} />);
    expect(
      screen.getByRole("listbox").getAttribute("aria-multiselectable"),
    ).toBe("true");
    const chosen = screen
      .getAllByRole("option")
      .map((option) => option.getAttribute("aria-selected"));
    expect(chosen).toEqual(["true", "false"]);
  });
});

describe("Enter in a NumberField", () => {
  it("submits the form with the number just typed", () => {
    jest.useFakeTimers();
    const onSubmit = jest.fn();
    const Order = () => {
      const [quantity, setQuantity] = useState(1);
      return (
        <Form onSubmit={() => onSubmit(quantity)}>
          <NumberField
            label="Quantity"
            value={quantity}
            onChange={setQuantity}
          />
        </Form>
      );
    };
    draw(<Order />);
    const field = screen.getByLabelText("Quantity");
    act(() => field.focus());
    fireEvent.change(field, { target: { value: "12" } });
    enter(field);
    act(() => jest.runAllTimers());
    expect(onSubmit.mock.calls).toEqual([[12]]);
    jest.useRealTimers();
  });
});

it("Escape in an Editable inside a Dialog drops the edit, not the dialog", () => {
  const onClose = jest.fn();
  const onCancel = jest.fn();
  draw(
    <Dialog visible animationType="none" title="Customer" onClose={onClose}>
      <Editable
        label="Name"
        testID="name"
        defaultValue="Ada"
        startWithEditView
        onCancel={onCancel}
      />
    </Dialog>,
  );
  const field = screen.getByTestId("name-input");
  fireEvent.keyDown(field, { key: "Escape" });
  fireEvent.keyUp(document.activeElement ?? document.body, { key: "Escape" });
  expect(onCancel).toHaveBeenCalledTimes(1);
  expect(onClose).not.toHaveBeenCalled();
});

describe("what a screen reader is told about a field", () => {
  it.each<[string, () => React.ReactElement, string]>([
    [
      "Input",
      () => <Input label="F" value="" onChange={noop} error="No" required />,
      "textbox",
    ],
    [
      "InputArea",
      () => (
        <InputArea label="F" value="" onChange={noop} error="No" required />
      ),
      "textbox",
    ],
    [
      "NumberField",
      () => (
        <NumberField label="F" value={1} onChange={noop} error="No" required />
      ),
      "textbox",
    ],
    [
      "PinInput",
      () => (
        <PinInput
          length={1}
          label="F"
          value=""
          onChange={noop}
          error="No"
          required
        />
      ),
      "textbox",
    ],
    [
      "Select",
      () => <Select label="F" options={["a"]} error="No" required />,
      "combobox",
    ],
    [
      "RadioGroup",
      () => (
        <RadioGroup
          label="F"
          options={[]}
          value={null}
          onValueChange={noop}
          error="No"
          required
        />
      ),
      "radiogroup",
    ],
  ])("%s says it is wrong and required", (_name, field, role) => {
    draw(field());
    const element = screen.getByRole(role, { name: /^F/ });
    expect(element.getAttribute("aria-invalid")).toBe("true");
    expect(element.getAttribute("aria-required")).toBe("true");
  });

  it("a field with nothing wrong says neither", () => {
    draw(<Input label="F" value="" onChange={noop} />);
    const field = screen.getByRole("textbox");
    expect(field.hasAttribute("aria-invalid")).toBe(false);
    expect(field.hasAttribute("aria-required")).toBe(false);
  });

  it("SearchBar is a search box, not a region of the page", () => {
    draw(<SearchBar value="" onChange={noop} placeholder="Find" />);
    expect(screen.getByRole("searchbox", { name: "Find" }).tagName).toBe(
      "INPUT",
    );
    expect(screen.queryByRole("search")).toBeNull();
  });

  it("a multiple Select is named with what is selected", () => {
    draw(
      <Select
        label="Cities"
        multiple
        options={["Rome", "Milan"]}
        value={["Rome", "Milan"]}
      />,
    );
    expect(
      screen.getByRole("combobox", { name: "Cities, Rome, Milan" }),
    ).toBeTruthy();
  });

  it("an interactive Rating is a named group of buttons", () => {
    draw(<Rating value={2} onChange={noop} accessibilityLabel="Service" />);
    const group = screen.getByRole("group", { name: "Service: 2 of 5" });
    expect(group.querySelectorAll("[role=button]")).toHaveLength(5);
    expect(screen.queryByRole("slider")).toBeNull();
  });

  it("FormControl names the control it groups, a CheckboxGroup only once", () => {
    draw(
      <Form initialValues={{ volume: 3, days: [] }}>
        <FormField name="volume" control label="Volume" trigger="onValueChange">
          {(field) => <Slider {...field} />}
        </FormField>
        <FormControl label="Terms">
          <Checkbox label="I accept" checked={false} onValueChange={noop} />
        </FormControl>
        <CheckboxGroup
          label="Days"
          value={[]}
          onChange={noop}
          options={[{ label: "Mon", value: 1 }]}
        />
      </Form>,
    );
    expect(
      screen
        .getByRole("group", { name: "Volume" })
        .contains(screen.getByRole("slider")),
    ).toBe(true);
    expect(screen.getByRole("group", { name: "Terms" })).toBeTruthy();
    expect(screen.getAllByRole("group", { name: "Days" })).toHaveLength(1);
  });
});
