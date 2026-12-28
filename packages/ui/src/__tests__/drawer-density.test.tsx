import React from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import { Drawer, DrawerItem, DrawerSection, ThemeProvider } from "..";
import type { Density } from "..";

const styleOf = (element: { props: { style?: unknown } }) =>
  StyleSheet.flatten(element.props.style as never) as Record<string, unknown>;

const menu = (provider?: Density, props = {}) =>
  render(
    <ThemeProvider density={provider}>
      <Drawer testID="drawer" {...props}>
        <DrawerSection title="Admin" collapsible>
          <DrawerItem label="Users" icon="account-outline" onClick={() => {}} />
        </DrawerSection>
      </Drawer>
    </ThemeProvider>,
  );

describe("Drawer density", () => {
  it("is 56 px items by default", async () => {
    const { getByLabelText } = await menu();
    expect(styleOf(getByLabelText("Users")).minHeight).toBe(56);
  });

  it('packs 32 px pills, 2 px apart on each side, with density="dense"', async () => {
    const { getByLabelText } = await menu(undefined, { density: "dense" });
    expect(styleOf(getByLabelText("Users"))).toMatchObject({
      minHeight: 32,
      marginVertical: 2,
    });
    // The section still opens and closes.
    expect(getByLabelText("Admin").props.accessibilityState.expanded).toBe(
      true,
    );
  });

  it("follows the ThemeProvider's density, and its own prop wins", async () => {
    const dense = await menu("dense");
    expect(styleOf(dense.getByLabelText("Users")).minHeight).toBe(32);
    const normal = await menu("dense", { density: "normal" });
    expect(styleOf(normal.getByLabelText("Users")).minHeight).toBe(56);
  });

  it("is a 56 px rail when collapsed", async () => {
    const { getByTestId } = await menu(undefined, {
      density: "dense",
      collapsed: true,
    });
    expect(styleOf(getByTestId("drawer")).width).toBe(56);
  });
});
