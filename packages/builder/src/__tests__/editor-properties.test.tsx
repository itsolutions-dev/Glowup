import React, { useEffect } from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@its/glowup-ui";

import fixture from "./__fixtures__/editor-document.json";
import { checkDocument } from "../core/check";
import {
  findNode,
  type LayoutDocument,
  type LayoutNode,
} from "../core/document";
import "../glowup/manifest";
import { ENGLISH_LABELS, EditorLabelsContext } from "../editor/labels";
import { PropertiesPanel } from "../editor/PropertiesPanel";
import { useEditor, type Editor } from "../editor/useEditor";

let editor: Editor;
const Harness = ({ initial }: { initial: LayoutDocument }) => {
  const current = useEditor(initial);
  useEffect(() => {
    editor = current;
  });
  return (
    <EditorLabelsContext.Provider value={ENGLISH_LABELS}>
      <PropertiesPanel editor={current} />
    </EditorLabelsContext.Provider>
  );
};

const draw = (initial: LayoutDocument = fixture as LayoutDocument) =>
  render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 1280, height: 900 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider>
        <Harness initial={initial} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );

const select = (id: string) => act(async () => editor.select(id));
/** The inspector's tab: Data, Appearance or Actions. */
const show = (tab: string) => fireEvent.press(screen.getByText(tab));
const type = (label: string, text: string) =>
  fireEvent.changeText(screen.getByLabelText(label), text);
/** Typed, then the field left: what commits a position. */
const enter = async (label: string, text: string) => {
  await type(label, text);
  await fireEvent(screen.getByLabelText(label), "blur");
};
const node = (id: string) => findNode(editor.doc, id) as LayoutNode;

/** The switch in the row whose text is `label`. */
type Host = ReturnType<typeof screen.getByText>;
const switchFor = (label: string) => {
  let row: Host | null = screen.getByText(label).parent;
  while (row && within(row).queryAllByRole("switch").length === 0) {
    row = row.parent;
  }
  return within(row as Host).getByRole("switch");
};

const withItems = (...items: LayoutNode[]) => {
  const doc = structuredClone(fixture) as LayoutDocument;
  doc.items.push(...items);
  return doc;
};

