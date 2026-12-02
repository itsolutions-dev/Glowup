import React from "react";
import { render, screen } from "@testing-library/react";
import { View } from "react-native";
import {
  Avatar,
  Badge,
  Button,
  Drawer,
  DrawerItem,
  Input,
  StatusBadge,
  Table,
  ThemeProvider,
  palettes,
} from "..";

// Found by measuring the CRM on the web (1/12): things side by side that should
// match and did not.

const edge = (el: HTMLElement, side: "Top" | "Left") => {
  const cs = getComputedStyle(el);
  return (
    parseFloat(cs[`padding${side}`]) +
    parseFloat(cs[`border${side}Width`] || "0")
  );
};

describe("an outlined Button is the size of a filled one", () => {
  it.each([["normal"], ["dense"]] as const)("%s", (density) => {
    render(
      <ThemeProvider>
        <Button density={density}>Save</Button>
        <Button density={density} variant="outlined">
          Sort
        </Button>
      </ThemeProvider>,
    );
    const filled = screen.getByRole("button", { name: "Save" });
    const outlined = screen.getByRole("button", { name: "Sort" });
    expect(edge(outlined, "Top")).toBe(edge(filled, "Top"));
    expect(edge(outlined, "Left")).toBe(edge(filled, "Left"));
  });
});

// The CRM's Filters panel: title at 16, fields at 24, buttons at 28.
it("a Drawer sheet starts its title, body and buttons at the same inset", () => {
  render(
    <ThemeProvider>
      <Drawer
        title="Filters"
        showCloseButton
        onClose={() => {}}
        actions={<Button>Confirm</Button>}
      >
        <View testID="field" />
      </Drawer>
    </ThemeProvider>,
  );
  const px = (el: Element, prop: string) =>
    parseFloat(getComputedStyle(el).getPropertyValue(prop) || "0");
  const title = screen.getByRole("heading", { name: "Filters" });
  const body = screen.getByTestId("field").parentElement as HTMLElement;
  const button = screen.getByRole("button", { name: "Confirm" });
  const bodyInset = px(body, "padding-left");
  expect(bodyInset).toBe(24);
  expect(
    px(title.parentElement as Element, "padding-left") +
      px(title, "padding-left"),
  ).toBe(bodyInset);
  expect(
    px(button.parentElement as Element, "padding-left") +
      px(button, "margin-left"),
  ).toBe(bodyInset);
});

// Collapsed to icons, the CRM's rail drew a 10px scrollbar inside its 72px and
// the icons sat 5px left of centre. jsdom has no `scrollbar-width`, so this
// reads react-native-web's class for a hidden indicator.
it.each([
  [true, "hides"],
  [false, "keeps"],
])("a Drawer collapsed=%s %s its scrollbar", (collapsed) => {
  render(
    <ThemeProvider>
      <Drawer collapsed={collapsed}>
        <DrawerItem label="Leads" icon="account-outline" href="/leads" />
      </Drawer>
    </ThemeProvider>,
  );
  let scroller = screen.getByRole("link", { name: "Leads" }) as HTMLElement;
  while (getComputedStyle(scroller).overflowY !== "auto")
    scroller = scroller.parentElement as HTMLElement;
  expect(/scrollbarWidth/.test(scroller.className)).toBe(collapsed);
});

// Every text on the CRM was in Roboto but these, in the system font: the
// Avatar's initials and the Badge on Filters (both seen on the site), a
// field's prefix and suffix, a StatusBadge and a Table header.
it.each([
  ["Avatar", <Avatar key="a" name="IT Solutions" />, "IS"],
  ["Badge", <Badge key="b" count={3} />, "3"],
  [
    "prefix",
    <Input
      key="p"
      label="Price"
      value=""
      onChange={() => {}}
      prefix="€"
      suffix="kg"
    />,
    "€",
  ],
  [
    "suffix",
    <Input
      key="s"
      label="Price"
      value=""
      onChange={() => {}}
      prefix="€"
      suffix="kg"
    />,
    "kg",
  ],
  ["StatusBadge", <StatusBadge key="st" label="Paid" />, "Paid"],
  [
    "Table header",
    <Table
      key="t"
      columns={[{ id: "name", label: "Name" }]}
      data={[{ id: "1", name: "Ada" }]}
    />,
    "Name",
  ],
])("%s uses the palette's font, not the system one", (_, ui, text) => {
  render(
    <ThemeProvider initialPalette={palettes.databeasy}>{ui}</ThemeProvider>,
  );
  expect(getComputedStyle(screen.getByText(text)).fontFamily).toMatch(
    /^Roboto_/,
  );
});
