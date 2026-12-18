// The editor's keyboard shortcuts (spec §14): bound by `LayoutEditor` on the
// web, and listed by `editorShortcutList` for an app's own shortcuts dialog.

import { useEffect, useMemo } from "react";
import { Platform } from "react-native";

import { findNode } from "../core/document";
import { type Arrow, nudge } from "../core/keys";
import { duplicateNode, removeNode } from "../core/operations";
import { ITALIAN_LABELS, type EditorLabels, type EditorWay } from "./labels";
import type { Editor } from "./useEditor";

/** A shortcut as a shortcuts list shows it. */
export interface EditorShortcutInfo {
  /** `event.key`, in lower case for a letter. */
  key: string;
  /** Needs the platform's command key (⌘ on Apple platforms, Ctrl elsewhere). */
  meta?: boolean;
  /** Needs Shift held (true) or not held (false); left out, Shift is not looked at. */
  shift?: boolean;
  /** The key as printed. */
  label: string;
  description: string;
}

export interface EditorShortcut extends EditorShortcutInfo {
  run: () => void;
}

type Action =
  | "remove"
  | "undo"
  | "redo"
  | "duplicate"
  | "deselect"
  | { arrow: Arrow; resize: boolean };

const ARROWS: [Arrow, string, EditorWay][] = [
  ["ArrowLeft", "←", "left"],
  ["ArrowRight", "→", "right"],
  ["ArrowUp", "↑", "up"],
  ["ArrowDown", "↓", "down"],
];

const table = (
  labels: EditorLabels,
): (EditorShortcutInfo & { action: Action })[] => [
  {
    key: "Delete",
    label: "Del",
    description: labels.shortcutDelete,
    action: "remove",
  },
  {
    key: "Backspace",
    label: "⌫",
    description: labels.shortcutBackspace,
    action: "remove",
  },
  {
    key: "z",
    meta: true,
    shift: false,
    label: "Z",
    description: labels.shortcutUndo,
    action: "undo",
  },
  {
    key: "z",
    meta: true,
    shift: true,
    label: "Z",
    description: labels.shortcutRedo,
    action: "redo",
  },
  {
    key: "d",
    meta: true,
    label: "D",
    description: labels.shortcutDuplicate,
    action: "duplicate",
  },
  ...ARROWS.flatMap(([key, label, way]) =>
    [false, true].map((resize) => ({
      key,
      shift: resize,
      label,
      description: resize
        ? labels.shortcutResize(way)
        : labels.shortcutMove(way),
      action: { arrow: key, resize },
    })),
  ),
  {
    key: "Escape",
    label: "Esc",
    description: labels.shortcutDeselect,
    action: "deselect",
  },
];

/** The editor's shortcuts, to list them (an app's shortcuts dialog); `LayoutEditor` binds them itself. */
export const editorShortcutList = (
  labels: EditorLabels = ITALIAN_LABELS,
): EditorShortcutInfo[] =>
  table(labels).map(({ action: _run, ...info }) => info);

const runner = (editor: Editor, action: Action) => {
  const { doc, selected } = editor;
  switch (action) {
    case "remove":
      return () => {
        if (selected) editor.apply(removeNode(doc, selected));
      };
    case "undo":
      return editor.undo;
    case "redo":
      return editor.redo;
    case "duplicate":
      return () => {
        if (!selected) return;
        const copy = duplicateNode(doc, selected);
        editor.apply(copy.doc);
        if (copy.id) editor.select(copy.id);
      };
    case "deselect":
      return () => editor.select(null);
    default: {
      // As its handles: a node as tall as its content, or as the room left,
      // resizes in width only.
      const layout = selected ? findNode(doc, selected)?.layout : undefined;
      const vertical =
        action.arrow === "ArrowUp" || action.arrow === "ArrowDown";
      if (action.resize && vertical && (layout?.auto || layout?.fill)) {
        return () => {};
      }
      // Consecutive steps on one node are one undo step.
      return () =>
        editor.apply(
          nudge(doc, selected, action.arrow, action.resize),
          `nudge:${selected}`,
        );
    }
  }
};

/** The editor's shortcuts, each running on `editor`. */
export const editorShortcuts = (
  editor: Editor,
  labels: EditorLabels,
): EditorShortcut[] =>
  table(labels).map(({ action, ...info }) => ({
    ...info,
    run: runner(editor, action),
  }));

/** The shortcut a key press runs, if any. */
export const matchShortcut = (
  shortcuts: EditorShortcut[],
  event: {
    key: string;
    metaKey: boolean;
    ctrlKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
    /** A focused widget (a tree, a slider) already used the key. */
    defaultPrevented?: boolean;
  },
  typing: boolean,
): EditorShortcut | undefined => {
  // Typing belongs to the field, a modifier combination the editor does not
  // claim to the browser, a key a focused widget already handled to it.
  if (typing || event.altKey || event.defaultPrevented) return undefined;
  const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
  const commandKey = event.metaKey || event.ctrlKey;
  const matches = shortcuts.filter(
    (shortcut) =>
      (shortcut.meta === true) === commandKey &&
      (shortcut.shift === undefined || shortcut.shift === event.shiftKey) &&
      shortcut.key === key,
  );
  // One that names the Shift state wins over one that does not care.
  return matches.find((s) => s.shift !== undefined) ?? matches[0];
};

const isTypingTarget = (target: EventTarget | null): boolean => {
  const element = target as HTMLElement | null;
  const tag = element?.tagName?.toUpperCase();
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    element?.isContentEditable === true
  );
};

/**
 * Binds the shortcuts to the document's key presses while `enabled`. Web only:
 * a phone has no hardware keyboard to bind, and no `document`.
 */
export const useEditorShortcuts = (
  editor: Editor,
  labels: EditorLabels,
  enabled: boolean,
) => {
  const shortcuts = useMemo(
    () => editorShortcuts(editor, labels),
    [editor, labels],
  );
  useEffect(() => {
    if (!enabled || Platform.OS !== "web" || typeof document === "undefined") {
      return;
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const shortcut = matchShortcut(
        shortcuts,
        event,
        isTypingTarget(event.target),
      );
      if (!shortcut) return;
      event.preventDefault();
      shortcut.run();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [enabled, shortcuts]);
};
