import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { fireEvent, render, screen } from "@testing-library/react-native";
import {
  ContactMethod,
  Input,
  StatusBadge,
  Tabs,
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
      {ui}
    </ThemeProvider>,
  );

const flat = (node: unknown): Record<string, any> =>
  StyleSheet.flatten((node as Node).props.style as never) ?? {};

describe("StatusBadge note", () => {
  it("draws the note after the label in the regular weight, and reads both as one", async () => {
    await draw(
      <StatusBadge
        type="error"
        solid
        capitalize={false}
        label="Scaduto € 10.920"
        note="da 27 giorni"
      />,
    );
    const badge = screen.getByLabelText("Scaduto € 10.920 da 27 giorni");
    expect(badge).toBeTruthy();
    const note = screen.getByText("da 27 giorni", {
      includeHiddenElements: true,
    });
    const label = screen.getByText("Scaduto € 10.920", {
      includeHiddenElements: true,
    });
    // The label keeps its weight, the note is the quieter of the two: lighter and smaller.
    expect(flat(label).fontWeight).toBe("600");
    expect(flat(note).fontWeight).toBe("400");
    expect(flat(note).opacity).toBeLessThan(1);
    expect(flat(note).fontSize).toBe(theme.typography.labelSmall.fontSize);
    // Same colour as the label: the pill's own `on` role.
    expect(flat(note).color).toBe(flat(label).color);
  });

  it("is the label alone without a note", async () => {
    await draw(<StatusBadge label="Pagata" />);
    expect(screen.getByLabelText("Pagata")).toBeTruthy();
    expect(
      screen.queryByText("da 27 giorni", { includeHiddenElements: true }),
    ).toBeNull();
  });
});

describe("ContactMethod", () => {
  it("draws the value in use and presses its control to change it", async () => {
    const onChange = jest.fn();
    await draw(
      <ContactMethod
        icon="at"
        value="e.bergonzi@cantinereggiane.it"
        fallback="Non disponibile"
        changeLabel="Cambia indirizzo"
        onChange={onChange}
      />,
    );
    expect(screen.getByText("e.bergonzi@cantinereggiane.it")).toBeTruthy();
    expect(screen.queryByText("Non disponibile")).toBeNull();
    fireEvent.press(screen.getByLabelText("Cambia indirizzo"));
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("shows the fallback muted when there is no value, and keeps the control", async () => {
    await draw(
      <ContactMethod
        icon="at"
        value=""
        fallback="Non disponibile"
        changeLabel="Cambia indirizzo"
        onChange={() => undefined}
      />,
    );
    const fallback = screen.getByText("Non disponibile");
    expect(flat(fallback).color).toBe(theme.colors.outlineVariant);
    expect(screen.getByLabelText("Cambia indirizzo")).toBeTruthy();
  });

  it("has no control without onChange, and the control takes no height of its own", async () => {
    const view = await draw(
      <ContactMethod
        icon="phone"
        value="+39 0522 41 09 63"
        fallback="Non disponibile"
      />,
    );
    expect(screen.queryByRole("button")).toBeNull();
    expect(view.toJSON()).toBeTruthy();

    await draw(
      <ContactMethod
        icon="phone"
        value="+39 0522 41 09 63"
        fallback="Non disponibile"
        changeLabel="Cambia numero"
        onChange={() => undefined}
      />,
    );
    // Taller than the line, pulled in by a negative margin so a stack of lines stays compact.
    const control = screen.getByLabelText("Cambia numero");
    expect(flat(control).marginVertical).toBeLessThan(0);
  });
});

describe("Tabs labelStyle", () => {
  const tabs = [
    { key: "a", label: "Opportunità", badge: 4 },
    { key: "b", label: "Vendite", badge: 16 },
  ];

  it("sets the size of every label and the weight of the active one only", async () => {
    await draw(
      <Tabs
        tabs={tabs}
        activeKey="a"
        onChange={() => undefined}
        labelStyle={{ fontSize: 18, fontWeight: "400" }}
        activeLabelStyle={{ fontWeight: "700" }}
      />,
    );
    const active = flat(screen.getByText("Opportunità"));
    const other = flat(screen.getByText("Vendite"));
    expect(active.fontSize).toBe(18);
    expect(other.fontSize).toBe(18);
    expect(active.fontWeight).toBe("700");
    expect(other.fontWeight).toBe("400");
    // The colour stays the tab's: the role of the bar on the active one, the muted text on the rest.
    expect(active.color).toBe(theme.colors.primary);
    expect(other.color).toBe(theme.colors.onSurfaceVariant);
  });

  it("keeps the size's own type without them", async () => {
    await draw(<Tabs tabs={tabs} activeKey="a" onChange={() => undefined} />);
    expect(flat(screen.getByText("Vendite")).fontSize).toBe(
      theme.typography.labelLarge.fontSize,
    );
  });
});

describe("Input locked", () => {
  it("is a dashed, quiet, read only field whose text is not dimmed", async () => {
    const view = await draw(
      <Input
        label="Creato da"
        value="Davide Neri"
        onChange={() => {}}
        locked
      />,
    );
    const field = screen.getByLabelText("Creato da");
    expect(field.props.readOnly).toBe(true);
    expect(flat(field).color).toBe(theme.colors.onSurfaceVariant);
    const boxes = JSON.stringify(view.toJSON());
    expect(boxes).toContain('"borderStyle":"dashed"');
    expect(boxes).toContain(theme.colors.surfaceContainerLow);
    // Not the disabled look.
    expect(boxes).not.toContain('"opacity":0.38');
  });

  it("is an ordinary field without it", async () => {
    const view = await draw(
      <Input label="Creato da" value="Davide Neri" onChange={() => {}} />,
    );
    expect(screen.getByLabelText("Creato da").props.readOnly).toBeFalsy();
    expect(JSON.stringify(view.toJSON())).not.toContain(
      '"borderStyle":"dashed"',
    );
  });
});
