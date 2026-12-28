import React, { useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import {
  Banner,
  Chip,
  DataGrid,
  Dialog,
  EmailComposer,
  MessageView,
  PortalHost,
  RadioButton,
  RecordCompare,
  ThemeProvider,
  useTheme,
  type Theme,
} from "..";

type Node = { props: { style?: unknown } };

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
      <PortalHost>{ui}</PortalHost>
    </ThemeProvider>,
  );

const flat = (node: unknown): Record<string, any> =>
  StyleSheet.flatten((node as Node).props.style as never) ?? {};

/** Every style of a rendered tree, as flat objects. */
const styles = (root: { toJSON: () => unknown }): Record<string, any>[] => {
  const found: Record<string, any>[] = [];
  const walk = (node: any) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(walk);
    if (node.props?.style) {
      found.push(StyleSheet.flatten(node.props.style as never) ?? {});
    }
    (node.children ?? []).forEach(walk);
  };
  walk(root.toJSON());
  return found;
};

describe("DataGrid listFooter", () => {
  const columns = [{ id: "name", label: "Name" }];
  const data = [{ id: 1, name: "Cantine Reggiane" }];

  it("draws its node after the rows, inside the list", async () => {
    await draw(
      <DataGrid
        columns={columns}
        data={data}
        height={300}
        listFooter={<Text>1 of 1,284 loaded</Text>}
      />,
    );
    expect(screen.getByText("Cantine Reggiane")).toBeTruthy();
    expect(screen.getByText("1 of 1,284 loaded")).toBeTruthy();
  });

  it("draws nothing after the rows without it", async () => {
    await draw(<DataGrid columns={columns} data={data} height={300} />);
    expect(screen.queryByText("1 of 1,284 loaded")).toBeNull();
  });
});

describe("RecordCompare banded look", () => {
  const a = { name: "Cantine Reggiane", city: "Reggio", mail: "" };
  const b = { name: "Cantine Reggiane", city: "Parma", mail: "info@x.it" };
  const fields = [
    { key: "name", label: "Name" },
    { key: "city", label: "City" },
    { key: "mail", label: "Mail" },
  ];
  const compare = (look?: "banded") => (
    <RecordCompare
      testID="c"
      a={a}
      b={b}
      fields={fields}
      side={() => "a"}
      onPick={() => undefined}
      showIdentical={false}
      emptyLabel="empty"
      look={look}
      columns={{ label: 170, picker: 92, gap: 14, inset: 20 }}
    />
  );

  it("tints the line, outlines the kept value heavily and strikes the other through", async () => {
    await draw(compare("banded"));
    const row = flat(screen.getByTestId("c-row-city"));
    expect(row.backgroundColor).toBe(theme.colors.surfaceContainerHighest);
    expect(row.borderBottomWidth).toBe(2);
    const kept = flat(screen.getByTestId("c-city-a"));
    expect(kept.borderWidth).toBe(2);
    expect(kept.borderColor).toBe(theme.colors.primary);
    expect(kept.backgroundColor).toBe(theme.colors.surface);
    const dropped = flat(screen.getByTestId("c-city-b"));
    expect(dropped.borderColor).toBe("transparent");
    expect(flat(screen.getByText("Parma")).textDecorationLine).toBe(
      "line-through",
    );
    expect(flat(screen.getByText("Reggio")).textDecorationLine).toBeUndefined();
  });

  it("keeps the outlined look and strikes nothing through by default", async () => {
    await draw(
      <RecordCompare
        testID="c"
        a={a}
        b={b}
        fields={fields}
        side={() => "a"}
        onPick={() => undefined}
        showIdentical={false}
        emptyLabel="empty"
      />,
    );
    expect(
      flat(screen.getByTestId("c-row-city")).backgroundColor,
    ).toBeUndefined();
    expect(flat(screen.getByTestId("c-city-a")).backgroundColor).toBe(
      theme.colors.primaryContainer,
    );
    expect(flat(screen.getByText("Parma")).textDecorationLine).toBeUndefined();
  });

  it("sets the line's columns from `columns`", async () => {
    const tree = await draw(compare("banded"));
    const widths = styles(tree).map((style) => style.width);
    expect(widths).toContain(170);
    expect(widths).toContain(92);
    const row = flat(screen.getByTestId("c-row-city"));
    expect(row.gap).toBe(14);
    expect(row.paddingHorizontal).toBe(20);
  });
});

