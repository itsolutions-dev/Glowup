import React from "react";
import { Animated, Platform, StyleSheet, Text } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import {
  Carousel,
  CircularProgress,
  LinearProgress,
  ProgressButton,
  Stepper,
  TabContent,
  ThemeProvider,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

afterEach(() => jest.restoreAllMocks());

describe("progress", () => {
  it("counts a value that is not a number as none", async () => {
    const view = await draw(
      <>
        <LinearProgress progress={0 / 0} testID="bar" />
        <CircularProgress progress={0 / 0} testID="ring" />
        <ProgressButton status="loading" progress={0 / 0} testID="button">
          Send
        </ProgressButton>
      </>,
    );
    expect(view.getByTestId("bar").props.accessibilityLabel).toBe(
      "Progress: 0%",
    );
    expect(view.getByTestId("ring").props.accessibilityValue.now).toBe(0);
    expect(view.getByTestId("button").props.accessibilityLabel).toBe(
      "Send, 0%",
    );
    expect(JSON.stringify(view.toJSON())).not.toContain("NaN");
  });

  it("takes a name of its own on the bar, and gives its value in percent", async () => {
    const view = await draw(
      <LinearProgress
        progress={0.4}
        accessibilityLabel="Upload"
        testID="bar"
      />,
    );
    const bar = view.getByTestId("bar");
    expect(bar.props.accessibilityLabel).toBe("Upload");
    expect(bar.props.accessibilityValue).toEqual({ min: 0, max: 100, now: 40 });
  });

  it("grows from empty when an indeterminate bar learns its progress", async () => {
    const setValue = jest.spyOn(Animated.Value.prototype, "setValue");
    const view = await draw(<LinearProgress indeterminate />);
    setValue.mockClear();
    await view.rerender(
      <ThemeProvider>
        <LinearProgress progress={0.2} />
      </ThemeProvider>,
    );
    expect(setValue).toHaveBeenCalledWith(0);
  });

  it("gives its value to the browser", async () => {
    jest.replaceProperty(Platform, "OS", "web");
    const view = await draw(
      <>
        <LinearProgress progress={0.4} testID="bar" />
        <CircularProgress progress={0.4} testID="ring" />
        <CircularProgress progress={0.4} decorative testID="hidden" />
        <Stepper steps={4} variant="dots" activeStep={1} testID="steps" />
      </>,
    );
    for (const id of ["bar", "ring"])
      expect(view.getByTestId(id).props).toMatchObject({
        "aria-valuemin": 0,
        "aria-valuemax": 100,
        "aria-valuenow": 40,
      });
    expect(
      view.getByTestId("hidden", { includeHiddenElements: true }).props,
    ).toMatchObject({ "aria-hidden": true });
    expect(view.getByLabelText("Step 2 of 4").props).toMatchObject({
      "aria-valuemax": 4,
      "aria-valuenow": 2,
    });
  });
});

describe("Stepper", () => {
  it("never announces a step past the last", async () => {
    const view = await draw(
      <Stepper steps={5} variant="progress" activeStep={5} />,
    );
    expect(view.getByLabelText("Step 5 of 5")).toBeTruthy();
  });

  it("takes the words of a step from stepLabel", async () => {
    const stepLabel = (step: number, count: number, label?: string) =>
      label ? `Passo ${step}: ${label}` : `Passo ${step} di ${count}`;
    const view = await draw(
      <>
        <Stepper
          steps={3}
          variant="dots"
          activeStep={0}
          stepLabel={stepLabel}
        />
        <Stepper steps={["Dati"]} activeStep={0} stepLabel={stepLabel} />
      </>,
    );
    expect(view.getByLabelText("Passo 1 di 3")).toBeTruthy();
    expect(view.getByLabelText("Passo 1: Dati")).toBeTruthy();
  });

  it("puts its testID on the root of every variant", async () => {
    for (const variant of ["steps", "dots", "progress"] as const) {
      const view = await draw(
        <Stepper steps={2} variant={variant} activeStep={0} testID="steps" />,
      );
      expect(view.getByTestId("steps")).toBeTruthy();
      await view.unmount();
    }
  });
});

describe("Carousel", () => {
  const slides = [<Text key="a">One</Text>, <Text key="b">Two</Text>];

  it("takes its words, a style and a testID", async () => {
    const view = await draw(
      <Carousel
        showArrows
        labels={{ next: "Avanti", goTo: (n) => `Pagina ${n}` }}
        style={{ margin: 7 }}
        testID="slides"
      >
        {slides}
      </Carousel>,
    );
    expect(view.getByLabelText("Avanti")).toBeTruthy();
    expect(view.getByLabelText("Pagina 2")).toBeTruthy();
    expect(
      StyleSheet.flatten(view.getByTestId("slides").props.style).margin,
    ).toBe(7);
  });

  it("keeps a dot chosen when the current slide goes away", async () => {
    const page = (count: number) => (
      <ThemeProvider>
        <Carousel testID="slides">
          {["One", "Two", "Three"].slice(0, count).map((text) => (
            <Text key={text}>{text}</Text>
          ))}
        </Carousel>
      </ThemeProvider>
    );
    const view = await render(page(3));
    await act(() =>
      view.getByTestId("slides").props.onLayout({
        nativeEvent: { layout: { width: 300, height: 200 } },
      }),
    );
    const scroller = view.container.queryAll(
      (n: { props: Record<string, any> }) =>
        n.props.pagingEnabled && !!n.props.onScroll,
    )[0];
    await fireEvent.scroll(scroller, {
      nativeEvent: { contentOffset: { x: 600, y: 0 } },
    });
    await view.rerender(page(2));
    expect(
      view.getByLabelText("Go to slide 2").props.accessibilityState.selected,
    ).toBe(true);
  });
});

it("TabContent takes a testID", async () => {
  const view = await draw(
    <TabContent activeTab={0} testID="content">
      <Text>One</Text>
    </TabContent>,
  );
  expect(view.getByTestId("content")).toBeTruthy();
});
