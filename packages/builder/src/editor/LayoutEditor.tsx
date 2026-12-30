// The layout editor (spec §2, §13, §17): the palette and the layers, the
// canvas and the properties of a document, with undo and the keyboard, laid
// out for the window — three columns from 1400 dp, side sheets from 600, a
// phone's arrangement below. The app keeps the document (`document`,
// `onChange`), gives the host that resolves its data and actions, and puts
// its own buttons at the toolbar's ends (save, history, exit).

import React, {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { StyleSheet, View } from "react-native";
import {
  Banner,
  BottomSheet,
  useBreakpoint,
  useTheme,
  type Theme,
} from "@its/glowup-ui";

import { BuilderHostProvider, type BuilderHost } from "../BuilderHost";
import { ApiStoreContext, createApiStore } from "../render/apiStore";
import type { LayoutDocument, LayoutNode } from "../core/document";
import { Canvas, type PageSize } from "./Canvas";
import type { SelectionAction } from "./EditLayer";
import { EditorLabelsContext, mergeLabels, type EditorLabels } from "./labels";
import type { PaletteGroup } from "./Palette";
import { PropertiesPanel } from "./PropertiesPanel";
import { Sheet } from "./Sheet";
import { useEditorShortcuts } from "./shortcuts";
import { SidePanel } from "./SidePanel";
import { Toolbar, type Arrangement } from "./Toolbar";
import { useEditor, type Editor } from "./useEditor";

/** A phone's width, in dp: the canvas's in a phone preview and on a phone. */
const PHONE_WIDTH = 360;

/** Three columns need a 720 dp canvas beside the panels (280 + 320) and an app's rail. */
// A page area that would not fit beside the panels (600 dp with the canvas's
// padding, 648) has them open over the canvas instead, so it is seen whole.
const arrangementFor = (width: number, page = 0): Arrangement =>
  width >= 1400 && width >= page + 648
    ? "columns"
    : width >= 600
      ? "sheets"
      : "compact";

export interface LayoutEditorProps {
  /**
   * The layout edited. A document the editor did not report (an import, a
   * rename made outside) is taken in as one undo step; a new `key` on the
   * editor starts another layout with a history of its own.
   */
  document: LayoutDocument;
  /**
   * Each change of the document: an edit (with a container grown to hold what
   * it put there), an undo, a redo. Opening or drawing a document never is one.
   */
  onChange: (doc: LayoutDocument) => void;
  /** Resolves the canvas's bindings and library widgets, and draws their fields in the inspector. */
  host: BuilderHost;
  /** The surface edited (`"list"`, `"detail"`, …): the palette offers the components that fit it. */
  fits?: string;
  /** The app's own palette groups, before the components: its library of widgets. */
  extraPalette?: PaletteGroup[];
  /** The app's actions on the selected node, on the canvas and in the properties' header. */
  selectionActions?: (node: LayoutNode) => SelectionAction[];
  /** The app's buttons at the toolbar's start, before the layout's name. */
  toolbarStart?: ReactNode;
  /** The app's buttons at the toolbar's end, after undo and redo. */
  toolbarEnd?: ReactNode;
  /** The page at a phone's width, stacked as a phone draws it: nodes are selected, not moved. */
  phonePreview?: boolean;
  /** A device's width in dp, to preview the page at; left out, the whole canvas. */
  canvasWidth?: number;
  /**
   * The size of the area the app draws the document in, in dp (the height is
   * what it passes `LayoutView` as `fillHeight`): the canvas's page is that
   * wide and tall, so rows and fills come out as the view's. Left out, as tall
   * as the canvas.
   */
  pageSize?: PageSize;
  /**
   * Binds the editor's keys on the web (Delete, Ctrl+Z, arrows…; the list is
   * `editorShortcutList`). False while a dialog of the app covers the editor.
   * Defaults to true.
   */
  keyboardShortcuts?: boolean;
  /**
   * Any of the editor's words, over the Italian ones (`ENGLISH_LABELS` for
   * English); `components`, `props`, `options` and `groups` are added to, not
   * replaced. Pass a constant, or a memoised object.
   */
  labels?: Partial<EditorLabels>;
}

/**
 * Keeps the app's document and the editor's in step: each change of the
 * editor's is reported once, and a document the editor did not report is
 * taken in as one undo step. The editor's own document echoed back is no
 * step, and the document a taken-in one replaces is never reported.
 */
const useDocumentSync = (
  editor: Editor,
  document: LayoutDocument,
  onChange: (doc: LayoutDocument) => void,
) => {
  // The last document the two agreed on.
  const known = useRef(document);
  // The latest of what changes every render (an inline onChange): the
  // effects read them without running again for them.
  const report = useRef(onChange);
  const current = useRef(editor.doc);
  // The editor's document a taken-in one replaced, until the editor shows it.
  const replaced = useRef<LayoutDocument | null>(null);
  const { load, doc } = editor;
  useLayoutEffect(() => {
    report.current = onChange;
    current.current = doc;
  });
  useEffect(() => {
    if (document === known.current) return;
    known.current = document;
    if (document === current.current) return;
    replaced.current = current.current;
    load(document);
  }, [document, load]);
  useEffect(() => {
    const stale = doc === replaced.current;
    replaced.current = null;
    if (stale || doc === known.current) return;
    known.current = doc;
    report.current(doc);
  }, [doc]);
};

export const LayoutEditor = ({
  document,
  onChange,
  host,
  fits,
  extraPalette,
  selectionActions,
  toolbarStart,
  toolbarEnd,
  phonePreview = false,
  canvasWidth,
  pageSize,
  keyboardShortcuts = true,
  labels: given,
}: LayoutEditorProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const labels = useMemo(() => mergeLabels(given), [given]);
  const editor = useEditor(document);
  // One store for the canvas and what is dragged over it.
  const [reads] = useState(createApiStore);
  useDocumentSync(editor, document, onChange);
  useEditorShortcuts(editor, labels, keyboardShortcuts);

  // §17: three columns, side sheets, or the phone's arrangement, whose canvas
  // is the phone whatever the app asked for.
  const arrangement = arrangementFor(useBreakpoint().width, pageSize?.width);
  const stacked = phonePreview || arrangement === "compact";
  const [panel, setPanel] = useState<"add" | "properties" | null>(null);
  const togglePanel = (next: "add" | "properties") =>
    setPanel((open) => (open === next ? null : next));
  const [dragging, setDragging] = useState(false);
  const side = (
    <SidePanel
      editor={editor}
      canDrag={!stacked}
      fits={fits}
      extraPalette={extraPalette}
    />
  );
  const properties = (
    <PropertiesPanel editor={editor} selectionActions={selectionActions} />
  );

  return (
    <BuilderHostProvider host={host}>
      <ApiStoreContext.Provider value={reads}>
        <EditorLabelsContext.Provider value={labels}>
          <View style={styles.screen}>
            <Toolbar
              editor={editor}
              arrangement={arrangement}
              panel={panel}
              onPanel={togglePanel}
              start={toolbarStart}
              end={toolbarEnd}
            />
            {arrangement === "compact" ? (
              <Banner
                visible
                icon="phone-rotate-landscape"
                message={labels.turnSideways}
              />
            ) : null}
            {/* Three columns (§13): Add | Layers, the canvas, Properties; below
              1400 dp the two panels open over the canvas, one at a time. */}
            <View style={styles.columns}>
              <View style={styles.canvas}>
                <Canvas
                  editor={editor}
                  width={stacked ? PHONE_WIDTH : canvasWidth}
                  stacked={stacked}
                  pageSize={pageSize}
                  selectionActions={selectionActions}
                  left={
                    arrangement === "columns" ? (
                      side
                    ) : arrangement === "sheets" ? (
                      <Sheet
                        side="left"
                        open={panel === "add"}
                        hidden={dragging}
                      >
                        {side}
                      </Sheet>
                    ) : null
                  }
                  onDragStart={() => setDragging(true)}
                  onDragFinish={() => {
                    // A drag out of the Add sheet has used it: it closes.
                    setDragging(false);
                    setPanel((open) => (open === "add" ? null : open));
                  }}
                />
              </View>
              {arrangement === "columns" ? (
                properties
              ) : arrangement === "sheets" ? (
                <Sheet
                  side="right"
                  open={panel === "properties"}
                  hidden={false}
                >
                  {properties}
                </Sheet>
              ) : null}
            </View>
            {arrangement === "compact" ? (
              <>
                <BottomSheet
                  visible={panel === "add"}
                  onClose={() => setPanel(null)}
                  title={labels.add}
                >
                  {side}
                </BottomSheet>
                <BottomSheet
                  visible={panel === "properties"}
                  onClose={() => setPanel(null)}
                  title={labels.properties}
                >
                  {properties}
                </BottomSheet>
              </>
            ) : null}
          </View>
        </EditorLabelsContext.Provider>
      </ApiStoreContext.Provider>
    </BuilderHostProvider>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    screen: { flex: 1, backgroundColor: theme.colors.surface },
    columns: { flex: 1, flexDirection: "row" },
    canvas: { flex: 1 },
  });