describe("Banner title and band", () => {
  it("draws the title over the message, and nothing without one", async () => {
    await draw(
      <Banner
        visible
        type="warning"
        title="Unknown sender"
        message="No match"
      />,
    );
    expect(screen.getByText("Unknown sender")).toBeTruthy();
    expect(screen.getByText("No match")).toBeTruthy();
  });

  it("is a band across the pane: no corners, no line under it, the action at the top of the row", async () => {
    const band = await draw(
      <Banner
        visible
        layout="band"
        type="success"
        title="Linked"
        message="Recorded"
        actions={[{ label: "See", onPress: () => undefined }]}
      />,
    );
    const plain = await draw(
      <Banner visible type="success" message="Recorded" />,
    );
    const container = (tree: { toJSON: () => unknown }) =>
      styles(tree).find((style) => style.width === "100%") ?? {};
    expect(container(band).borderRadius).toBeUndefined();
    expect(container(band).borderBottomWidth).toBeUndefined();
    expect(container(plain).borderBottomWidth).toBe(1);
    const rows = styles(band).filter((style) => style.flexDirection === "row");
    expect(rows[0].alignItems).toBe("flex-start");
    expect(band.getByText("See")).toBeTruthy();
  });
});

describe("Banner toneOpacity", () => {
  it("draws the tint paler, and the same colour without it", async () => {
    const container = (tree: { toJSON: () => unknown }) =>
      styles(tree).find((style) => style.width === "100%") ?? {};
    const full = await draw(<Banner visible type="warning" message="Look" />);
    const pale = await draw(
      <Banner visible type="warning" toneOpacity={0.18} message="Look" />,
    );
    expect(container(full).backgroundColor).toBe(theme.colors.warningContainer);
    const colour = String(container(pale).backgroundColor);
    expect(colour).toMatch(/^rgba\(/);
    expect(colour.endsWith(",0.18)")).toBe(true);
    expect(flat(pale.getByText("Look")).color).toBe(
      theme.colors.onWarningContainer,
    );
  });
});

describe("Chip countTone", () => {
  it("draws the pill as a role's container with its on text", async () => {
    await draw(<Chip label="To link" count={12} countTone="warning" />);
    expect(flat(screen.getByText("12")).color).toBe(
      theme.colors.onWarningContainer,
    );
    const pill = styles({
      toJSON: () => screen.toJSON(),
    }).find((style) => style.backgroundColor === theme.colors.warningContainer);
    expect(pill).toBeTruthy();
  });

  it("draws a veil of the chip's own text colour for inverse, which a solid chip keeps visible", async () => {
    const tree = await draw(
      <Chip
        label="To link"
        count={12}
        color="primary"
        selected
        showCheck={false}
        countTone="inverse"
      />,
    );
    expect(flat(screen.getByText("12")).color).toBe(theme.colors.onPrimary);
    const fills = styles(tree).map((style) => style.backgroundColor);
    // Not the selected pill's own primary, which would vanish on a primary chip.
    expect(fills.filter((fill) => fill === theme.colors.primary)).toHaveLength(
      1,
    );
  });

  it("keeps the neutral pill without it", async () => {
    await draw(<Chip label="All" count={3} />);
    expect(flat(screen.getByText("3")).color).toBe(
      theme.colors.onSurfaceVariant,
    );
  });
});

describe("MessageView avatarName and mutedLast", () => {
  it("takes the avatar's initials from avatarName", async () => {
    await draw(
      <MessageView
        from="Simei — Segreteria"
        avatarName="Simei Segreteria"
        address="a@b.it"
        when="today"
        subject="Badge"
        body="Text"
      />,
    );
    expect(screen.getByText("SS")).toBeTruthy();
  });

  it("mutes the last paragraph only when asked to", async () => {
    await draw(
      <MessageView
        from="Giulia Bertani"
        when="today"
        subject="Quote"
        body={["Hello", "Regards"]}
        mutedLast
      />,
    );
    expect(flat(screen.getByText("Regards")).color).toBe(
      theme.colors.onSurfaceVariant,
    );
    expect(flat(screen.getByText("Hello")).color).toBe(theme.colors.onSurface);
  });
});

describe("EmailComposer readOnly", () => {
  const labels = {
    to: "To",
    subject: "Subj.",
    template: "Template",
    attach: "Attach",
    body: "Write the reply",
  };
  const templates = [
    { value: "none", label: "No template" },
    { value: "ack", label: "Taken in charge" },
  ];

  it("shows the address and subject as text, with no field to type in", async () => {
    await draw(
      <EmailComposer
        readOnly
        to={["acquisti@terredicorreggio.it"]}
        subject="Re: Quote"
        templates={templates}
        template={null}
        onTemplateChange={() => undefined}
        onAttach={() => undefined}
        signature="signed Chiara Fanti"
        body=""
        labels={labels}
      />,
    );
    expect(screen.getByText("acquisti@terredicorreggio.it")).toBeTruthy();
    expect(screen.getByText("Re: Quote")).toBeTruthy();
    expect(screen.getByText("Write the reply")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("draws the body as text, and the template as a pill whose menu ticks the first entry until one is chosen", async () => {
    const onTemplate = jest.fn();
    await draw(
      <EmailComposer
        readOnly
        testID="m"
        to={["a@b.it"]}
        subject="Re: x"
        templates={templates}
        template={null}
        onTemplateChange={onTemplate}
        onAttach={() => undefined}
        signature="signed"
        body="Good morning"
        labels={labels}
      />,
    );
    expect(screen.getByText("Good morning")).toBeTruthy();
    expect(screen.queryByText("Write the reply")).toBeNull();
    await fireEvent.press(screen.getByTestId("m-template"));
    const none = screen.getByLabelText("No template");
    expect(none.props.accessibilityState?.selected).toBe(true);
    await fireEvent.press(screen.getByText("Taken in charge"));
    expect(onTemplate).toHaveBeenCalledWith("ack");
  });
});

describe("Dialog headerActionsAlign", () => {
  const dialog = (align?: "start") => (
    <Dialog
      visible
      compactHeader
      title="Possible duplicate"
      headerActions={<Text testID="accessory">92%</Text>}
      headerActionsAlign={align}
      onClose={() => undefined}
    >
      <Text>Body</Text>
    </Dialog>
  );

  it("puts the actions after the title block, centred on it, with the title no longer taking the row", async () => {
    await draw(dialog("start"));
    const accessory = screen.getByTestId("accessory");
    const slot = flat(accessory.parent);
    expect(slot.alignSelf).toBe("center");
    // The title block gives up the free width, which a spacer takes before the close icon.
    const row = accessory.parent!.parent!.children as any[];
    const widths = row.map((child) => flat(child as any));
    expect(widths[0].flexGrow).toBe(0);
    expect(widths[2].flex).toBe(1);
  });

  it("keeps them at the far end, before the close icon, by default", async () => {
    await draw(dialog());
    const accessory = screen.getByTestId("accessory");
    expect(flat(accessory.parent).alignSelf).toBeUndefined();
    const row = accessory.parent!.parent!.children as any[];
    expect(flat(row[0] as any).flex).toBe(1);
  });
});

describe("RadioButton dense", () => {
  it("drops the padding around the radio, and the banded compare uses it", async () => {
    await draw(<RadioButton selected onPress={() => undefined} />);
    expect(flat(screen.getByRole("radio")).paddingVertical).toBe(8);
    await draw(<RadioButton dense selected onPress={() => undefined} />);
    expect(flat(screen.getByRole("radio")).paddingVertical).toBe(0);
    await draw(
      <RecordCompare
        a={{ city: "Reggio" }}
        b={{ city: "Parma" }}
        fields={[{ key: "city", label: "City" }]}
        side={() => "a"}
        onPick={() => undefined}
        showIdentical={false}
        emptyLabel="empty"
        look="banded"
      />,
    );
    for (const radio of screen.getAllByRole("radio"))
      expect(flat(radio).paddingVertical).toBe(0);
  });
});
