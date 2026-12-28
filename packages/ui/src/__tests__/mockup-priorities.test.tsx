import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import {
  Banner,
  Button,
  Dialog,
  StatusBadge,
  ThemeProvider,
  useTheme,
  type Theme,
} from "..";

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

const flat = (node: Node): Record<string, any> =>
  StyleSheet.flatten(node.props.style as never) ?? {};

describe("Button surface", () => {
  const label = async (ui: React.ReactElement) => {
    const view = await draw(ui);
    return flat(view.getByText("Dettagli") as unknown as Node).color;
  };

  it("reads a text button in onPrimary on a primary surface, in the accent by default", async () => {
    expect(
      await label(
        <Button variant="text" surface="primary">
          Dettagli
        </Button>,
      ),
    ).toBe(theme.colors.onPrimary);
    expect(await label(<Button variant="text">Dettagli</Button>)).toBe(
      theme.colors.primary,
    );
    expect(
      await label(
        <Button variant="text" surface="default">
          Dettagli
        </Button>,
      ),
    ).toBe(theme.colors.primary);
  });

  it("leaves the other variants alone", async () => {
    expect(
      await label(
        <Button variant="filled" surface="primary">
          Dettagli
        </Button>,
      ),
    ).toBe(theme.colors.onPrimary);
    const view = await draw(
      <Button variant="outlined" surface="primary">
        Dettagli
      </Button>,
    );
    expect(flat(view.getByText("Dettagli") as unknown as Node).color).toBe(
      theme.colors.primary,
    );
  });
});

describe("Dialog headerRule", () => {
  // The rule is drawn by the view that holds the title: the nearest ancestor of the title that has a bottom border width.
  const rule = async (headerRule?: boolean) => {
    const view = await draw(
      <Dialog visible title="Chiamata" headerRule={headerRule}>
        <></>
      </Dialog>,
    );
    let node = view.getByText("Chiamata") as unknown as Node | null | undefined;
    while (node && flat(node).borderBottomWidth === undefined)
      node = node.parent;
    return node ? flat(node) : undefined;
  };

  it("draws the rule under the header by default, and none when told not to", async () => {
    const drawn = await rule();
    expect(drawn?.borderBottomWidth).toBe(1);
    expect(drawn?.paddingBottom).toBe(theme.spacing.s);
    const left = await rule(true);
    expect(left?.borderBottomWidth).toBe(1);

    const bare = await rule(false);
    expect(bare?.borderBottomWidth).toBe(0);
    expect(bare?.paddingBottom).toBe(0);
  });
});

describe("Dialog slotStyles.overlay", () => {
  const overlay = async (slotStyles?: { overlay?: object }) => {
    const view = await draw(
      <Dialog
        visible
        position="bottomEnd"
        title="Chiamata"
        slotStyles={slotStyles}
        testID="corner"
      >
        <></>
      </Dialog>,
    );
    return flat(view.getByTestId("corner") as unknown as Node);
  };

  it("sets the room between a corner card and the window's edges, 16 px by default", async () => {
    const pinned = await overlay({ overlay: { padding: 28 } });
    expect(pinned.padding).toBe(28);

    const left = await overlay();
    expect(left.padding).toBe(theme.spacing.m);
    const same = await overlay({});
    expect(same.padding).toBe(theme.spacing.m);
  });
});

describe("Banner iconTone", () => {
  // The colours the tree draws text in: the message's, and the glyph's.
  const colours = async (ui: React.ReactElement) => {
    const view = await draw(ui);
    const found: unknown[] = [];
    const walk = (node: any) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) return node.forEach(walk);
      if (node.props?.style) found.push(flat(node as Node).color);
      (node.children ?? []).forEach(walk);
    };
    walk(view.toJSON());
    return found;
  };
  const banner = (iconTone?: "accent" | "soft") => (
    <Banner
      visible
      surface="primary"
      type="warning"
      message="Filiale"
      iconTone={iconTone}
    />
  );

  it("draws the icon of a banner on a primary surface in the type's container colour when soft, the accent by default", async () => {
    const soft = await colours(banner("soft"));
    expect(soft).toContain(theme.colors.warningContainer);
    expect(soft).not.toContain(theme.colors.warning);

    const plain = await colours(banner());
    expect(plain).toContain(theme.colors.warning);
    expect(plain).not.toContain(theme.colors.warningContainer);
    expect(await colours(banner("accent"))).toContain(theme.colors.warning);
  });

  it("leaves a banner on the default surface alone", async () => {
    const found = await colours(
      <Banner visible type="warning" message="Filiale" iconTone="soft" />,
    );
    expect(found).toContain(theme.colors.warning);
  });
});

describe("StatusBadge look", () => {
  const badge = async (look?: "default" | "pill") => {
    const view = await draw(
      <StatusBadge label="8h 6m" type="error" icon={false} look={look} />,
    );
    const text = view.getByText("8h 6m", {
      includeHiddenElements: true,
    }) as unknown as Node;
    return { text: flat(text), box: flat(text.parent as Node) };
  };

  it("draws the pill of a list row, its label in the state's own colour, and the badge as before by default", async () => {
    const pill = await badge("pill");
    expect(pill.box.paddingHorizontal).toBe(11);
    expect(pill.box.paddingVertical).toBe(3);
    expect(pill.box.borderRadius).toBe(50);
    expect(pill.box.backgroundColor).toBe(theme.colors.errorContainer);
    expect(pill.text.color).toBe(theme.colors.error);
    expect(pill.text.fontWeight).toBe("500");

    const plain = await badge();
    expect(plain.box.paddingHorizontal).toBe(8);
    expect(plain.box.paddingVertical).toBe(4);
    expect(plain.box.borderRadius).toBe(12);
    expect(plain.text.color).toBe(theme.colors.onErrorContainer);
    expect(plain.text.fontWeight).toBe("600");
    expect((await badge("default")).text.color).toBe(
      theme.colors.onErrorContainer,
    );
  });

  it("keeps the colours of a solid badge in a pill", async () => {
    const view = await draw(
      <StatusBadge
        label="Urgente"
        type="error"
        icon={false}
        solid
        look="pill"
      />,
    );
    const text = view.getByText("Urgente", {
      includeHiddenElements: true,
    }) as unknown as Node;
    expect(flat(text).color).toBe(theme.colors.onError);
  });
});
