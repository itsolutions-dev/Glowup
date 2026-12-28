import React, { useEffect } from "react";
import { Platform, StyleSheet, Text } from "react-native";
import { act, fireEvent, render } from "@testing-library/react-native";
import {
  Avatar,
  Button,
  Chip,
  ButtonGroup,
  ChipGroup,
  DataGrid,
  EmptyState,
  FAB,
  ListItem,
  NumberField,
  Popover,
  SearchBar,
  Select,
  Slider,
  Stat,
  StatusBadge,
  ThemeProvider,
  useTheme,
  type Theme,
} from "..";

type Node = { props: { style?: unknown }; parent?: Node | null };
type Flat = Record<string, any>;

let theme: Theme;
// Reads the theme the tests compare against, after the render.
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

const flat = (node: Node): Flat =>
  StyleSheet.flatten(node.props.style as never) ?? {};

/** The flattened style of every node of the view that has one. */
const styled = (view: { container: any }): Flat[] =>
  view.container.queryAll((n: Node) => !!n.props.style).map(flat);

/** The first style on the node or above it that sets `key`. */
const upwards = (node: Node, key: string) => {
  for (let n: Node | null | undefined = node; n; n = n.parent) {
    const value = flat(n)[key];
    if (value !== undefined) return value;
  }
  return undefined;
};

describe("Chip", () => {
  it("count is a pill after the label: neutral, primary once selected", async () => {
    const view = await draw(<Chip label="Open" count={3} />);
    expect(upwards(view.getByText("3") as never, "backgroundColor")).toBe(
      theme.colors.surfaceContainerHighest,
    );
    await view.rerender(
      <ThemeProvider>
        <Probe />
        <Chip label="Open" count={3} selected />
      </ThemeProvider>,
    );
    expect(upwards(view.getByText("3") as never, "backgroundColor")).toBe(
      theme.colors.primary,
    );
    // Zero is a count too.
    await view.rerender(
      <ThemeProvider>
        <Probe />
        <Chip label="Open" count={0} />
      </ThemeProvider>,
    );
    expect(view.getByText("0")).toBeTruthy();
  });

  it("dot is a round mark in the role's accent before the label", async () => {
    const view = await draw(<Chip label="Open" dot="success" />);
    const dot = styled(view).find(
      (s) => s.backgroundColor === theme.colors.success && s.width === 8,
    );
    expect(dot).toBeTruthy();
    expect(dot?.borderRadius).toBe(4);
  });

  it("tone tints the chip with the role's container and its on colour", async () => {
    const view = await draw(<Chip label="Open" tone="info" />);
    expect(upwards(view.getByText("Open") as never, "backgroundColor")).toBe(
      theme.colors.infoContainer,
    );
    expect(flat(view.getByText("Open") as never).color).toBe(
      theme.colors.onInfoContainer,
    );
  });

  it("size xs is a 16px label with no icon, check, close or count", async () => {
    const view = await draw(
      <Chip
        label="Open"
        size="xs"
        icon="star"
        count={2}
        selected
        onClose={() => {}}
        onClick={() => {}}
        testID="tag"
      />,
    );
    expect(upwards(view.getByTestId("tag") as never, "height")).toBe(16);
    expect(view.queryByTestId("tag-close")).toBeNull();
    expect(view.queryByText("2")).toBeNull();
    // The label is the only drawn text.
    expect(
      view.getAllByText(/.+/, { includeHiddenElements: true }),
    ).toHaveLength(1);
  });

  it("ChipGroup passes count, dot and tone from its options", async () => {
    const view = await draw(
      <ChipGroup
        value={null}
        onChange={() => {}}
        options={[
          {
            value: "a",
            label: "Aperte",
            count: 7,
            dot: "error",
            tone: "warning",
          },
        ]}
      />,
    );
    expect(view.getByText("7")).toBeTruthy();
    expect(
      styled(view).some((s) => s.backgroundColor === theme.colors.error),
    ).toBe(true);
    expect(upwards(view.getByText("Aperte") as never, "backgroundColor")).toBe(
      theme.colors.warningContainer,
    );
  });
});

