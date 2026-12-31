import React from "react";
import { StyleSheet } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import { Avatar, Breadcrumbs, Chip, ListItem, ThemeProvider } from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

// What takes the touch: a Pressable answers onStartShouldSetResponder. A
// picture or a tag that nothing presses must not, or the row under it never
// hears the tap.
const takesTouch = (view: Awaited<ReturnType<typeof draw>>, id: string) =>
  !!view.getByTestId(id).props.onStartShouldSetResponder?.();

describe("a decoration leaves the press to the row it sits in", () => {
  it("an Avatar without onClick", async () => {
    const view = await draw(<Avatar testID="a" />);
    expect(takesTouch(view, "a")).toBe(false);
    expect(view.getByRole("image")).toBeTruthy();
    const pressable = await draw(<Avatar testID="a" onClick={() => {}} />);
    expect(takesTouch(pressable, "a")).toBe(true);
  });

  it("a Chip without onClick", async () => {
    const view = await draw(<Chip testID="c" label="Live" />);
    expect(takesTouch(view, "c")).toBe(false);
    expect(view.getByText("Live")).toBeTruthy();
    const pressable = await draw(
      <Chip testID="c" label="Live" onClick={() => {}} />,
    );
    expect(takesTouch(pressable, "c")).toBe(true);
  });

  it("a static Chip still says it is selected or disabled", async () => {
    const view = await draw(<Chip label="Live" selected disabled />);
    expect(view.getByLabelText("Live").props.accessibilityState).toMatchObject({
      selected: true,
      disabled: true,
    });
  });
});

it("the current breadcrumb and the ellipsis are not disabled controls", async () => {
  const crumb = (id: string) => ({ id, label: id, onPress: () => {} });
  const view = await draw(
    <Breadcrumbs items={["A", "B", "C", "D"].map(crumb)} maxItems={3} />,
  );
  for (const label of ["D", "…"]) {
    const item = view.getByLabelText(label);
    expect(item.props.accessibilityState?.disabled).not.toBe(true);
    expect(item.props.onStartShouldSetResponder).toBeUndefined();
  }
  expect(view.getByLabelText("D").props.accessibilityState).toMatchObject({
    selected: true,
  });
  expect(view.getAllByRole("link")).toHaveLength(1);
});

it("a disabled ListItem does not light up over its action", async () => {
  const fills = (view: Awaited<ReturnType<typeof draw>>) =>
    view.container
      .queryAll((n) => !!n.props.style)
      .map((n) => StyleSheet.flatten(n.props.style).backgroundColor);
  const at = (disabled: boolean) =>
    draw(
      <ListItem
        primaryText="Row"
        variant="standard"
        onClick={() => {}}
        disabled={disabled}
        action={<Chip label="Live" />}
      />,
    );
  const enabled = await at(false);
  const idle = fills(enabled);
  await fireEvent(enabled.getByText("Live"), "hoverIn");
  expect(fills(enabled)).not.toEqual(idle);
  const off = await at(true);
  await fireEvent(off.getByText("Live"), "hoverIn");
  expect(fills(off)).toEqual(idle);
});
