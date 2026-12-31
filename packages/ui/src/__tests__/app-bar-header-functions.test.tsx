import React from "react";
import { StyleSheet, Text } from "react-native";
import { render } from "@testing-library/react-native";
import { AppBar, ThemeProvider } from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

// react-navigation lets both be functions that draw.
describe("AppBar under a navigator whose options are functions", () => {
  it("draws options.headerTitle(), given the plain title", async () => {
    const view = await draw(
      <AppBar
        route={{ name: "orders" }}
        options={{
          title: "Orders",
          headerTitle: ({ children }: { children: string }) => (
            <Text>{`<${children}>`}</Text>
          ),
        }}
      />,
    );
    expect(view.getByText("<Orders>")).toBeTruthy();
  });

  it("draws options.headerLeft() in place of the derived button", async () => {
    const view = await draw(
      <AppBar
        back
        navigation={{ goBack: () => {} }}
        options={{ title: "Orders", headerLeft: () => <Text>Left</Text> }}
      />,
    );
    expect(view.getByText("Left")).toBeTruthy();
    expect(view.queryByLabelText("Go back")).toBeNull();
  });
});

it("leading={false} leaves no empty slot before the title", async () => {
  const paddings = async (leading?: React.ReactNode) => {
    const view = await draw(<AppBar title="Orders" leading={leading} />);
    return view.container
      .queryAll((n) => !!n.props.style)
      .map((n) => StyleSheet.flatten(n.props.style).paddingStart)
      .filter((p) => p !== undefined);
  };
  expect(await paddings(false)).toEqual(await paddings());
  expect(await paddings(false)).toHaveLength(1);
});
