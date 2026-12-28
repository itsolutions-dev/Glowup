import React from "react";
import { StyleSheet, Text } from "react-native";
import { render } from "@testing-library/react-native";
import { Button, Dialog, ThemeProvider } from "..";
import type { DialogProps } from "..";

const draw = (props: Partial<DialogProps> = {}) =>
  render(
    <ThemeProvider>
      <Dialog visible title="Edit route" onClose={() => {}} {...props}>
        Body
      </Dialog>
    </ThemeProvider>,
  );

describe("Dialog overline, leadingActions, dividers", () => {
  it("shows the overline above the title", async () => {
    const view = await draw({ overline: "Branch 12" });
    const texts = view
      .getAllByText(/^(Branch 12|Edit route)$/)
      .map((t) => t.props.children);
    expect(texts).toEqual(["Branch 12", "Edit route"]);
  });

  it("draws leading actions on the start of the row", async () => {
    const view = await draw({
      leadingActions: <Button>Delete</Button>,
      actions: <Button>Save</Button>,
      slotStyles: {},
    });
    const order = view
      .getAllByRole("button")
      .map((b) => b.props.accessibilityLabel ?? "")
      .filter((l) => l === "Delete" || l === "Save");
    expect(order).toEqual(["Delete", "Save"]);
    const row = view.getByTestId("dialog-actions");
    expect(StyleSheet.flatten(row.props.style).justifyContent).toBe(
      "space-between",
    );
  });

  it("draws leading actions without trailing ones", async () => {
    const view = await draw({
      leadingActions: <Button>Delete</Button>,
      onClose: () => {},
      closeIcon: false,
    });
    expect(view.getByText("Delete")).toBeTruthy();
    // The fallback close button belongs to a dialog with no actions at all.
    expect(view.queryByText("Close")).toBeNull();
  });

  it("draws dividers around the body", async () => {
    const lined = await draw({ dividers: true });
    expect(lined.getByTestId("dialog-divider-top")).toBeTruthy();
    expect(lined.getByTestId("dialog-divider-bottom")).toBeTruthy();
    const plain = await draw();
    expect(plain.queryByTestId("dialog-divider-top")).toBeNull();
  });

  it("starts the header at the start, compact, with the overline in capitals, when compactHeader", async () => {
    const centred = await draw({ overline: "Nuova riga", title: "Riga" });
    expect(
      StyleSheet.flatten(centred.getByText("Riga").props.style).textAlign,
    ).toBe("center");
    expect(centred.getByText("Nuova riga")).toBeTruthy();
    await centred.unmount();
    const compact = await draw({
      overline: "Nuova riga",
      title: "Riga",
      compactHeader: true,
    });
    const title = StyleSheet.flatten(compact.getByText("Riga").props.style);
    expect(title.textAlign).toBe("left");
    expect(title.fontSize).toBe(14);
    const overline = compact.getByText("NUOVA RIGA");
    expect(StyleSheet.flatten(overline.props.style).textAlign).toBe("left");
  });

  it("puts the icon before the title when compactHeader, and draws no fallback Close button without a close icon", async () => {
    const view = await draw({
      title: "Riga",
      icon: "file-tree-outline",
      compactHeader: true,
      closeIcon: false,
      headerActions: <Button>Chiudi</Button>,
    });
    expect(view.getByText("Riga")).toBeTruthy();
    expect(view.getAllByText("Chiudi")).toHaveLength(1);
    expect(view.queryByText("Close")).toBeNull();
    // Centred and with the default, the Close button still stands in for the icon.
    const plain = await draw({ closeIcon: false });
    expect(plain.getByText("Close")).toBeTruthy();
  });

  it("draws a titleAccessory beside the title when compactHeader, and not otherwise", async () => {
    const compact = await draw({
      title: "Riga",
      compactHeader: true,
      titleAccessory: <Text>Nuovo</Text>,
    });
    expect(compact.getByText("Nuovo")).toBeTruthy();
    const title = StyleSheet.flatten(compact.getByText("Riga").props.style);
    expect(title.flexShrink).toBe(1);
    const plain = await draw({
      title: "Riga",
      titleAccessory: <Text>Nuovo</Text>,
    });
    expect(plain.queryByText("Nuovo")).toBeNull();
  });

  it("keeps only the end of a compact title clear of the close icon", async () => {
    const compact = await draw({ title: "Filtri", compactHeader: true });
    const style = StyleSheet.flatten(compact.getByText("Filtri").props.style);
    expect(style.paddingEnd).toBeGreaterThan(0);
    expect(style.paddingStart).toBeUndefined();
    expect(style.paddingHorizontal).toBeUndefined();
    // The centred header keeps both sides clear.
    const plain = await draw({ title: "Filtri" });
    const centred = StyleSheet.flatten(plain.getByText("Filtri").props.style);
    expect(centred.paddingHorizontal).toBeGreaterThan(0);
  });

  it("sizes a compact title with titleSize: small 14, medium 16, large 24, and not without compactHeader", async () => {
    const size = async (props: Partial<DialogProps>) => {
      const view = await draw({ title: "Filtri", ...props });
      return StyleSheet.flatten(view.getByText("Filtri").props.style).fontSize;
    };
    expect(await size({ compactHeader: true })).toBe(14);
    expect(await size({ compactHeader: true, titleSize: "medium" })).toBe(16);
    expect(await size({ compactHeader: true, titleSize: "large" })).toBe(24);
    // The centred header keeps its own title, whatever the size says.
    expect(await size({ titleSize: "large" })).toBe(await size({}));
  });

  it("sizes a compact overline with overlineSize: small 11, medium 14, and not without compactHeader", async () => {
    const size = async (props: Partial<DialogProps>) => {
      const view = await draw({ title: "Filtri", overline: "Riga", ...props });
      return StyleSheet.flatten(
        view.getByText(props.compactHeader ? "RIGA" : "Riga").props.style,
      ).fontSize;
    };
    expect(await size({ compactHeader: true })).toBe(11);
    expect(await size({ compactHeader: true, overlineSize: "medium" })).toBe(
      14,
    );
    expect(await size({ overlineSize: "medium" })).toBe(await size({}));
  });
});
