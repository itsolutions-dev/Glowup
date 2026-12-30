// What the live view and the canvas's render tree draw alike: the component a
// node stands for, the props it is given, and the saved widget a Library node
// stands for.

import { createContext, type ComponentType } from "react";
import * as GlowupUI from "@its/glowup-ui";
import type { Theme } from "@its/glowup-ui";

import type { BuilderHost } from "../BuilderHost";
import type { ApiReader } from "../core/data";
import { gridLayoutHeight } from "@its/glowup-ui";
import type { GridSettings, LayoutNode } from "../core/document";
import { innerGridOf } from "../core/layout";
import { entryFor, type ManifestEntry } from "../core/registry";
import { resolveProps } from "../core/values";
import type { BuilderMode } from "./mode";

/** Glowup's components by name; a null prototype, so "constructor" finds nothing. */
export const COMPONENTS: Record<
  string,
  ComponentType<Record<string, unknown>> | undefined
> = Object.assign(Object.create(null), GlowupUI);

export const noop = () => {};

/** A node ready to draw: what it is, the props and text it is given. */
export interface Drawn {
  /** The node drawn: the saved widget, for a Library node. */
  node: LayoutNode;
  props: Record<string, unknown>;
  text?: string;
  /** The node sits in cells of its grid: it fills them. */
  fills: boolean;
  /** An `api` read it needs is still coming: a Skeleton stands for it. */
  loading?: true;
  /** The library refs being drawn above its children: a ref in here is a cycle. */
  refs: readonly string[];
  /** What resolving it threw: drawing it throws it again, inside the node's boundary. */
  error?: unknown;
}

/** The library refs being drawn above the node at hand; `drawNode` refuses one that is already in it. */
export const LibraryRefs = createContext<readonly string[]>([]);

/** A library widget's content: nothing when the host has none, or when it is a Library node itself. */
const libraryContent = (
  node: LayoutNode,
  host: BuilderHost,
): LayoutNode | null => {
  const ref = node.props?.ref;
  if (typeof ref !== "string" && typeof ref !== "number") return null;
  try {
    const content = host.resolveLibrary?.(ref) ?? null;
    return content && content.type !== "Library" ? content : null;
  } catch {
    return null;
  }
};

/** Whether every data prop of the entry is missing from the props the node has. */
const lacksData = (entry: ManifestEntry, props: Record<string, unknown>) =>
  entry.props.every((one) => one.group !== "data" || !(one.name in props));

/**
 * The node with its marked values resolved and its starting props, or `null`
 * when nothing is to be drawn: in a `"view"`, a node the host hides, a Library
 * node with no widget, a type nothing draws, a component whose `hasContent`
 * says it has nothing to show. On the canvas (`"edit"`) every
 * node is drawn, a Library node with no widget as itself (the canvas holds its
 * place), and a component with a `mock` and no data draws that sample.
 */
export const drawNode = (
  node: LayoutNode,
  host: BuilderHost,
  theme: Theme,
  mode: BuilderMode,
  refs: readonly string[] = [],
  api?: ApiReader,
): Drawn | null => {
  const reader = host.resolveApi ? api : undefined;
  const own = resolveProps(node, host, theme, reader);
  if (mode === "view" && own.hidden) return null;
  const fills = !!node.layout;

  let shown = node;
  let resolved = own;
  let within = refs;
  if (node.type === "Library") {
    // A widget that holds itself, however deep, is drawn once.
    const ref = String(node.props?.ref);
    const content = refs.includes(ref) ? null : libraryContent(node, host);
    if (content) {
      shown = content;
      resolved = resolveProps(content, host, theme, reader);
      if (mode === "view" && resolved.hidden) return null;
      within = [...refs, ref];
    } else {
      return mode === "view" ? null : { node, props: {}, fills, refs };
    }
  }

  const entry = entryFor(shown.type);
  if (
    mode === "view" &&
    entry?.kind !== "tabs" &&
    !(entry?.render ?? COMPONENTS[shown.type])
  ) {
    return null;
  }

  // A container is drawn as it is while its own values come.
  const waiting =
    entry?.kind === "grid" || entry?.kind === "flow" || entry?.kind === "tabs"
      ? undefined
      : resolved.loading;
  const ownLoading =
    waiting &&
    entry?.ownLoading &&
    waiting.every((name) => entry.ownLoading!.while.includes(name))
      ? entry.ownLoading.props
      : undefined;
  const loading = !!waiting && !ownLoading;

  const controlled = entry?.controlled;
  const base: Record<string, unknown> = {
    // On the canvas a controlled pair is held at its starting value; a live
    // view keeps its own state (`LayoutView`).
    ...(mode === "edit" && controlled
      ? { [controlled.value]: controlled.initial, [controlled.onChange]: noop }
      : {}),
    // What a Form's FormField hands a required field, so the export matches.
    ...(shown.field?.rules?.some((rule) => rule?.required)
      ? { required: true }
      : {}),
    ...(mode === "edit" &&
    entry?.mock &&
    !resolved.loading &&
    lacksData(entry, resolved.props)
      ? entry.mock()
      : {}),
    ...resolved.props,
    ...ownLoading,
  };
  // In a view, a component with nothing to show is not drawn.
  if (
    mode === "view" &&
    !resolved.loading &&
    entry?.hasContent &&
    !entry.hasContent(base, host)
  ) {
    return null;
  }
  return {
    node: shown,
    props: base,
    ...(resolved.text === undefined ? {} : { text: resolved.text }),
    fills,
    refs: within,
    ...(loading ? { loading } : {}),
  };
};

/** A node's `padding` as a style, over whatever its component or props pad with. */
export const paddingStyle = (node: LayoutNode) =>
  node.padding === undefined
    ? undefined
    : {
        padding: node.padding,
        paddingTop: node.padding,
        paddingBottom: node.padding,
        paddingLeft: node.padding,
        paddingRight: node.padding,
      };

/** The style of a flow container's children's `gap`, when the node sets one. */
export const gapStyle = (node: LayoutNode) =>
  node.gap === undefined ? undefined : { gap: node.gap };

/**
 * What holds the grid of a flow container arranged on one: it takes the room
 * the component leaves, since a grid's cells have no width of their own. In a
 * row it keeps a least width, or a header's title would take it all.
 */
export const gridHolderStyle = (node: LayoutNode) => ({
  flexGrow: 1,
  alignSelf: "stretch" as const,
  ...(entryFor(node.type)?.direction === "row" ? { minWidth: 240 } : {}),
});

/** As tall as the tallest panel: switching tabs never moves the page (§11.5). */
export const tallestPanel = (node: LayoutNode, page: GridSettings): number => {
  const grid = innerGridOf(page, node);
  return Math.max(
    0,
    ...(node.tabs ?? []).map((panel) =>
      gridLayoutHeight(
        panel.children.flatMap((child) =>
          child.layout ? [{ id: child.id, ...child.layout }] : [],
        ),
        grid.rowHeight,
        grid.gap,
      ),
    ),
  );
};
