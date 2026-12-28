import React, { useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import { render } from "@testing-library/react-native";
import { rgba } from "polished";
import {
  Accordion,
  Breadcrumbs,
  Chip,
  Dialog,
  DevicePreview,
  EmptyState,
  Menu,
  EmailBlockRenderer,
  ThemeProvider,
  useTheme,
  type Theme,
} from "..";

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

const flat = (node: unknown): Record<string, any> =>
  StyleSheet.flatten((node as { props: { style?: unknown } }).props.style) ??
  {};

describe("Dialog fullScreen headerTone and bodyLayout", () => {
  const dialog = (props = {}) =>
    draw(
      <Dialog
        visible
        fullScreen
        title="Template"
        icon="pencil"
        onClose={() => {}}
        {...props}
      >
        <Text>Body</Text>
      </Dialog>,
    );

  it("draws the header as a primary bar, the title in onPrimary and the close control last", async () => {
    const view = await dialog({ headerTone: "primary" });
    const title = view.getByText("Template");
    expect(flat(title).color).toBe(theme.colors.onPrimary);
    let node = title.parent as unknown as { parent?: unknown } | null;
    let found = false;
    while (node && !found) {
      found = flat(node).backgroundColor === theme.colors.primary;
      node = (node as { parent?: unknown }).parent as typeof node;
    }
    expect(found).toBe(true);
    const buttons = view.getAllByRole("button");
    expect(buttons[buttons.length - 1].props.testID).toBe("dialog-close");
  });

  it("leaves the header plain, the close control first, by default", async () => {
    const view = await dialog();
    expect(view.getAllByRole("button")[0].props.testID).toBe("dialog-close");
    expect(flat(view.getByText("Template")).color).not.toBe(
      theme.colors.onPrimary,
    );
  });

  it("fills the room under the header without padding when bodyLayout is fill", async () => {
    const filled = await dialog({ bodyLayout: "fill" });
    const body = filled.getByText("Body").parent as unknown;
    expect(flat(body).flex).toBe(1);
    expect(flat(body).paddingHorizontal).toBeUndefined();
    const scrolled = await dialog();
    expect(
      JSON.stringify(scrolled.toJSON()).includes(
        `"paddingHorizontal":${theme.spacing.l}`,
      ),
    ).toBe(true);
  });
});

describe("DevicePreview size large", () => {
  it("raises a white handset cut by the lower edge, rounded at the top only", async () => {
    const view = await draw(
      <DevicePreview kind="phone" size="large" title="Anteprima" testID="p">
        Testo
      </DevicePreview>,
    );
    const frame = flat(view.getByTestId("p"));
    expect(frame.backgroundColor).toBe(theme.colors.surface);
    expect(frame.borderTopLeftRadius).toBe(73);
    expect(frame.borderBottomLeftRadius).toBeUndefined();
    expect(frame.flex).toBe(1);
  });

  it("rounds a window on every side and names it with its glyph", async () => {
    const view = await draw(
      <DevicePreview
        kind="desktop"
        size="large"
        title="Listino"
        titleIcon="web"
        testID="w"
      >
        <Text>Pagina</Text>
      </DevicePreview>,
    );
    expect(flat(view.getByTestId("w")).borderRadius).toBe(73);
    expect(view.getByText("Listino")).toBeTruthy();
  });

  it("keeps the small handset as it was without size", async () => {
    const view = await draw(
      <DevicePreview kind="phone" title="Anteprima" testID="p">
        Testo
      </DevicePreview>,
    );
    expect(flat(view.getByTestId("p")).borderRadius).toBe(
      theme.shape.extraLarge,
    );
  });
});

describe("EmailBlockRenderer look page", () => {
  const blocks = [
    { type: "title" as const, content: "Listino" },
    { type: "paragraph" as const, content: "Ciao {Cliente.Citta}" },
    [{ type: "button" as const, text: "Scarica" }],
    {
      type: "container" as const,
      title: "Consegne",
      content: "Testo",
      button: "Prenota",
    },
  ];

  it("sets the title at 32, the text at 16 on a 1.7 line, and a variable as a grey pill", async () => {
    const view = await draw(
      <EmailBlockRenderer
        look="page"
        tokens={[{ key: "Cliente.Citta", label: "Città" }]}
        blocks={blocks}
      />,
    );
    expect(flat(view.getByText("Listino")).fontSize).toBe(32);
    const text = view.getByText(/Ciao/);
    expect(flat(text).fontSize).toBe(16);
    expect(flat(text).lineHeight).toBeCloseTo(27.2);
    const chip = view.getByText("Città").parent as unknown;
    expect(flat(chip).backgroundColor).toBe(theme.colors.outlineVariant);
  });

  it("draws a button as a primary pill and a container with no box", async () => {
    const view = await draw(<EmailBlockRenderer look="page" blocks={blocks} />);
    const pill = view.getByText("Scarica").parent as unknown;
    expect(flat(pill).backgroundColor).toBe(theme.colors.primary);
    expect(flat(view.getByText("Consegne")).fontWeight).toBe("500");
    expect(JSON.stringify(view.toJSON())).not.toContain('"borderWidth":1');
  });

  it("draws the compact card preview, with a box round the container, by default", async () => {
    const view = await draw(<EmailBlockRenderer blocks={blocks} />);
    expect(JSON.stringify(view.toJSON())).toContain('"borderWidth":1');
  });
});

describe("Accordion variant plain", () => {
  it("has no panel border or fill, and a row of 12 above and below", async () => {
    const view = await draw(
      <Accordion variant="plain" title="Cliente">
        <Text>Voce</Text>
      </Accordion>,
    );
    const header = view.getByRole("button", { name: "Cliente" });
    expect(flat(header).paddingVertical).toBe(
      theme.spacing.m - theme.spacing.xs,
    );
    expect(flat(header).minHeight).toBe(0);
    const panel = header.parent as unknown;
    expect(flat(panel).borderWidth).toBeUndefined();
    expect(flat(panel).backgroundColor).toBeUndefined();
  });

  it("keeps the bordered panel as the default", async () => {
    const view = await draw(
      <Accordion title="Cliente">
        <Text>Voce</Text>
      </Accordion>,
    );
    const panel = view.getByRole("button", { name: "Cliente" })
      .parent as unknown;
    expect(flat(panel).borderWidth).toBe(1);
  });
});

describe("Breadcrumbs look link", () => {
  const items = [
    { id: "a", label: "Media", icon: "arrow-left" as const, onPress: () => {} },
    { id: "b", label: "Bottiglie" },
  ];

  it("draws the item that opens something in the primary colour, the current one medium", async () => {
    const view = await draw(
      <Breadcrumbs look="link" separatorText="/" items={items} />,
    );
    expect(flat(view.getByText("Media")).color).toBe(theme.colors.primary);
    expect(flat(view.getByText("Bottiglie")).fontWeight).toBe("500");
    expect(
      flat(view.getByText("/", { includeHiddenElements: true }))
        .marginHorizontal,
    ).toBe(10);
  });

  it("keeps the quiet look by default", async () => {
    const view = await draw(<Breadcrumbs separatorText="/" items={items} />);
    expect(flat(view.getByText("Media")).color).toBe(
      theme.colors.onSurfaceVariant,
    );
    expect(flat(view.getByText("Bottiglie")).fontWeight).toBe("600");
  });
});

describe("EmptyState size large", () => {
  it("draws a 90 px icon and the message in bodyLarge, 40 px and bodyMedium otherwise", async () => {
    const large = await draw(
      <EmptyState
        variant="plain"
        size="large"
        title="Scegli"
        icon="hand-pointing-up"
      />,
    );
    expect(flat(large.getByText("Scegli")).fontSize).toBe(
      theme.typography.bodyLarge.fontSize,
    );
    expect(JSON.stringify(large.toJSON())).toContain('"fontSize":90');
    const small = await draw(
      <EmptyState variant="plain" title="Scegli" icon="hand-pointing-up" />,
    );
    expect(flat(small.getByText("Scegli")).fontSize).toBe(
      theme.typography.bodyMedium.fontSize,
    );
    expect(JSON.stringify(small.toJSON())).toContain('"fontSize":40');
  });
});

// The row of a menu item: the first ancestor of its label that carries the row's padding.
const rowOf = (label: unknown) => {
  let node = (label as { parent?: unknown }).parent;
  while (node && flat(node).paddingVertical === undefined)
    node = (node as { parent?: unknown }).parent;
  return node;
};

describe("Menu dense", () => {
  const items = [{ id: "a", label: "Rinomina" }];
  const open = (dense?: boolean) =>
    draw(
      <Menu
        visible
        onClose={() => {}}
        dense={dense}
        items={items}
        anchor={<Text>Anchor</Text>}
      />,
    );

  it("sets the labels in bodyMedium with 8 above and below and 16 at the sides", async () => {
    const view = await open(true);
    const label = view.getByText("Rinomina");
    expect(flat(label).fontSize).toBe(theme.typography.bodyMedium.fontSize);
    const row = rowOf(label);
    expect(flat(row).paddingVertical).toBe(theme.spacing.s);
    expect(flat(row).paddingHorizontal).toBe(theme.spacing.m);
  });

  it("keeps the 16 px labels and 12 px padding by default", async () => {
    const view = await open();
    expect(flat(view.getByText("Rinomina")).fontSize).toBe(
      theme.typography.bodyLarge.fontSize,
    );
    expect(flat(rowOf(view.getByText("Rinomina"))).paddingVertical).toBe(12);
  });
});

describe("Chip outlineOpacity", () => {
  const edge = (view: Awaited<ReturnType<typeof draw>>) => {
    for (let node = view.getByText("Open"); node; node = node.parent!) {
      const value = flat(node).borderColor;
      if (value) return value as string;
    }
  };

  it("draws an outlined chip's line at that opacity", async () => {
    const solid = await draw(
      <Chip label="Open" variant="outlined" color="primary" />,
    );
    const pale = await draw(
      <Chip
        label="Open"
        variant="outlined"
        color="primary"
        outlineOpacity={0.5}
      />,
    );
    expect(edge(solid)).toBe(theme.colors.primary);
    expect(edge(pale)).toBe(rgba(theme.colors.primary, 0.5));
  });
});
