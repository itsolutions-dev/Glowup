import React from "react";
import { Text } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import {
  Button,
  Checkbox,
  Form,
  FormField,
  Input,
  Slider,
  ThemeProvider,
  useForm,
  useWatch,
  type FormInstance,
} from "..";
import { createFormStore, same } from "../components/internal/formStore";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

/** A store whose one field waits for `answer` before it passes or fails. */
const waiting = () => {
  const f = createFormStore({ user: "ada" });
  const onSubmit = jest.fn();
  const onSubmitFailed = jest.fn();
  Object.assign(f.options, { onSubmit, onSubmitFailed });
  let answer: (message?: string) => void = () => {};
  f.register("user", {
    rules: [
      {
        validator: () =>
          new Promise<string | undefined>((resolve) => {
            answer = resolve;
          }),
      },
    ],
  });
  return { f, onSubmit, onSubmitFailed, answer: (m?: string) => answer(m) };
};

// The validation a submission waits for was dropped by a reset or by the form
// leaving the screen, and "no errors" then read as "passed" (31/12).
describe("a submission abandoned while an async rule runs", () => {
  it("a reset does not submit the initial values", async () => {
    const { f, onSubmit, onSubmitFailed, answer } = waiting();
    const done = f.submit();
    f.reset();
    answer("Taken");
    expect(await done).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(onSubmitFailed).not.toHaveBeenCalled();
    expect(f.isSubmitting()).toBe(false);
  });

  it("the next submission works", async () => {
    const { f, onSubmit, answer } = waiting();
    const first = f.submit();
    f.reset();
    answer();
    await first;
    const second = f.submit();
    answer();
    expect(await second).toBe(true);
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it("a form that unmounts does not submit", async () => {
    const onSubmit = jest.fn();
    let answer: (message: string) => void = () => {};
    const validator = () =>
      new Promise<string>((resolve) => {
        answer = resolve;
      });
    const view = await draw(
      <Form initialValues={{ user: "ada" }} onSubmit={onSubmit}>
        <FormField name="user" rules={[{ validator }]} validateOn="submit">
          {(field) => <Input label="User" {...field} />}
        </FormField>
        <Button type="submit">Save</Button>
      </Form>,
    );
    await fireEvent.press(view.getByText("Save"));
    await view.unmount();
    await act(async () => answer("Taken"));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("still submits under StrictMode, which mounts twice", async () => {
    const onSubmit = jest.fn();
    const view = await draw(
      <React.StrictMode>
        <Form initialValues={{ user: "ada" }} onSubmit={onSubmit}>
          <FormField name="user" rules={[{ validator: async () => {} }]}>
            {(field) => <Input label="User" {...field} />}
          </FormField>
          <Button type="submit">Save</Button>
        </Form>
      </React.StrictMode>,
    );
    await fireEvent.press(view.getByText("Save"));
    await act(async () => {});
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });
});

describe("reset with new values", () => {
  it("a field without one goes back to its own initialValue", async () => {
    let form!: FormInstance;
    const Host = () => {
      form = useForm({ email: "" });
      return (
        <Form form={form}>
          <FormField name="country" initialValue="IT">
            {(field) => <Input label="Country" {...field} />}
          </FormField>
        </Form>
      );
    };
    await draw(<Host />);
    await act(async () => form.reset({ email: "ada@example.com" }));
    expect(form.getValues()).toEqual({
      email: "ada@example.com",
      country: "IT",
    });
    expect(form.isDirty()).toBe(false);
    await act(async () => form.reset({ country: "FR" }));
    expect(form.getValue("country")).toBe("FR");
  });
});

describe("the values a field can hold", () => {
  it("compares sets and maps by what is in them, files by identity", () => {
    expect(same(new Set([1, 2]), new Set([2, 1]))).toBe(true);
    expect(same(new Set([1]), new Set([1, 2]))).toBe(false);
    expect(same(new Set([1]), new Set([2]))).toBe(false);
    expect(same(new Map([["a", 1]]), new Map([["a", 1]]))).toBe(true);
    expect(same(new Map([["a", 1]]), new Map([["a", 2]]))).toBe(false);
    expect(same(new Set([1]), {})).toBe(false);
    const file = new Blob(["a"]);
    expect(same(file, file)).toBe(true);
    expect(same(file, new Blob(["b"]))).toBe(false);
  });

  it("a field named after an object's own machinery is an ordinary field", () => {
    const f = createFormStore({});
    f.register("constructor", { rules: [{ required: true }] });
    expect(f.getValue("constructor")).toBeUndefined();
    expect(f.getError("constructor")).toBeUndefined();
    expect(f.getFieldState("constructor").error).toBeUndefined();
    f.setValue("constructor", "Rossi");
    expect(f.getValue("constructor")).toBe("Rossi");
    expect(f.getErrors()).toEqual({});
  });

  it("ignores __proto__ in a name or in the values", () => {
    const f = createFormStore<Record<string, unknown>>({ a: 1 });
    f.setValue("__proto__.admin", true);
    f.setValues(JSON.parse('{"__proto__":{"admin":true}}'));
    expect(f.getValues().admin).toBeUndefined();
    expect(Object.getPrototypeOf(f.getValues())).toBe(Object.prototype);
    expect(({} as { admin?: boolean }).admin).toBeUndefined();
  });
});

describe("useWatch with a list that grows", () => {
  it("gives a value for each name", async () => {
    let form!: FormInstance;
    const Watcher = ({ names }: { names: string[] }) => (
      <Text testID="seen">{JSON.stringify(useWatch(names, form))}</Text>
    );
    const Host = ({ names }: { names: string[] }) => {
      form = useForm({ a: 1, b: 2 });
      return <Watcher names={names} />;
    };
    const view = await draw(<Host names={[]} />);
    const seen = () => JSON.parse(view.getByTestId("seen").props.children);
    expect(seen()).toEqual([]);
    for (const names of [["a"], ["a", "b"], ["a"]]) {
      await view.rerender(
        <ThemeProvider>
          <Host names={names} />
        </ThemeProvider>,
      );
      expect(seen()).toEqual(names.map((n) => form.getValue(n)));
    }
  });
});

describe("a disabled FormField with `control`", () => {
  it("dims the control once: the control dims itself", async () => {
    const view = await draw(
      <Form initialValues={{ terms: false, volume: 3 }} disabled>
        <FormField
          name="terms"
          control
          valuePropName="checked"
          trigger="onValueChange"
        >
          {(field) => <Checkbox label="I accept" {...field} />}
        </FormField>
        <FormField name="volume" control label="Volume" trigger="onValueChange">
          {(field) => <Slider {...field} />}
        </FormField>
      </Form>,
    );
    const dimmed = JSON.stringify(view.toJSON()).split('"opacity":0.38');
    expect(dimmed).toHaveLength(3); // One per control.
  });
});
