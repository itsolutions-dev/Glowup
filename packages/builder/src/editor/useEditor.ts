// The editor's state: the history of documents, the selected node, and the
// panel shown of each TabbedPanel. Another document with a history of its own
// is another editor: `LayoutEditor` is given a new `key`.

import { useCallback, useMemo, useReducer } from "react";

import { findNode, type LayoutDocument, type NodeId } from "../core/document";
import {
  amend,
  commit,
  createHistory,
  type History,
  redo,
  undo,
} from "../core/history";

export interface Editor {
  doc: LayoutDocument;
  /** Null whenever the selected node is no longer in the document. */
  selected: NodeId | null;
  select(id: NodeId | null): void;
  /** An edit: a new undo step; nothing when `next` is the same document. */
  apply(next: LayoutDocument, key?: string): void;
  /** A document from outside (an import, the app's): one undo step, and no edit. */
  load(next: LayoutDocument): void;
  /**
   * Folds `next` into the present step (a container growing after an edit);
   * a function gets the latest document, so several in one tick compose, and
   * the document the present step's edit was made from: null when the present
   * step is no edit (the document opened or loaded, an undo, a redo).
   */
  amend(next: LayoutDocument | Amendment): void;
  undo(): void;
  redo(): void;
  canUndo: boolean;
  canRedo: boolean;
  /** The panel shown of each TabbedPanel: canvas state, not in the document or history. */
  tabs: Record<NodeId, number>;
  showTab(id: NodeId, tab: number): void;
}

/** What `amend` folds in, from the latest document and the one the present edit was made from. */
export type Amendment = (
  doc: LayoutDocument,
  edited: LayoutDocument | null,
) => LayoutDocument;

interface State {
  history: History;
  /** The document the present step's edit was made from; null when that step is no edit. */
  edited: LayoutDocument | null;
  selected: NodeId | null;
  tabs: Record<NodeId, number>;
}

type Action =
  | { type: "apply"; next: LayoutDocument; key?: string }
  | { type: "load"; next: LayoutDocument }
  | { type: "amend"; next: LayoutDocument | Amendment }
  | { type: "undo" }
  | { type: "redo" }
  | { type: "select"; id: NodeId | null }
  | { type: "tab"; id: NodeId; tab: number };

/** A selection whose node left the document is dropped, not revived by an undo. */
const keep = (
  state: State,
  history: History,
  edited: LayoutDocument | null = state.edited,
): State => {
  const selected =
    state.selected && findNode(history.present, state.selected)
      ? state.selected
      : null;
  // The same state when nothing changed: React then skips the render, and
  // every node's layout event asks to grow (most change nothing).
  return history === state.history && selected === state.selected
    ? state
    : { ...state, history, edited, selected };
};

const reduce = (state: State, action: Action): State => {
  switch (action.type) {
    case "apply": {
      const { history } = state;
      // Typing on in the same field is the same edit, made from the same document.
      const same = action.key !== undefined && action.key === history.lastKey;
      return keep(
        state,
        commit(history, action.next, action.key),
        same ? (state.edited ?? history.present) : history.present,
      );
    }
    case "load":
      return keep(state, commit(state.history, action.next), null);
    case "amend":
      return keep(
        state,
        amend(
          state.history,
          typeof action.next === "function"
            ? action.next(state.history.present, state.edited)
            : action.next,
        ),
      );
    case "undo":
      return keep(state, undo(state.history), null);
    case "redo":
      return keep(state, redo(state.history), null);
    case "select":
      return action.id === state.selected
        ? state
        : {
            ...state,
            selected: action.id,
            // The next edit is a step of its own, even in a field of the same key.
            history: { ...state.history, lastKey: null },
          };
    case "tab":
      return state.tabs[action.id] === action.tab
        ? state
        : { ...state, tabs: { ...state.tabs, [action.id]: action.tab } };
  }
};

export const useEditor = (initial: LayoutDocument): Editor => {
  const [state, dispatch] = useReducer(reduce, initial, (doc): State => ({
    history: createHistory(doc),
    edited: null,
    selected: null,
    tabs: {},
  }));
  const doc = state.history.present;
  const { selected, tabs } = state;

  const select = useCallback(
    (id: NodeId | null) => dispatch({ type: "select", id }),
    [],
  );
  const apply = useCallback(
    (next: LayoutDocument, key?: string) =>
      dispatch({ type: "apply", next, key }),
    [],
  );
  const load = useCallback(
    (next: LayoutDocument) => dispatch({ type: "load", next }),
    [],
  );
  const amendDoc = useCallback(
    (next: LayoutDocument | Amendment) => dispatch({ type: "amend", next }),
    [],
  );
  const undoDoc = useCallback(() => dispatch({ type: "undo" }), []);
  const redoDoc = useCallback(() => dispatch({ type: "redo" }), []);
  const showTab = useCallback(
    (id: NodeId, tab: number) => dispatch({ type: "tab", id, tab }),
    [],
  );

  return useMemo(
    () => ({
      doc,
      selected,
      select,
      apply,
      load,
      amend: amendDoc,
      undo: undoDoc,
      redo: redoDoc,
      canUndo: state.history.past.length > 0,
      canRedo: state.history.future.length > 0,
      tabs,
      showTab,
    }),
    [
      doc,
      selected,
      select,
      apply,
      load,
      amendDoc,
      undoDoc,
      redoDoc,
      state.history,
      tabs,
      showTab,
    ],
  );
};
