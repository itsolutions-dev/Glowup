import React, { useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import {
  DevicePreview,
  EmailBlockRenderer,
  EmailComposer,
  FlowCanvas,
  MessageView,
  RecipientInput,
  RecurrenceEditor,
  ThemeProvider,
  countCharacters,
  describeRecurrence,
  useTheme,
  type Recurrence,
  type RecurrenceEditorLabels,
  type RecurrenceTranslate,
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

// The wording is the caller's: the library asks for a key and fills the values.
const messages: Record<string, string> = {
  once: "Invio unico.",
  daily: "Invia ogni {interval} giorni{end}.",
  weekly: "Invia ogni {interval} settimane{days}{end}.",
  monthly: "Invia ogni {interval} mesi{end}.",
  onDays: " di {days}",
  untilDate: ", fino al {date}",
  afterCount: ", per {count} invii",
};
const t: RecurrenceTranslate = (key, values = {}) =>
  messages[key].replace(/\{(\w+)\}/g, (_, name) => String(values[name]));

const base: Recurrence = {
  repeats: true,
  frequency: "weekly",
  interval: 2,
  days: [4, 1],
  end: "count",
  endDate: null,
  count: 5,
};

describe("describeRecurrence", () => {
  it("writes the sentence from the caller's wording, in the locale's day names", () => {
    expect(describeRecurrence({ ...base, repeats: false }, t, "it")).toBe(
      "Invio unico.",
    );
    expect(describeRecurrence(base, t, "it")).toBe(
      "Invia ogni 2 settimane di lunedì e giovedì, per 5 invii.",
    );
    // Days only belong to a weekly rule; a date ends it by date.
    expect(
      describeRecurrence(
        {
          ...base,
          frequency: "daily",
          end: "date",
          endDate: new Date(2026, 11, 31),
        },
        t,
        "it",
      ),
    ).toBe("Invia ogni 2 giorni, fino al 31/12/2026.");
  });

  it("still writes the days where the engine has no Intl.ListFormat, separated by commas", () => {
    const original = Object.getOwnPropertyDescriptor(Intl, "ListFormat")!;
    // Hermes may not have it.
    Object.defineProperty(Intl, "ListFormat", {
      ...original,
      value: undefined,
    });
    try {
      expect(describeRecurrence(base, t, "it")).toBe(
        "Invia ogni 2 settimane di lunedì, giovedì, per 5 invii.",
      );
    } finally {
      Object.defineProperty(Intl, "ListFormat", original);
    }
  });
});

describe("countCharacters", () => {
  it("leaves the variables out, whatever their length", () => {
    expect(countCharacters("Gentile {Cliente.Referente}, grazie")).toBe(
      "Gentile , grazie".length,
    );
    expect(countCharacters("{A.B}{C.D}")).toBe(0);
    expect(countCharacters("no variables { here }")).toBe(21);
  });
});

describe("RecurrenceEditor", () => {
  const labels: RecurrenceEditorLabels = {
    repeat: "Ripetizione",
    once: "Non si ripete",
    recurring: "Si ripete",
    frequency: "Frequenza",
    daily: "Giornaliera",
    weekly: "Settimanale",
    monthly: "Mensile",
    every: "Ogni",
    days: "Giorni",
    end: "Fine",
    endOnDate: "Alla data",
    endAfterCount: "Dopo",
    endDate: "Data fine",
    count: "Invii",
  };

  it("shows its fields only while it repeats, takes weekdays only when weekly, and writes the sentence", async () => {
    const onChange = jest.fn();
    const once = await draw(
      <RecurrenceEditor
        testID="re"
        value={{ ...base, repeats: false }}
        onChange={onChange}
        labels={labels}
        t={t}
        locale="it"
      />,
    );
    expect(once.queryByText("Frequenza")).toBeNull();
    expect(once.getByText("Invio unico.")).toBeTruthy();
    await fireEvent.press(once.getByText("Si ripete"));
    expect(onChange).toHaveBeenLastCalledWith({ ...base, repeats: true });

    const daily = await draw(
      <RecurrenceEditor
        testID="rd"
        value={{ ...base, frequency: "daily", days: [] }}
        onChange={onChange}
        labels={labels}
        locale="it"
      />,
    );
    expect(daily.getByText("Frequenza")).toBeTruthy();
    onChange.mockClear();
    await fireEvent.press(daily.getByTestId("rd-days-2"));
    expect(onChange).not.toHaveBeenCalled();

    const weekly = await draw(
      <RecurrenceEditor
        testID="rw"
        value={{ ...base, days: [] }}
        onChange={onChange}
        labels={labels}
        locale="it"
      />,
    );
    await fireEvent.press(weekly.getByTestId("rw-days-2"));
    expect(onChange).toHaveBeenLastCalledWith({ ...base, days: [2] });
  });

  it("leaves the end date or count field out with endField false, keeping the end choice", async () => {
    const field = async (endField?: boolean) => {
      const view = await draw(
        <RecurrenceEditor
          value={base}
          onChange={() => {}}
          labels={labels}
          locale="it"
          endField={endField}
        />,
      );
      return view;
    };
    const full = await field();
    expect(full.getByText("Invii")).toBeTruthy();
    const bare = await field(false);
    expect(bare.queryByText("Invii")).toBeNull();
    expect(bare.getByText("Dopo")).toBeTruthy();
  });
});

describe("RecipientInput", () => {
  it("makes a chip of each address a separator or Enter ends, once each, and Backspace takes the last out", async () => {
    const onChange = jest.fn();
    const field = await draw(
      <RecipientInput
        testID="to"
        label="A"
        value={["a@x.it"]}
        onChange={onChange}
      />,
    );
    const input = field.getByTestId("to-to-input");

    await fireEvent.changeText(input, "b@x.it, a@x.it; c@x.it,");
    expect(onChange).toHaveBeenLastCalledWith(["a@x.it", "b@x.it", "c@x.it"]);

    await fireEvent.changeText(input, "not-an-address");
    await fireEvent(input, "submitEditing");
    expect(onChange).toHaveBeenLastCalledWith(["a@x.it", "not-an-address"]);

    await fireEvent(input, "keyPress", { nativeEvent: { key: "Backspace" } });
    expect(onChange).toHaveBeenLastCalledWith([]);
  });
});

describe("MessageView", () => {
  it("reads a message: sender, subject, paragraphs, attachments, and the replies as a thread", async () => {
    const view = await draw(
      <MessageView
        from="Giulia Bertani"
        address="g@x.it"
        when="oggi 10:14"
        subject="Richiesta preventivo"
        body={["Buongiorno,", "ci serve un preventivo."]}
        attachments={[{ name: "capitolato.pdf", size: "2,4 MB" }]}
        replies={[{ who: "Chiara Fanti", when: "09:41", body: "Va bene." }]}
        banner={<Text>Collegato a un lead</Text>}
      >
        <Text>Composer</Text>
      </MessageView>,
    );
    expect(view.getByText("Giulia Bertani · g@x.it")).toBeTruthy();
    expect(view.getByText("Buongiorno,")).toBeTruthy();
    expect(view.getByText("ci serve un preventivo.")).toBeTruthy();
    expect(view.getByText("capitolato.pdf · 2,4 MB")).toBeTruthy();
    expect(view.getByText("Chiara Fanti")).toBeTruthy();
    expect(view.getByText("Va bene.")).toBeTruthy();
    expect(view.getByText("Collegato a un lead")).toBeTruthy();
    expect(view.getByText("Composer")).toBeTruthy();
  });
});

describe("EmailComposer", () => {
  it("owns no state: every part reports its change, and the attach and footer are the app's", async () => {
    const on = {
      to: jest.fn(),
      subject: jest.fn(),
      body: jest.fn(),
      attach: jest.fn(),
    };
    const composer = await draw(
      <EmailComposer
        testID="mail"
        to={[]}
        onToChange={on.to}
        subject=""
        onSubjectChange={on.subject}
        templates={[{ value: "t1", label: "Benvenuto" }]}
        onTemplateChange={jest.fn()}
        onAttach={on.attach}
        signature="firma: Chiara Fanti"
        body=""
        onBodyChange={on.body}
        labels={{
          to: "A",
          subject: "Ogg.",
          template: "Modello",
          attach: "Allega",
          body: "Scrivi",
        }}
        footer={<Text>Invia</Text>}
      />,
    );
    await fireEvent.changeText(
      composer.getByTestId("mail-to-to-input"),
      "a@x.it,",
    );
    expect(on.to).toHaveBeenLastCalledWith(["a@x.it"]);
    await fireEvent.changeText(composer.getByTestId("mail-subject"), "Ciao");
    expect(on.subject).toHaveBeenLastCalledWith("Ciao");
    await fireEvent.changeText(
      composer.getByPlaceholderText("Scrivi"),
      "Testo",
    );
    expect(on.body).toHaveBeenLastCalledWith("Testo");
    await fireEvent.press(composer.getByTestId("mail-attach"));
    expect(on.attach).toHaveBeenCalledTimes(1);
    expect(composer.getByText("firma: Chiara Fanti")).toBeTruthy();
    expect(composer.getByText("Invia")).toBeTruthy();
  });
});

describe("DevicePreview", () => {
  it("puts a phone's text in a bubble under its heading, and a window's page under its title bar", async () => {
    const phone = await draw(
      <DevicePreview kind="phone" title="Anteprima" testID="p">
        Ciao Mario
      </DevicePreview>,
    );
    expect(phone.getByText("Anteprima")).toBeTruthy();
    expect(phone.getByText("Ciao Mario")).toBeTruthy();
    expect(phone.getByTestId("p-bubble")).toBeTruthy();

    const window = await draw(
      <DevicePreview kind="desktop" title="Listino 2027" testID="w">
        <Text>Pagina</Text>
      </DevicePreview>,
    );
    expect(window.getByText("Listino 2027")).toBeTruthy();
    expect(window.getByText("Pagina")).toBeTruthy();
    expect(window.queryByTestId("w-bubble")).toBeNull();
  });
});

describe("EmailBlockRenderer", () => {
  it("draws a variable in a paragraph as a pill with its label, a placeholder for a picture, and an array as a row", async () => {
    const view = await draw(
      <EmailBlockRenderer
        tokens={[{ key: "Cliente.Referente", label: "Referente" }]}
        blocks={[
          { type: "img", alt: "Intestazione" },
          { type: "title", content: "Listino 2027" },
          {
            type: "paragraph",
            content: "Gentile {Cliente.Referente}, vedi {Altro.Campo}.",
          },
          [
            { type: "button", text: "Scarica" },
            { type: "button", text: "Preventivo" },
          ],
        ]}
      />,
    );
    expect(view.getByText("Intestazione")).toBeTruthy();
    expect(view.getByText("Listino 2027")).toBeTruthy();
    expect(view.getByText("Referente")).toBeTruthy();
    expect(view.getByText("Altro.Campo")).toBeTruthy();
    expect(view.getByText("Scarica")).toBeTruthy();
    expect(view.getByText("Preventivo")).toBeTruthy();
    expect(view.queryByText(/\{Cliente/)).toBeNull();
  });
});

describe("FlowCanvas", () => {
  const nodes = [
    { id: "a" },
    { id: "b" },
    { id: "c", terminal: true },
    { id: "d", invalid: true },
  ];
  const edges = [
    { from: "a", to: "b" },
    { from: "b", to: "c", label: "si" },
    { from: "b", to: "d", label: "no" },
  ];

  it("draws a trunk with a plus between steps, a fork with its labels, no-exit only under a step that is not an exit, and the chosen and invalid cards", async () => {
    const onInsert = jest.fn();
    const onSelect = jest.fn();
    const canvas = await draw(
      <FlowCanvas
        testID="f"
        nodes={nodes}
        edges={edges}
        selected="b"
        renderNode={(node, { selected }) => (
          <Text>{`${node.id}${selected ? " scelto" : ""}`}</Text>
        )}
        onInsert={onInsert}
        onSelect={onSelect}
        insertLabel="Inserisci"
        endLabel="nessuna uscita"
      />,
    );
    expect(canvas.getByText("si")).toBeTruthy();
    expect(canvas.getByText("no")).toBeTruthy();
    expect(canvas.getByText("b scelto")).toBeTruthy();
    expect(canvas.getByText("a")).toBeTruthy();

    // «No exit» marks the branch that stops on d, not the one that stops on the exit c.
    expect(canvas.getByTestId("f-end-d")).toBeTruthy();
    expect(canvas.queryByTestId("f-end-c")).toBeNull();

    // The invalid card has the error border; the chosen one the primary.
    const border = (id: string) =>
      StyleSheet.flatten(canvas.getByTestId(`f-node-${id}`).props.style)
        .borderColor;
    expect(border("d")).toBe(theme.colors.error);
    expect(border("b")).toBe(theme.colors.primary);

    await fireEvent.press(canvas.getByTestId("f-insert-a-b"));
    expect(onInsert).toHaveBeenLastCalledWith({ from: "a", to: "b" });
    await fireEvent.press(canvas.getByTestId("f-insert-d-end"));
    expect(onInsert).toHaveBeenLastCalledWith({ from: "d", to: null });
    await fireEvent.press(canvas.getByTestId("f-node-c"));
    expect(onSelect).toHaveBeenLastCalledWith("c");
  });
});
