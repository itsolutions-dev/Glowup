import React from "react";
import { StyleSheet, Text } from "react-native";
import { render } from "@testing-library/react-native";
import {
  Accordion,
  Avatar,
  Badge,
  Breadcrumbs,
  Card,
  Chip,
  Divider,
  EmptyState,
  ListItem,
  ListSection,
  ListSubheader,
  NavBar,
  NavigationRail,
  StatusBadge,
  ThemeProvider,
  ToggleButton,
  ToggleButtonGroup,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

const crumbs = [{ id: "h", label: "Home" }];
const nav = {
  items: [{ id: "h", label: "Home", icon: "home-outline" as const }],
  activeId: "h",
};
const mark = { testID: "it", style: { marginTop: 7 } };

it.each<[string, React.ReactElement]>([
  ["Avatar", <Avatar key="k" {...mark} />],
  ["Breadcrumbs", <Breadcrumbs key="k" items={crumbs} {...mark} />],
  ["EmptyState", <EmptyState key="k" title="None" {...mark} />],
  ["NavBar", <NavBar key="k" {...nav} {...mark} />],
  ["StatusBadge", <StatusBadge key="k" label="Due" {...mark} />],
])("%s takes testID and style", async (_name, ui) => {
  const view = await draw(ui);
  expect(view.getByTestId("it")).toBeTruthy();
  expect(
    view.container.queryAll(
      (n) =>
        !!n.props.style && StyleSheet.flatten(n.props.style).marginTop === 7,
    ),
  ).toHaveLength(1);
});

it.each<[string, React.ReactElement]>([
  [
    "Accordion",
    <Accordion key="k" title="t" testID="it">
      x
    </Accordion>,
  ],
  ["Badge", <Badge key="k" count={3} testID="it" />],
  ["Card.Title", <Card.Title key="k" title="t" testID="it" />],
  [
    "Card.Content",
    <Card.Content key="k" testID="it">
      <Text>x</Text>
    </Card.Content>,
  ],
  [
    "Card.Actions",
    <Card.Actions key="k" testID="it">
      <Text>x</Text>
    </Card.Actions>,
  ],
  ["Divider", <Divider key="k" testID="it" />],
  [
    "a labelled Divider",
    <Divider key="k" testID="it">
      or
    </Divider>,
  ],
  [
    "ListSection",
    <ListSection key="k" testID="it">
      <Text>x</Text>
    </ListSection>,
  ],
  [
    "ListSubheader",
    <ListSubheader key="k" testID="it">
      x
    </ListSubheader>,
  ],
  [
    "ToggleButton",
    <ToggleButton key="k" label="t" active onPress={() => {}} testID="it" />,
  ],
  [
    "ToggleButtonGroup",
    <ToggleButtonGroup
      key="k"
      options={[{ value: "a", label: "A" }]}
      value="a"
      onValueChange={() => {}}
      testID="it"
    />,
  ],
])("%s takes testID", async (_name, ui) => {
  const view = await draw(ui);
  expect(view.getByTestId("it")).toBeTruthy();
});

it.each<[string, React.ReactElement]>([
  ["Avatar", <Avatar key="k" name="Ada" accessibilityLabel="Named" />],
  [
    "Breadcrumbs",
    <Breadcrumbs key="k" items={crumbs} accessibilityLabel="Named" />,
  ],
  [
    "Chip",
    <Chip key="k" label="IT" onClick={() => {}} accessibilityLabel="Named" />,
  ],
  [
    "ListItem",
    <ListItem
      key="k"
      primaryText="x"
      onClick={() => {}}
      accessibilityLabel="Named"
    />,
  ],
  ["NavBar", <NavBar key="k" {...nav} accessibilityLabel="Named" />],
  [
    "NavigationRail",
    <NavigationRail key="k" {...nav} accessibilityLabel="Named" />,
  ],
])("%s takes accessibilityLabel", async (_name, ui) => {
  const view = await draw(ui);
  expect(view.getAllByLabelText("Named")).toHaveLength(1);
});

it("a number is text too in a Divider and an Accordion", async () => {
  const view = await draw(
    <>
      <Divider>{0}</Divider>
      <Accordion title="t" expanded>
        {42}
      </Accordion>
    </>,
  );
  expect(view.getByText("0")).toBeTruthy();
  expect(view.getByText("42")).toBeTruthy();
});
