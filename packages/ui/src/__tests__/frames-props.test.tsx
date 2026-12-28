import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { fireEvent, render, within } from "@testing-library/react-native";
import {
  Banner,
  Button,
  Dialog,
  FAB,
  PageHeader,
  SpeedDial,
  Tabs,
  ThemeProvider,
  useTheme,
  type Theme,
} from "..";
import { getStateColor } from "../providers/ThemeProvider";

type Node = { props: { style?: unknown }; parent?: Node | null };

let theme: Theme;
const Probe = () => {
  const current = useTheme().theme;
  useEffect(() => {
    theme = current;
  });
  return null;
};

const draw = (ui: React.ReactElement) =>
  render(
    <ThemeProvider>
      <Probe />
      {ui}
    </ThemeProvider>,
  );

const flat = (node: Node) =>
  (StyleSheet.flatten(node.props.style as never) ?? {}) as Record<string, any>;

/** The first style on the node or above it that sets `key`. */
const upwards = (node: Node, key: string) => {
  for (let n: Node | null | undefined = node; n; n = n.parent) {
    const value = flat(n)[key];
    if (value !== undefined) return value;
  }
  return undefined;
};

describe("Tabs", () => {
  it("badge is a pill after the label, and 0 is a count too", async () => {
    const view = await draw(
      <Tabs
        tabs={[
          { label: "Deals", badge: 4 },
          { label: "Sales", badge: 0 },
        ]}
        onChange={() => {}}
      />,
    );
    // The active tab's pill takes the role's container, the others the neutral one.
    expect(upwards(view.getByText("4") as never, "backgroundColor")).toBe(
      theme.colors.primaryContainer,
    );
    expect(upwards(view.getByText("0") as never, "backgroundColor")).toBe(
      theme.colors.surfaceContainerHighest,
    );
  });

  it("trailing sits at the end of the bar, after the tabs", async () => {
    const view = await draw(
      <Tabs
        tabs={["One", "Two"]}
        onChange={() => {}}
        trailing={<Text>€ 234.400</Text>}
        testID="tabs"
      />,
    );
    // Last in the bar's row, after the strip that holds the tabs.
    const trailing = view.getByTestId("tabs-trailing");
    const row = trailing.parent!.children;
    expect(row[row.length - 1]).toBe(trailing);
    expect(row.length).toBe(2);
    expect(view.getByText("€ 234.400")).toBeTruthy();
  });
});

describe("PageHeader", () => {
  it("subtitle is a line under the title and tags follow the title in its row", async () => {
    const view = await draw(
      <PageHeader
        title="Rossi Srl"
        subtitle="Cliente dal 2019"
        tags={<Text>Tag</Text>}
      />,
    );
    const subtitle = view.getByText("Cliente dal 2019");
    expect(flat(subtitle as never).color).toBe(theme.colors.onSurfaceVariant);
    const title = view.getByText("Rossi Srl");
    const tag = view.getByText("Tag");
    // Same row as the title, which is the first of its children.
    expect(tag.parent?.parent).toBe(title.parent?.parent);
    expect(subtitle.parent?.parent).not.toBe(title.parent?.parent);
  });
});

describe("Banner", () => {
  const banner = (props: Record<string, unknown> = {}) =>
    draw(<Banner visible message="Check this." type="warning" {...props} />);

  it('draws layout="strip" as one rounded row with its actions at the end, in the text colour', async () => {
    const onPress = jest.fn();
    const view = await banner({
      layout: "strip",
      dense: true,
      actions: [{ label: "Assign", onPress }],
    });
    await fireEvent.press(view.getByText("Assign"));
    expect(onPress).toHaveBeenCalledTimes(1);
    // On the message's own row, not in a row of buttons under it.
    expect(view.getByText("Assign").parent?.parent).toBe(
      view.getByText("Check this.").parent,
    );
    expect(flat(view.getByText("Assign") as never).color).toBe(
      flat(view.getByText("Check this.") as never).color,
    );
    const container = view.toJSON() as unknown as {
      props: { style?: unknown };
    };
    const box = StyleSheet.flatten(container.props.style as never) as Record<
      string,
      unknown
    >;
    expect(box).toMatchObject({ borderRadius: theme.shape.small });
    expect(box.borderBottomWidth).toBeUndefined();
    // The default banner keeps the actions in a row below.
    const plain = await banner({ actions: [{ label: "Assign", onPress }] });
    expect(plain.getByText("Assign").parent?.parent).not.toBe(
      plain.getByText("Check this.").parent,
    );
  });

  it("items list lines under the message; those with onPress are links", async () => {
    const onPress = jest.fn();
    const view = await banner({
      items: [{ text: "Fix the date", onPress }, { text: "Plain line" }],
    });
    await fireEvent.press(view.getByText("Fix the date"));
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(view.getByText("Plain line")).toBeTruthy();
    expect(
      flat(view.getByText("Fix the date") as never).textDecorationLine,
    ).toBe("underline");
    expect(flat(view.getByText("Plain line") as never).textDecorationLine).toBe(
      undefined,
    );
  });

  it("dense tightens the padding and the type", async () => {
    const normal = await banner();
    const dense = await banner({ dense: true });
    const padding = (view: typeof normal) =>
      upwards(view.getByText("Check this.") as never, "paddingTop");
    expect(padding(dense)).toBeLessThan(padding(normal));
    expect(flat(dense.getByText("Check this.") as never).fontSize).toBe(
      theme.typography.bodySmall.fontSize,
    );
  });

  it("surface primary draws onPrimary text on a tint of it, whatever the type", async () => {
    const view = await banner({ surface: "primary" });
    expect(flat(view.getByText("Check this.") as never).color).toBe(
      theme.colors.onPrimary,
    );
    const tint = upwards(
      view.getByText("Check this.") as never,
      "backgroundColor",
    );
    expect(tint).not.toBe(theme.colors.warningContainer);
    expect(tint).toBe(
      getStateColor(theme.colors.primary, theme.colors.onPrimary, "press"),
    );
    expect(
      upwards(view.getByText("Check this.") as never, "borderRadius"),
    ).toBe(theme.shape.small);
  });
});