describe("the Properties panel", () => {
  it("asks for a selection", async () => {
    await draw();
    expect(screen.getByText("Select a component to edit it.")).toBeTruthy();
  });

  it("edits a text, one undo step per field", async () => {
    await draw();
    await select("n2");
    await type("Text", "H");
    await type("Text", "Ho");
    expect(node("n2").text).toBe("Ho");
    await act(async () => editor.undo());
    expect(node("n2").text).toBe("Hi");
  });

  it("edits a prop with the component page's controls, and stores no default", async () => {
    await draw();
    await select("n6");
    expect(screen.getByText("Button · n6")).toBeTruthy();
    await show("Appearance");
    await fireEvent.press(switchFor("Disabled"));
    expect(node("n6").props.disabled).toBe(true);
    await fireEvent.press(switchFor("Disabled"));
    expect(node("n6").props).not.toHaveProperty("disabled");
    expect(screen.queryByText("Label")).toBeNull();
  });

  it("moves and resizes by numbers, as dragging would", async () => {
    await draw();
    await select("n1");
    await show("Appearance");
    await enter("w", "8");
    expect(node("n1").layout?.w).toBe(8);
    await enter("w", "abc");
    expect(node("n1").layout?.w).toBe(8);
    await enter("x", "-3");
    expect(node("n1").layout?.x).toBe(0);
    await enter("w", "99");
    expect(node("n1").layout?.w).toBe(12);
    await enter("h", "1.5");
    expect(Number.isInteger(node("n1").layout?.h)).toBe(true);
    expect(checkDocument(editor.doc)).toEqual([]);
  });

  it("edits data as JSON, refusing what is not", async () => {
    const options = [{ label: "One", value: "1" }];
    await draw(
      withItems({
        id: "n7",
        type: "Select",
        props: { label: "Choice", options },
        layout: { x: 4, y: 4, w: 4, h: 2 },
      }),
    );
    await select("n7");
    await type("options", "[{");
    expect(screen.getByText("Not valid JSON")).toBeTruthy();
    expect(node("n7").props.options).toEqual(options);
    expect(editor.canUndo).toBe(false);
    await type("options", '"nope"');
    expect(screen.getByText("Expected an array")).toBeTruthy();
    expect(node("n7").props.options).toEqual(options);
    await type("options", '[{"label":"A","value":"a"}]');
    expect(node("n7").props.options).toEqual([{ label: "A", value: "a" }]);
  });

  it("names a field, refusing a taken name", async () => {
    const field = (id: string, label: string, name: string, y: number) => ({
      id,
      type: "Input",
      props: { label },
      layout: { x: 0, y, w: 4, h: 2 },
      field: { name, rules: [], auto: true },
    });
    await draw(
      withItems({
        id: "n7",
        type: "Form",
        props: {},
        layout: { x: 6, y: 4, w: 6, h: 4 },
        columns: 6,
        children: [
          field("n8", "Email", "email", 0),
          field("n9", "Phone", "phone", 2),
        ],
      }),
    );
    await select("n9");
    await type("Field name", "email");
    expect(node("n9").field?.name).toBe("phone");
    expect(screen.getByText("Already used in this form")).toBeTruthy();
    await type("Field name", "mobile");
    expect(node("n9").field?.name).toBe("mobile");
    await fireEvent.press(switchFor("Required"));
    expect(node("n9").field?.rules).toContainEqual({ required: true });
  });

  it("edits tabs, asking before removing one with content", async () => {
    await draw();
    await select("n3");
    await fireEvent.press(screen.getByText("Add tab"));
    expect(node("n3").tabs).toHaveLength(3);
    await type("Tab 3", "C");
    expect(node("n3").tabs?.[2].label).toBe("C");
    await fireEvent.press(screen.getAllByLabelText("Remove tab")[0]);
    expect(screen.getByText("Remove the tab and its content?")).toBeTruthy();
    await fireEvent.press(screen.getByText("Cancel"));
    expect(node("n3").tabs).toHaveLength(3);
    await fireEvent.press(screen.getAllByLabelText("Remove tab")[0]);
    await fireEvent.press(screen.getByText("Remove"));
    expect(node("n3").tabs).toHaveLength(2);
    expect(findNode(editor.doc, "n4")).toBeNull();
    await fireEvent.press(screen.getAllByLabelText("Remove tab")[0]);
    expect(node("n3").tabs).toHaveLength(1);
    expect(
      screen.getByLabelText("Remove tab").props.accessibilityState?.disabled,
    ).toBe(true);
  });

  it("lists what is set in code", async () => {
    await draw();
    await select("n6");
    await show("Actions");
    expect(screen.getByText(/onClick/)).toBeTruthy();
  });
});

describe("the Properties panel, after the review", () => {
  it("commits a typed position when the field is left, as one step", async () => {
    await draw();
    await select("n1");
    await show("Appearance");
    await type("w", "1");
    expect(node("n1").layout?.w).toBe(6);
    await type("w", "10");
    expect(node("n1").layout?.w).toBe(6);
    await fireEvent(screen.getByLabelText("w"), "blur");
    expect(node("n1").layout?.w).toBe(10);
    await act(async () => editor.undo());
    expect(node("n1").layout?.w).toBe(6);
  });

  it("shows a number prop's stored value again after an undo", async () => {
    await draw(
      withItems({
        id: "n7",
        type: "QrCode",
        props: { value: "https://example.com" },
        layout: { x: 4, y: 4, w: 2, h: 3 },
      }),
    );
    await select("n7");
    await show("Appearance");
    await enter("Size (px)", "200");
    expect(node("n7").props.size).toBe(200);
    await act(async () => editor.undo());
    expect(screen.getByLabelText("Size (px)").props.value).toBe("160");
  });

  it("edits a VStack's spacing with Stack's controls, without its direction", async () => {
    await draw();
    await select("n5");
    await show("Appearance");
    expect(screen.getByText("Spacing")).toBeTruthy();
    expect(screen.queryByText("Direction")).toBeNull();
  });

  it("starts a new undo step when the selection changes", async () => {
    await draw();
    await select("n2");
    await type("Text", "A");
    await select("n6");
    await select("n2");
    await type("Text", "AB");
    await act(async () => editor.undo());
    expect(node("n2").text).toBe("A");
  });

  it("refuses list items of another kind", async () => {
    const options = [{ label: "One", value: "1" }];
    await draw(
      withItems({
        id: "n7",
        type: "Select",
        props: { label: "Choice", options },
        layout: { x: 4, y: 4, w: 4, h: 2 },
      }),
    );
    await select("n7");
    await type("options", "[1, 2]");
    expect(screen.getByText("Every item must be an object")).toBeTruthy();
    await type("options", "[null]");
    expect(node("n7").props.options).toEqual(options);
  });
});