describe("StatusBadge", () => {
  it("icon={false} draws the label alone", async () => {
    const withIcon = await draw(<StatusBadge label="Aperta" />);
    const iconless = await draw(<StatusBadge label="Aperta" icon={false} />);
    const count = (v: typeof withIcon) =>
      v.getAllByText(/.+/, { includeHiddenElements: true }).length;
    expect(count(withIcon)).toBe(2);
    expect(count(iconless)).toBe(1);
  });

  it("tabular sets tabular figures on the label", async () => {
    const plain = await draw(<StatusBadge label="12" />);
    expect(
      flat(plain.getByText("12", { includeHiddenElements: true }) as never)
        .fontVariant,
    ).toBeUndefined();
    const tab = await draw(<StatusBadge label="12" tabular />);
    expect(
      flat(tab.getByText("12", { includeHiddenElements: true }) as never)
        .fontVariant,
    ).toEqual(["tabular-nums"]);
  });
});

describe("Avatar", () => {
  it("placeholder is a dashed outline ring with a dash, whatever the name", async () => {
    const view = await draw(<Avatar name="Ada Lovelace" placeholder />);
    expect(view.getByText("–")).toBeTruthy();
    expect(view.queryByText("AL")).toBeNull();
    const ring = styled(view).find((s) => s.borderStyle === "dashed");
    expect(ring?.borderColor).toBe(theme.colors.outline);
    expect(ring?.backgroundColor).toBe("transparent");
  });
});

describe("ListItem", () => {
  const fills = (view: { container: any }) =>
    styled(view).filter(
      (s) => s.backgroundColor === theme.colors.secondaryContainer,
    );

  const outlines = (view: { container: any }) =>
    styled(view).filter((s) => s.borderColor === theme.colors.primary);

  it("selected fills a plain row with the secondary container", async () => {
    const plain = await draw(<ListItem variant="standard" primaryText="Ada" />);
    expect(fills(plain)).toHaveLength(0);
    const picked = await draw(
      <ListItem variant="standard" primaryText="Ada" selected />,
    );
    expect(fills(picked).length).toBeGreaterThan(0);
  });

  it.each(["contained", "outlined", "standard"] as const)(
    "selected tells a %s row from the same row at rest by a primary outline",
    async (variant) => {
      const rest = await draw(<ListItem variant={variant} primaryText="Ada" />);
      expect(outlines(rest)).toHaveLength(0);
      const picked = await draw(
        <ListItem variant={variant} primaryText="Ada" selected />,
      );
      expect(outlines(picked).length).toBeGreaterThan(0);
      // The same border width, so the row does not move.
      const width = (v: typeof rest) =>
        styled(v).find((s) => s.borderWidth !== undefined)?.borderWidth;
      expect(width(picked)).toBe(width(rest));
    },
  );

  it("a row that never says selected announces no selected state", async () => {
    const view = await draw(<ListItem primaryText="Ada" onClick={() => {}} />);
    const state = view.getByRole("button").props.accessibilityState;
    expect(state?.selected).toBeUndefined();
    jest.replaceProperty(Platform, "OS", "web");
    const web = await draw(<ListItem primaryText="Ada" onClick={() => {}} />);
    expect(web.getByRole("button").props["aria-pressed"]).toBeUndefined();
    jest.restoreAllMocks();
  });

  it("trailingWidth right-aligns hoverActions and centres them vertically", async () => {
    const view = await draw(
      <ListItem
        primaryText="Ada"
        trailingWidth={80}
        hoverActions={<Text>Edit</Text>}
      />,
    );
    let slot: Flat | undefined;
    for (let n = view.getByText("Edit") as Node | null; n; n = n.parent ?? null)
      if (flat(n).width === 80) {
        slot = flat(n);
        break;
      }
    expect(slot?.flexDirection).toBe("row");
    expect(slot?.justifyContent).toBe("flex-end");
    expect(slot?.alignItems).toBe("center");
  });

  describe("hoverActions", () => {
    // The popover listens for Escape on the document, which the native test
    // environments do not have.
    const g = globalThis as { document?: unknown };
    const hadDocument = "document" in g;
    // What `:focus-visible` answers for the focused element: a Tab key, or a click.
    let keyboardFocus = true;
    beforeAll(() => {
      if (!hadDocument)
        g.document = {
          addEventListener() {},
          removeEventListener() {},
          activeElement: { matches: () => keyboardFocus },
        };
    });
    afterAll(() => {
      if (!hadDocument) delete g.document;
    });
    afterEach(() => jest.restoreAllMocks());

    const row = (extra?: React.ReactNode) => (
      <ListItem
        testID="row"
        primaryText="Ada"
        hoverActions={
          <>
            <Text>Edit</Text>
            {extra}
          </>
        }
      />
    );
    const shown = (view: { getByText: any }) =>
      upwards(view.getByText("Edit"), "opacity") ?? 1;

    it("show while the pointer is over the row, and keep their place", async () => {
      jest.replaceProperty(Platform, "OS", "web");
      const view = await draw(row());
      expect(shown(view)).toBe(0);
      await fireEvent(view.getByTestId("row"), "pointerEnter");
      expect(shown(view)).toBe(1);
      await fireEvent(view.getByTestId("row"), "pointerLeave");
      expect(shown(view)).toBe(0);
    });

    it("stay while a popover opened from them is open", async () => {
      jest.replaceProperty(Platform, "OS", "web");
      const open = (visible: boolean) =>
        row(
          <Popover
            visible={visible}
            animationType="none"
            onDismiss={() => {}}
            anchor={<Text>Menu</Text>}
          >
            <Text>Item</Text>
          </Popover>,
        );
      const view = await draw(open(true));
      expect(shown(view)).toBe(1);
      await act(async () => {
        await view.rerender(
          <ThemeProvider>
            <Probe />
            {open(false)}
          </ThemeProvider>,
        );
      });
      expect(shown(view)).toBe(0);
    });

    it("stay for keyboard focus in the row, not for a click", async () => {
      if (hadDocument) return;
      jest.replaceProperty(Platform, "OS", "web");
      keyboardFocus = false;
      const clicked = await draw(row());
      await fireEvent(clicked.getByTestId("row"), "focus");
      expect(shown(clicked)).toBe(0);
      keyboardFocus = true;
      const tabbed = await draw(row());
      await fireEvent(tabbed.getByTestId("row"), "focus");
      expect(shown(tabbed)).toBe(1);
    });

    it("are always shown where nothing hovers", async () => {
      jest.replaceProperty(Platform, "OS", "ios");
      const view = await draw(row());
      expect(shown(view)).toBe(1);
    });
  });
});

