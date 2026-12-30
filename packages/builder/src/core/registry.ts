// The components the editor can place (spec §8): what each is (a grid or flow
// container, a text, a leaf, the tabbed panel), what it holds, its starting
// props and size, how a Form binds it (§11.7), and the props the inspector
// edits. The Glowup components register themselves when the package is
// imported (`glowup/manifest.ts`); an app registers its own with
// `registerComponent`.

import type { ComponentType } from "react";
import type { BuilderHost } from "../BuilderHost";
import type { LayoutNode } from "./document";
import type { PropDescriptor } from "./props";

export type NodeKind = "grid" | "flow" | "text" | "leaf" | "tabs";

/** What an entry's own inspector receives, in place of the generic prop list on the Data tab. */
export interface InspectorProps {
  node: LayoutNode;
  /**
   * Merges these props into the node's; a prop set to `undefined` is removed.
   * Changes in a row with the same `key` are one undo step (the keystrokes in
   * one field); without one, each is a step of its own.
   */
  onChange: (props: Record<string, unknown>, key?: string) => void;
}

export interface ManifestEntry {
  type: string;
  kind: NodeKind;
  /** The Form container (§11.7). */
  form?: true;
  /** A container's accepted child types; left out, every palette type. */
  accepts?: string[];
  /**
   * A flow container that a new node makes a grid (its children in cells),
   * as a page header's actions are.
   */
  startsAsGrid?: true;
  /** A new node's `gap` and `padding`, in dp. */
  spacing?: { gap?: number; padding?: number };
  /** The component draws its own padding and takes none. */
  ownPadding?: true;
  /** A flow container spaced by its own `spacing` prop: no second gap control. */
  ownGap?: true;
  /** A flow container's axis. */
  direction?: "column" | "row";
  defaultProps: Record<string, unknown>;
  /** A text component's starting label. */
  defaultText?: string;
  defaultSize: { w: number; h: number };
  minSize: { w: number; h: number };
  /** Outside a Form, the value/change pair the export turns into state. */
  controlled?: { value: string; onChange: string; initial: unknown };
  /**
   * Inside a Form, how FormField connects it. `control`: the component takes
   * `error` as a boolean, so FormField draws the message (a Checkbox).
   */
  field?: {
    valueProp: string;
    trigger: string;
    initial: unknown;
    control?: boolean;
  };
  palette: { group: string; icon: string };
  /** The props the inspector edits. */
  props: PropDescriptor[];
  /** Draws the node; left out, the editor draws the component of the same name. */
  render?: ComponentType<any>;
  /** Replaces the generic prop list in the inspector. */
  inspector?: ComponentType<InspectorProps>;
  /**
   * In a view, whether the node has anything to show given its resolved
   * props: `false` and it is not drawn, and the space it held goes to its
   * neighbours (`reclaimHidden`). Left out, it is always drawn. The canvas
   * draws every node, so it never asks.
   */
  hasContent?: (props: Record<string, unknown>, host: BuilderHost) => boolean;
  /**
   * The node is exactly its rows tall and clipped, and never scrolled by the
   * grid: it is given the height and scrolls on its own (a list, a table).
   */
  bounded?: true;
  /**
   * The component's own loading state: given these props while only the ones
   * named in `while` are still being read. Otherwise a Skeleton stands for it.
   */
  ownLoading?: { while: string[]; props: Record<string, unknown> };
  /** Sample props for the canvas, where the real ones need data. */
  mock?: () => Record<string, unknown>;
  /**
   * Floats over its grid at a corner and has no cell of its own (a FAB, a
   * speed dial): the palette and a drop place it floating, a flow container
   * refuses it, and `checkDocument` holds it to a `float`.
   */
  floating?: true;
  /** The surfaces (`"page"`, `"list"`, `"header"`...) the palette offers it on; left out, all. */
  fits?: string[];
}

/** A Map, so a type read from a file ("constructor", "toString") finds nothing inherited. */
const ENTRIES = new Map<string, ManifestEntry>();

/** Adds a component, or replaces the entry of the same type. */
export const registerComponent = (entry: ManifestEntry): void => {
  ENTRIES.set(entry.type, entry);
};

export const unregisterComponent = (type: string): void => {
  ENTRIES.delete(type);
};

export const entryFor = (type: string): ManifestEntry | undefined =>
  ENTRIES.get(type);

/**
 * The node that stands for a saved widget of the app's library (`props.ref`,
 * drawn through `BuilderHost.resolveLibrary`): placed, moved and resized as one
 * leaf, never offered by the palette, where the app lists its library itself.
 * An app may register its own entry of this type (an inspector of its own).
 */
export const LIBRARY_TYPE = "Library";

registerComponent({
  type: LIBRARY_TYPE,
  kind: "leaf",
  defaultProps: {},
  defaultSize: { w: 6, h: 4 },
  minSize: { w: 1, h: 1 },
  palette: { group: "", icon: "bookmark-outline" },
  props: [],
});

/** Every entry the palette offers on a surface: those that fit it, and those that fit all. */
export const paletteEntries = (fits?: string): ManifestEntry[] =>
  [...ENTRIES.values()].filter(
    (entry) =>
      entry.type !== LIBRARY_TYPE &&
      (!fits || !entry.fits || entry.fits.includes(fits)),
  );

/** A grid, flow or tabs container. */
export const isContainer = (type: string): boolean => {
  const kind = entryFor(type)?.kind;
  return kind === "grid" || kind === "flow" || kind === "tabs";
};

/** Whether `container` takes a child of type `child`. A Form never takes a Form. */
export const acceptsChild = (container: string, child: string): boolean => {
  const entry = entryFor(container);
  const childEntry = entryFor(child);
  if (!entry || !isContainer(container) || !childEntry) return false;
  if (entry.form && childEntry.form) return false;
  return entry.accepts ? entry.accepts.includes(child) : true;
};
