import React from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import {
  Button,
  Chip,
  DataGrid,
  Dialog,
  IconButton,
  ListItem,
  PageHeader,
  ThemeProvider,
  Typography,
  palettes,
  type ComponentDefaults,
} from "..";

const palette = palettes.databeasy;

const draw = (ui: React.ReactElement, componentDefaults?: ComponentDefaults) =>
  render(
    <ThemeProvider
      initialPalette={palette}
      initialMode="light"
      componentDefaults={componentDefaults}
    >
      {ui}
    </ThemeProvider>,
  );

type Tree = Awaited<ReturnType<typeof draw>>;

/** Every flattened style in the tree. */
const styles = (tree: Tree): Record<string, any>[] => {
  const found: Record<string, any>[] = [];
  const walk = (node: any) => {
    if (!node || typeof node === "string") return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (node.props.style) {
      found.push(StyleSheet.flatten(node.props.style as never) ?? {});
    }
    node.children?.forEach(walk);
  };
  walk(tree.toJSON());
  return found;
};

const fontSize = (tree: Tree, text: string) =>
  StyleSheet.flatten(tree.getByText(text).props.style).fontSize;

describe("componentDefaults", () => {
  it("gives a prop left out its default, and lets the one given win", async () => {
    const tree = await draw(
      <>
        <IconButton icon="close" accessibilityLabel="Plain" testID="plain" />
        <IconButton
          icon="close"
          accessibilityLabel="Own"
          variant="standard"
          testID="own"
        />
      </>,
      { IconButton: { variant: "tonal" } },
    );
    const background = (id: string) =>
      StyleSheet.flatten(tree.getByTestId(id).props.style).backgroundColor;
    expect(background("plain")).toBe(palette.light.secondaryContainer);
    expect(background("own")).toBe("transparent");
  });

  it("merges a nested provider's over the outer one's", async () => {
    const tree = await draw(
      <ThemeProvider
        initialPalette={palette}
        componentDefaults={{ PageHeader: { overline: "Inner" } }}
      >
        <PageHeader />
      </ThemeProvider>,
      { PageHeader: { title: "Outer" } },
    );
    expect(tree.getByText("Outer")).toBeTruthy();
    expect(tree.getByText("Inner")).toBeTruthy();
  });

  it("draws a brand button on the gradient at its height, another role solid", async () => {
    const tree = await draw(
      <>
        <Button testID="primary">Save</Button>
        <Button testID="error" color="error">
          Delete
        </Button>
      </>,
      { Button: { brand: true, height: 40 } },
    );
    const style = (id: string) =>
      StyleSheet.flatten(tree.getByTestId(id).props.style);
    expect(style("primary").minHeight).toBe(40);
    expect(style("primary").backgroundColor).toBe(palette.gradient!.light.from);
    expect(style("error").minHeight).toBe(40);
    expect(style("error").backgroundColor).toBe(palette.light.error);
  });

  it("raises a chip to its minimum size", async () => {
    const tree = await draw(<Chip size="xs" label="Tag" />, {
      Chip: { minSize: "medium" },
    });
    expect(styles(tree).some((style) => style.height === 32)).toBe(true);
    expect(styles(tree).some((style) => style.height === 16)).toBe(false);
  });

  it("takes a card header's title to primary", async () => {
    const tree = await draw(<PageHeader variant="card" title="Leads" />, {
      PageHeader: { titleColor: "primary" },
    });
    expect(StyleSheet.flatten(tree.getByText("Leads").props.style).color).toBe(
      palette.light.primary,
    );
  });

  it("puts a dialog's icon beside its title, a rule above the actions only once under the header", async () => {
    const dialog = (
      <Dialog
        visible
        title="New lead"
        icon="account"
        onClose={() => {}}
        actions={<Button>Save</Button>}
        testID="d"
      >
        body
      </Dialog>
    );
    const start = await draw(dialog, { Dialog: { headerAlign: "start" } });
    expect(
      StyleSheet.flatten(start.getByText("New lead").props.style).textAlign,
    ).toBe("left");
    expect(start.queryByTestId("d-divider-bottom")).toBeTruthy();
    expect(start.queryByTestId("d-divider-top")).toBeNull();
    const centred = await draw(dialog);
    expect(centred.queryByTestId("d-divider-bottom")).toBeNull();
  });
});

describe("textScale large", () => {
  const grid = (
    <DataGrid
      data={[{ id: 1, name: "Ada", note: "x" }]}
      columns={[
        { id: "name", label: "Name" },
        {
          id: "note",
          label: "Note",
          renderCell: () => <Typography variant="bodySmall">custom</Typography>,
        },
      ]}
    />
  );

  it("draws a grid's cells and custom cells a pixel bigger", async () => {
    const plain = await draw(grid);
    const large = await draw(grid, { DataGrid: { textScale: "large" } });
    expect(fontSize(large, "Ada")).toBeGreaterThan(fontSize(plain, "Ada")!);
    expect(fontSize(large, "custom")).toBe(
      palette.typography!.bodySmall!.fontSize! + 1,
    );
  });

  it("does not enlarge a list inside a list twice", async () => {
    const tree = await draw(
      <ListItem
        primaryText="outer"
        secondaryText={<ListItem primaryText="inner" secondaryText="detail" />}
      />,
      { ListItem: { textScale: "large" } },
    );
    expect(fontSize(tree, "detail")).toBe(
      palette.typography!.bodyMedium!.fontSize! + 1,
    );
  });
});

describe("IconButton badge", () => {
  it("is not clipped by the button's circle", async () => {
    const tree = await draw(
      <IconButton
        icon="filter-variant"
        accessibilityLabel="Filters"
        badge={3}
      />,
    );
    expect(tree.getByText("3")).toBeTruthy();
    expect(styles(tree).some((style) => style.overflow === "hidden")).toBe(
      false,
    );
  });
});