describe("Stat", () => {
  it("onPress makes the metric one button", async () => {
    const onPress = jest.fn();
    const view = await draw(
      <Stat label="Aperte" value="12" onPress={onPress} />,
    );
    await fireEvent.press(view.getByRole("button"));
    expect(onPress).toHaveBeenCalledTimes(1);
    const readOnly = await draw(<Stat label="Chiuse" value="3" />);
    expect(readOnly.queryByRole("button")).toBeNull();
  });

  it("tone colours the value with the role's accent", async () => {
    const view = await draw(<Stat label="Scadute" value="4" tone="error" />);
    expect(flat(view.getByText("4") as never).color).toBe(theme.colors.error);
  });
});

describe("Button", () => {
  it("dashed is an outlined button with a dashed outline", async () => {
    const view = await draw(<Button variant="dashed">Aggiungi</Button>);
    const style = flat(view.getByRole("button") as never);
    expect(style.borderStyle).toBe("dashed");
    expect(style.borderWidth).toBe(1);
    expect(style.borderColor).toBe(theme.colors.outline);
    expect(style.backgroundColor).toBe("transparent");
    const outlined = await draw(<Button variant="outlined">Aggiungi</Button>);
    expect(
      flat(outlined.getByRole("button") as never).borderStyle,
    ).toBeUndefined();
  });
});

describe("Slider", () => {
  const slider = (props: Partial<React.ComponentProps<typeof Slider>>) => (
    <Slider label="Soglia" value={40} onValueChange={() => {}} {...props} />
  );

  it("color paints the filled track and the thumb in the role", async () => {
    const view = await draw(slider({ color: "success" }));
    expect(
      styled(view).filter((s) => s.backgroundColor === theme.colors.success),
    ).toHaveLength(2);
    const primary = await draw(slider({}));
    expect(
      styled(primary).filter((s) => s.backgroundColor === theme.colors.primary),
    ).toHaveLength(2);
  });

  it("valueLabel always keeps the bubble over the thumb without dragging", async () => {
    expect((await draw(slider({}))).queryByText("40")).toBeNull();
    expect(
      (await draw(slider({ valueLabel: "drag" }))).queryByText("40"),
    ).toBeNull();
    expect(
      (await draw(slider({ valueLabel: "always" }))).getByText("40"),
    ).toBeTruthy();
  });
});

