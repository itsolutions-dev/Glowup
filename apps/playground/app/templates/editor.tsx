import React, { useEffect, useState } from "react";
import { Button, IconButton, ToggleButtonGroup } from "@its/glowup-ui";
import {
  ENGLISH_LABELS,
  LayoutEditor as Editor,
  editorShortcutList,
  emptyHost,
  setName,
  type LayoutDocument,
} from "@its/glowup-builder";

import { ExportPanel } from "../../editor/canvas/ExportPanel";
import { LayoutsDialog } from "../../editor/canvas/LayoutsDialog";
import { useAutosave, useLibrary } from "../../editor/canvas/useLibrary";
import { removeLayout } from "../../editor/library";
import { STARTERS } from "../../editor/starters";
import { editorArrangement, useLayout } from "../../site/breakpoints";
import { PageHead } from "../../site/Page";
import { usePageShortcuts, useSiteDialogOpen } from "../../site/pageShortcuts";
import type { Shortcut } from "../../site/useKeyboardShortcuts";
import {
  STAGE_WIDTHS,
  STAGE_WIDTH_OPTIONS,
  type StageWidth,
} from "../../site/stage";
import { useHydrated } from "../../site/useHydrated";

const DETAIL = STARTERS[0].doc;
const NO_SHORTCUTS: Shortcut[] = [];
// Listed in the site's shortcuts dialog under "This page" (§14); the editor
// binds them itself.
const EDITOR_SHORTCUTS: Shortcut[] = editorShortcutList(ENGLISH_LABELS).map(
  (shortcut) => ({ ...shortcut, run: () => {}, listOnly: true }),
);

const Page = ({ lib }: { lib: ReturnType<typeof useLibrary> }) => {
  const { library } = lib;
  // The open layout, or on a first visit "Pagina di dettaglio" (§12).
  const [doc, setDoc] = useState(
    () => library.layouts.find((l) => l.id === library.open)?.doc ?? DETAIL,
  );
  // Another layout opened is another editor, with a history of its own.
  const [generation, setGeneration] = useState(0);
  useEffect(() => {
    if (!library.open) lib.add(doc);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useAutosave(doc, lib);
  // None while a dialog is open over the canvas, where a key must not edit
  // what is behind.
  const [choosing, setChoosing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const modal = choosing || exporting;
  const siteDialogOpen = useSiteDialogOpen();
  usePageShortcuts(modal ? NO_SHORTCUTS : EDITOR_SHORTCUTS);
  const [device, setDevice] = useState<StageWidth>("full");
  // On a phone the canvas is the phone: no width to choose (§17).
  const compact = editorArrangement(useLayout().width) === "compact";

  // Before another layout comes in, the open one is saved now: its pending
  // autosave is cleared with it.
  const leave = () => {
    if (library.open) lib.save(library.open, doc);
  };
  const show = (next: LayoutDocument) => {
    setDoc(next);
    setGeneration((n) => n + 1);
    setChoosing(false);
  };
  return (
    <>
      <Editor
        key={generation}
        document={doc}
        onChange={setDoc}
        host={emptyHost}
        labels={ENGLISH_LABELS}
        phonePreview={device === "phone"}
        canvasWidth={STAGE_WIDTHS[device]}
        keyboardShortcuts={!modal && !siteDialogOpen}
        toolbarStart={
          <IconButton
            icon="folder-outline"
            accessibilityLabel="Layouts"
            onClick={() => setChoosing(true)}
          />
        }
        toolbarEnd={
          <>
            {/* The component pages' stage widths: the page as a phone, a
                tablet, the whole canvas. */}
            {compact ? null : (
              <ToggleButtonGroup
                accessibilityLabel="Canvas width"
                value={device}
                onValueChange={(value) => setDevice(value as StageWidth)}
                options={[...STAGE_WIDTH_OPTIONS]}
              />
            )}
            <Button
              variant="tonal"
              iconName="export-variant"
              onClick={() => setExporting(true)}
            >
              Export
            </Button>
          </>
        }
      />
      <LayoutsDialog
        visible={choosing}
        onClose={() => setChoosing(false)}
        library={library}
        onOpen={(id) => {
          leave();
          lib.open(id);
          const layout = library.layouts.find((l) => l.id === id);
          if (layout) show(layout.doc);
        }}
        onNew={(next) => {
          leave();
          lib.add(next);
          show(next);
        }}
        onRename={(id, name) =>
          // The open layout is renamed in the editor: the autosave keeps it.
          id === library.open
            ? setDoc(setName(doc, name))
            : lib.rename(id, name)
        }
        onDelete={(id) => {
          lib.remove(id);
          if (id !== library.open) return;
          // The most recent left opens, or "Pagina di dettaglio" when none is.
          const next = removeLayout(library, id);
          const layout = next.layouts.find((l) => l.id === next.open);
          if (layout) {
            show(layout.doc);
          } else {
            lib.add(DETAIL);
            show(DETAIL);
          }
        }}
      />
      <ExportPanel
        doc={doc}
        onImport={setDoc}
        device={device}
        visible={exporting}
        onClose={() => setExporting(false)}
      />
    </>
  );
};

/** The saved layouts first (§14): the editor starts on the open one. */
const Loaded = () => {
  const lib = useLibrary();
  return lib.ready ? <Page lib={lib} /> : null;
};

/**
 * The layout editor (spec §1): a canvas of library components to place, move
 * and resize on a grid. It renders after hydration only: its document comes
 * from the reader's session, which the prerendered HTML cannot know (§14).
 */
export default function LayoutEditor() {
  const hydrated = useHydrated();
  return (
    <>
      <PageHead
        title="Layout editor"
        description="Compose a screen from Glowup components on a grid: drag them from the palette, move them, pull the handles to resize, nest components in the ones that hold others."
      />
      {hydrated ? <Loaded /> : null}
    </>
  );
}