describe("Dialog", () => {
  it("subtitle sits under the title, and headerActions before the close icon", async () => {
    const view = await draw(
      <Dialog
        visible
        title="New lead"
        subtitle="Step 1"
        headerActions={<Text>Menu</Text>}
        onClose={() => {}}
      >
        Body
      </Dialog>,
    );
    const texts = view
      .getAllByText(/^(New lead|Step 1)$/)
      .map((t) => t.props.children);
    expect(texts).toEqual(["New lead", "Step 1"]);
    const tree = JSON.stringify(view.toJSON());
    expect(tree.indexOf("Menu")).toBeLessThan(tree.indexOf("dialog-close"));
  });

  it("maxWidth replaces the width token's limit", async () => {
    const view = await draw(
      <Dialog visible title="Form" width="xs" maxWidth={720}>
        Body
      </Dialog>,
    );
    expect(upwards(view.getByText("Form") as never, "maxWidth")).toBe(720);
  });

  it("scrim picks the layer behind: normal, lighter, or none", async () => {
    const opacity = (scrim?: "normal" | "light" | "none") =>
      draw(
        <Dialog visible title="T" scrim={scrim}>
          Body
        </Dialog>,
      ).then((view) => {
        const layer = view.queryByTestId("dialog-scrim", {
          includeHiddenElements: true,
        });
        return layer ? flat(layer as never).backgroundColor : null;
      });
    const normal = await opacity();
    const light = await opacity("light");
    expect(normal).toMatch(/0\.32\)$/);
    expect(light).toMatch(/0\.16\)$/);
    expect(await opacity("none")).toBeNull();
  });

  it("position bottomEnd is a card in the corner that is no Modal and leaves the page free", async () => {
    const view = await draw(
      <View>
        <Text>Page</Text>
        <Dialog
          visible
          title="Incoming call"
          position="bottomEnd"
          scrim="none"
          onClose={() => {}}
        >
          Body
        </Dialog>
      </View>,
    );
    // Not a Modal: nothing traps focus or answers Escape and Android back.
    expect(JSON.stringify(view.toJSON())).not.toContain('"Modal"');
    const modal = await draw(
      <Dialog visible title="T">
        Body
      </Dialog>,
    );
    expect(JSON.stringify(modal.toJSON())).toContain('"Modal"');
    const layer = view.getByTestId("dialog");
    expect(layer.props.pointerEvents).toBe("box-none");
    expect(flat(layer as never)).toMatchObject({
      justifyContent: "flex-end",
      alignItems: "flex-end",
    });
    expect(
      view.queryByTestId("dialog-scrim", { includeHiddenElements: true }),
    ).toBeNull();
    expect(view.getByText("Incoming call")).toBeTruthy();
  });
});

describe("Dialog actions", () => {
  it("takes three buttons in the footer", async () => {
    const view = await draw(
      <Dialog
        visible
        title="Delete"
        actions={
          <>
            <Button>Cancel</Button>
            <Button>Deactivate</Button>
            <Button>Delete</Button>
          </>
        }
      >
        Body
      </Dialog>,
    );
    const row = within(view.getByTestId("dialog-actions"));
    for (const label of ["Cancel", "Deactivate", "Delete"]) {
      expect(row.getByText(label)).toBeTruthy();
    }
  });
});

describe("SpeedDial placement", () => {
  const draw1 = (placement: "floating" | "inline", Dial = SpeedDial) =>
    draw(
      <View style={{ position: "absolute", bottom: 16, right: 16 }}>
        <Dial
          testID="dial"
          mainIcon="plus"
          placement={placement}
          defaultOpen
          actions={[{ id: 1, label: "Add", icon: "plus", onPress: () => {} }]}
        />
      </View>,
    );

  it("inline sits exactly where its parent puts it, and its dismiss layer is not 0 x 0", async () => {
    const inline = await draw1("inline");
    const floating = await draw1("floating");
    // The floating dial adds the 16 dp corner offset of its own; inline adds none, like an inline FAB.
    expect(upwards(floating.getByTestId("dial") as never, "bottom")).toBe(
      16 + 0,
    );
    const fab = await draw(
      <View style={{ position: "absolute", bottom: 16, right: 16 }}>
        <FAB
          testID="fab"
          icon="plus"
          label="Add"
          placement="inline"
          onClick={() => {}}
        />
      </View>,
    );
    const offsets = (view: typeof inline, id: string) => {
      const out: unknown[] = [];
      for (
        let n = view.getByTestId(id) as unknown as Node | null | undefined;
        n;
        n = n.parent
      ) {
        const { bottom, right } = flat(n);
        if (bottom !== undefined || right !== undefined)
          out.push([bottom, right]);
      }
      return out;
    };
    expect(offsets(inline, "dial")).toEqual(offsets(fab, "fab"));
    const dismiss = flat(inline.getByTestId("dial-dismiss") as never);
    expect(dismiss.width).toBeGreaterThan(0);
    expect(dismiss.height).toBeGreaterThan(0);
  });
});