describe("NumberField", () => {
  it("stepper={false} leaves out the buttons and align=right sets the number to the right", async () => {
    const view = await draw(
      <NumberField
        label="Massimo"
        value={200000}
        onChange={jest.fn()}
        stepper={false}
        align="right"
      />,
    );
    expect(view.queryByLabelText("Increment Massimo")).toBeNull();
    expect(view.queryByLabelText("Decrement Massimo")).toBeNull();
    expect(flat(view.getByLabelText("Massimo") as never).textAlign).toBe(
      "right",
    );
  });

  it("align=left sets the number at the start of the field", async () => {
    const view = await draw(
      <NumberField
        label="Importo"
        value={330000}
        onChange={jest.fn()}
        stepper={false}
        align="left"
      />,
    );
    expect(flat(view.getByLabelText("Importo") as never).textAlign).toBe(
      "left",
    );
  });

  it("format writes the value, which stays a number", async () => {
    const onChange = jest.fn();
    const view = await draw(
      <NumberField
        label="Dalle"
        value={8}
        onChange={onChange}
        format={(v) => `${String(v).padStart(2, "0")}:00`}
      />,
    );
    const input = view.getByDisplayValue("08:00");
    // Typing over it starts from the plain number.
    await fireEvent(input, "focus");
    expect(view.getByDisplayValue("8")).toBeTruthy();
    await fireEvent.press(view.getByLabelText("Increment Dalle"));
    expect(onChange).toHaveBeenCalledWith(9);
  });
});

describe("Select", () => {
  it("an option takes a description, a trailing node and a tone", async () => {
    const view = await draw(
      <Select
        defaultOpen
        testID="sel"
        options={[
          {
            label: "Rossa",
            value: "r",
            description: "Urgente",
            trailing: <Text>12</Text>,
            tone: "error",
          },
          { label: "Verde", value: "g" },
        ]}
      />,
    );
    expect(view.getByText("Urgente")).toBeTruthy();
    expect(view.getByText("12")).toBeTruthy();
    expect(upwards(view.getByText("Rossa") as never, "backgroundColor")).toBe(
      theme.colors.errorContainer,
    );
    expect(flat(view.getByText("Rossa") as never).color).toBe(
      theme.colors.onErrorContainer,
    );
    expect(view.queryByText("Verde")).toBeTruthy();
    expect(view.getByTestId("sel-option-g")).toBeTruthy();
  });
});

describe("Stat overline", () => {
  it("draws the label in small letter-spaced capitals", async () => {
    const view = await draw(<Stat label="Valore" value="1" overline />);
    const style = flat(view.getByText("Valore") as never);
    expect(style.textTransform).toBe("uppercase");
    expect(style.fontSize).toBe(theme.typography.labelSmall.fontSize);
    const plain = await draw(<Stat label="Altro" value="1" />);
    expect(
      flat(plain.getByText("Altro") as never).textTransform,
    ).toBeUndefined();
  });
});

describe("FAB tone", () => {
  it("primary fills with the primary colour, the default is the container", async () => {
    const solid = await draw(
      <FAB icon="plus" label="Nuova" tone="primary" onClick={jest.fn()} />,
    );
    expect(flat(solid.getByRole("button") as never).backgroundColor).toBe(
      theme.colors.primary,
    );
    const tonal = await draw(
      <FAB icon="plus" label="Nuova" onClick={jest.fn()} />,
    );
    expect(flat(tonal.getByRole("button") as never).backgroundColor).toBe(
      theme.colors.primaryContainer,
    );
  });
});

describe("Button badgeColor", () => {
  it("paints the count in the role, not the error red", async () => {
    const view = await draw(
      <Button variant="outlined" badge={3} badgeColor="primary">
        Filtri
      </Button>,
    );
    expect(upwards(view.getByText("3") as never, "backgroundColor")).toBe(
      theme.colors.primary,
    );
  });
});

describe("ButtonGroup segmented", () => {
  it("is one outlined track with no gap between its segments", async () => {
    const view = await draw(
      <ButtonGroup
        testID="g"
        type="segmented"
        options={[
          { value: "a", label: "Uno" },
          { value: "b", label: "Due" },
        ]}
        value="a"
        onValueChange={jest.fn()}
      />,
    );
    const track = flat(view.getByTestId("g") as never);
    expect(track.borderWidth).toBe(1);
    expect(track.borderColor).toBe(theme.colors.primary);
    expect(track.gap).toBe(0);
    expect(track.overflow).toBe("hidden");
  });
});

describe("EmptyState plain", () => {
  it("is a bare icon, quiet text and an outlined action", async () => {
    const view = await draw(
      <EmptyState
        title="Nessun risultato"
        action={{ label: "Azzera", onPress: jest.fn() }}
        variant="plain"
      />,
    );
    const title = flat(view.getByText("Nessun risultato") as never);
    expect(title.color).toBe(theme.colors.onSurfaceVariant);
    expect(title.fontSize).toBe(theme.typography.bodyMedium.fontSize);
    expect(flat(view.getByRole("button") as never).borderWidth).toBe(1);
  });
});

describe("SearchBar", () => {
  it("outlined has no tint and dense is a 32 px bar", async () => {
    const view = await draw(
      <SearchBar
        value=""
        onChange={jest.fn()}
        placeholder="Cerca"
        variant="outlined"
        density="dense"
      />,
    );
    const field = view.getByPlaceholderText("Cerca") as never;
    expect(upwards(field, "backgroundColor")).toBe("transparent");
    expect(upwards(field, "height")).toBe(32);
    const filled = await draw(
      <SearchBar value="" onChange={jest.fn()} placeholder="Trova" />,
    );
    expect(
      upwards(filled.getByPlaceholderText("Trova") as never, "height"),
    ).toBe(56);
  });
});

describe("Table plain", () => {
  const columns = [
    { id: "name", label: "Nome", renderCell: (v: string) => <Text>{v}</Text> },
  ];
  it("drops the frame; the grid passes it on", async () => {
    const grid = await draw(
      <DataGrid
        testID="p"
        variant="plain"
        columns={columns}
        data={[{ id: 1, name: "Uno" }]}
        height={200}
      />,
    );
    const frame = flat(grid.getByTestId("p") as never);
    expect(frame.borderWidth).toBe(0);
    expect(frame.borderRadius).toBe(0);
    const framed = await draw(
      <DataGrid
        testID="q"
        columns={columns}
        data={[{ id: 1, name: "Due" }]}
        height={200}
      />,
    );
    expect(flat(framed.getByTestId("q") as never).borderWidth).toBe(1);
  });
});

/** The glyphs of the icon font a view draws, in order. */
const glyphs = (view: { container: any }): string[] =>
  view.container
    .queryAll((n: Node) => flat(n).fontFamily === "material-community")
    .map((n: any) => n.props.children);

describe("Button endIconName", () => {
  it("draws a second icon at the end, the first stays at the start", async () => {
    const [start] = glyphs(
      await draw(<Button iconName="view-column">Pipeline</Button>),
    );
    const [end] = glyphs(
      await draw(<Button endIconName="chevron-down">Pipeline</Button>),
    );
    const both = glyphs(
      await draw(
        <Button iconName="view-column" endIconName="chevron-down">
          Pipeline
        </Button>,
      ),
    );
    expect(start).not.toBe(end);
    expect(both).toEqual([start, end]);
  });
});

describe("NumberField style", () => {
  it("reaches the wrapper, which is 160 wide otherwise", async () => {
    const wide = (view: { container: any }) =>
      view.container.queryAll((n: Node) => flat(n).width === 300).length;
    const styled = await draw(
      <NumberField
        label="Minimo"
        value={1}
        onChange={jest.fn()}
        style={{ width: 300 }}
      />,
    );
    const plain = await draw(
      <NumberField label="Minimo" value={1} onChange={jest.fn()} />,
    );
    expect(wide(styled)).toBeGreaterThan(0);
    expect(wide(plain)).toBe(0);
    expect(
      plain.container.queryAll((n: Node) => flat(n).width === 160).length,
    ).toBeGreaterThan(0);
  });
});

describe("EmptyState plain icon", () => {
  it("draws the icon bare, without the disc of the default", async () => {
    const disc = (view: { container: any }) =>
      view.container.queryAll(
        (n: Node) => flat(n).width === 80 && flat(n).height === 80,
      ).length;
    const filled = await draw(<EmptyState title="Vuoto" />);
    const bare = await draw(<EmptyState title="Vuoto" variant="plain" />);
    expect(disc(filled)).toBeGreaterThan(0);
    expect(disc(bare)).toBe(0);
    expect(glyphs(bare)).toHaveLength(1);
  });
});

describe("Table plain rules", () => {
  it("has no rule between the columns, the default has one", async () => {
    const columns = [
      { id: "a", label: "A", renderCell: (v: string) => <Text>{v}</Text> },
      { id: "b", label: "B", renderCell: (v: string) => <Text>{v}</Text> },
    ];
    const rows = [{ id: 1, a: "x", b: "y" }];
    const rules = (view: { container: any }) =>
      view.container.queryAll(
        (n: Node & { props: { role?: string } }) =>
          (n.props.role === "cell" || n.props.role === "columnheader") &&
          flat(n).borderRightWidth === 1,
      ).length;
    const framed = await draw(
      <DataGrid columns={columns} data={rows} height={200} />,
    );
    const plain = await draw(
      <DataGrid variant="plain" columns={columns} data={rows} height={200} />,
    );
    expect(rules(framed)).toBeGreaterThan(0);
    expect(rules(plain)).toBe(0);
  });
});
