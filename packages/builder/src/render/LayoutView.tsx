// A saved layout drawn in an app (spec §11.1): the same document the canvas
// draws inert, here live. The host resolves what the nodes are bound to, runs
// their actions and finds their library widgets. A node it cannot serve is
// not drawn: on a grid its cells go to the others (a fixed neighbour grows
// into them, what is under an `auto` one rises); in a flow container the rest
// close up. A node that
// throws while it is drawn is not drawn either, and the rest of the page stays.

import React, {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";
import { StyleSheet, View } from "react-native";
import {
  GridLayout,
  Skeleton,
  TabContent,
  Tabs,
  useTheme,
  type GridLayoutItem,
  type Theme,
} from "@its/glowup-ui";

import {
  BuilderHostProvider,
  useBuilderHost,
  type BuilderHost,
} from "../BuilderHost";
import type { ApiReader, ApiState } from "../core/data";
import type {
  GridSettings,
  LayoutDocument,
  LayoutNode,
} from "../core/document";
import { reclaimHidden } from "../core/reclaim";
import { badgeOf } from "../core/values";
import { arrangementOf, innerGridOf } from "../core/layout";
import { entryFor } from "../core/registry";
import { createApiStore, useApiStore, type ApiStore } from "./apiStore";
import { BuilderModeProvider } from "./mode";
import { NodeBoundary } from "./NodeBoundary";
import {
  COMPONENTS,
  drawNode,
  gapStyle,
  gridHolderStyle,
  LibraryRefs,
  noop,
  paddingStyle,
  tallestPanel,
  type Drawn,
} from "./shared";

type Draw = (node: LayoutNode, refs: readonly string[]) => Drawn | null;

type Report = (node: LayoutNode, error: unknown) => void;

interface ViewState {
  draw: Draw;
  grid: GridSettings;
  report: Report;
  api: ApiReader;
  /** The answers so far: a new one draws the grids again. */
  version: number;
}

const ViewContext = createContext<ViewState | null>(null);

/**
 * `drawNode` remembered per node, for as long as the host and the theme stay
 * the same: an unchanged node keeps its props, and so its `onPress`, between
 * renders. A host that has new answers is a new host. A node that throws
 * while it is resolved carries the error, which its boundary meets.
 */
const rememberDraw = (
  host: BuilderHost,
  theme: Theme,
  store: ApiStore,
): Draw => {
  // What a node draws as depends on the library widgets above it (a cycle is
  // cut), and on where the `api` reads it made stand.
  const cache = new WeakMap<
    LayoutNode,
    Map<string, { drawn: Drawn | null; reads: [string, ApiState][] }>
  >();
  return (node, refs) => {
    const key = refs.join("\n");
    let byRefs = cache.get(node);
    if (!byRefs) cache.set(node, (byRefs = new Map()));
    const kept = byRefs.get(key);
    if (kept?.reads.every(([one, state]) => store.state(one) === state)) {
      return kept.drawn;
    }
    const reads: [string, ApiState][] = [];
    const api: ApiReader = (source, params) => {
      const read = store.read(host, source, params);
      reads.push([read.key, read.state]);
      return read.state;
    };
    let drawn: Drawn | null;
    try {
      drawn = drawNode(node, host, theme, "view", refs, api);
    } catch (error) {
      drawn = { node, props: {}, fills: !!node.layout, refs, error };
    }
    byRefs.set(key, { drawn, reads });
    return drawn;
  };
};

/**
 * What the node is drawn as, or `null` when it is not drawn: nothing to draw
 * (`drawNode`), or a container none of whose children is drawn (one with no
 * children at all is drawn: it is an empty box on purpose).
 */
const drawnAs = (
  node: LayoutNode,
  draw: Draw,
  refs: readonly string[],
): Drawn | null => {
  const drawn = draw(node, refs);
  if (!drawn || "error" in drawn) return drawn;
  const { node: shown } = drawn;
  const kind = entryFor(shown.type)?.kind;
  const children =
    kind === "grid" || kind === "flow"
      ? (shown.children ?? [])
      : kind === "tabs"
        ? (shown.tabs ?? []).flatMap((panel) => panel.children)
        : [];
  if (children.length === 0) return drawn;
  return children.some((child) => drawnAs(child, draw, drawn.refs))
    ? drawn
    : null;
};

/** The nodes to draw, each with what it is drawn as; the ones nothing is drawn for are left out. */
const drawable = (nodes: LayoutNode[], draw: Draw, refs: readonly string[]) =>
  nodes.flatMap((node) => {
    const drawn = drawnAs(node, draw, refs);
    return drawn ? [{ node, drawn }] : [];
  });

/** A field held in state: the pair is Glowup's own, so the node works with no code of the app's. */
const Controlled = ({
  Component,
  value,
  onChange,
  initial,
  props,
}: {
  Component: ComponentType<Record<string, unknown>>;
  value: string;
  onChange: string;
  initial: unknown;
  props: Record<string, unknown>;
}) => {
  const [held, setHeld] = useState(initial);
  const own = props[onChange];
  return (
    <Component
      {...props}
      {...{
        [value]: held,
        [onChange]: (next: unknown) => {
          setHeld(next);
          if (typeof own === "function") own(next);
        },
      }}
    />
  );
};

/** One grid of nodes: the page's, a container's, a tab panel's. */
const ViewGrid = ({
  nodes,
  columns,
  rowHeight,
  gap,
  fillHeight,
  fitRows,
  testID,
}: {
  nodes: LayoutNode[];
  columns: number;
  rowHeight: number;
  gap: number;
  fillHeight?: number;
  fitRows?: number;
  testID?: string;
}) => {
  const { draw } = useContext(ViewContext) as ViewState;
  const refs = useContext(LibraryRefs);
  const cells = nodes.filter((node) => node.layout || node.float);
  const shown = drawable(cells, draw, refs);
  const placed = shown.filter(({ node }) => !node.float);
  const floating = shown.filter(({ node }) => node.float);

  // A node not drawn gives its cells back: a fixed one to its neighbours
  // (`reclaimHidden`), an `auto` one by measuring 0 dp, so what is under it
  // rises into its place. A floating one leaves nothing behind.
  const drawnIds = new Set(shown.map(({ node }) => node.id));
  const left = cells.filter(
    (node) => !node.float && node.layout && !drawnIds.has(node.id),
  );
  const items: GridLayoutItem[] = cells.flatMap((node) => {
    if (node.float || !node.layout) return [];
    const drawn = placed.find((one) => one.node.id === node.id)?.drawn;
    const bounded = entryFor((drawn?.node ?? node).type)?.bounded;
    return [{ id: node.id, ...node.layout, ...(bounded ? { bounded } : {}) }];
  });
  const fixedHidden = new Set(
    left.filter((node) => !node.layout!.auto).map((node) => node.id),
  );
  const layout = reclaimHidden(items, fixedHidden);
  const collapsed = left.filter((node) => node.layout!.auto);

  return (
    <GridLayout
      layout={layout}
      floating={floating.map(({ node }) => ({
        id: node.id,
        corner: node.float!.corner,
      }))}
      columns={columns}
      rowHeight={rowHeight}
      gap={gap}
      fillHeight={fillHeight}
      fitRows={fitRows}
      testID={testID}
    >
      {[...placed, ...floating].map(({ node, drawn }) => (
        <ViewNode key={node.id} drawn={drawn} />
      ))}
      {collapsed.map((node) => (
        <View key={node.id} />
      ))}
    </GridLayout>
  );
};

/** A TabbedPanel: the reader picks the panel. */
const ViewTabs = ({
  node,
  trailing,
}: {
  node: LayoutNode;
  trailing?: ReactNode;
}) => {
  const { grid, api } = useContext(ViewContext) as ViewState;
  const host = useBuilderHost();
  const panels = node.tabs ?? [];
  const [picked, setPicked] = useState(0);
  const shown = Math.min(picked, Math.max(0, panels.length - 1));
  const panel = panels[shown];
  return (
    <View style={styles.fill}>
      <Tabs
        tabs={panels.map((tab) => ({
          label: tab.label,
          badge: badgeOf(
            tab.badge,
            host,
            undefined,
            host.resolveApi ? api : undefined,
          ),
        }))}
        activeTab={shown}
        onChange={setPicked}
        trailing={trailing}
      />
      {panel ? (
        <TabContent activeTab={0} style={paddingStyle(node)}>
          <View style={{ minHeight: tallestPanel(node, grid) }}>
            <ViewGrid
              nodes={panel.children}
              {...innerGridOf(grid, node, panel.columns)}
            />
          </View>
        </TabContent>
      ) : null}
    </View>
  );
};

/** What stands for a component while its data is read. */
const Loading = () => <Skeleton width="100%" height={48} />;

const ViewBody = ({ drawn }: { drawn: Drawn }) => {
  const { draw, grid } = useContext(ViewContext) as ViewState;
  const refs = useContext(LibraryRefs);
  // Met inside the node's boundary, which leaves the node out and reports it.
  if ("error" in drawn) throw drawn.error;
  const { node, props, text } = drawn;
  if (drawn.loading) return <Loading />;
  const entry = entryFor(node.type);
  if (entry?.kind === "tabs") {
    return <ViewTabs node={node} trailing={props.trailing as ReactNode} />;
  }

  const Component = entry?.render ?? COMPONENTS[node.type];
  if (!Component) return null;
  const fill = [styles.fill, props.style, paddingStyle(node)];

  if (entry && arrangementOf(node) === "grid") {
    const inner = (
      <ViewGrid nodes={node.children ?? []} {...innerGridOf(grid, node)} />
    );
    return (
      <Component
        {...(entry.form ? { onSubmit: noop } : {})}
        {...props}
        style={fill}
      >
        {entry.kind === "grid" ? (
          inner
        ) : // An empty one draws nothing, as an empty row does.
        (node.children?.length ?? 0) > 0 ? (
          <View style={gridHolderStyle(node)}>{inner}</View>
        ) : null}
      </Component>
    );
  }
  if (entry?.kind === "flow") {
    return (
      <Component {...props} style={[...fill, gapStyle(node)]}>
        {drawable(node.children ?? [], draw, refs).map((child) => (
          <ViewNode key={child.node.id} drawn={child.drawn} />
        ))}
      </Component>
    );
  }
  if (entry?.kind === "text") {
    return <Component {...props}>{text}</Component>;
  }
  const controlled = entry?.controlled;
  if (controlled && !(controlled.value in props)) {
    return (
      <Controlled
        Component={Component}
        value={controlled.value}
        onChange={controlled.onChange}
        initial={controlled.initial}
        props={props}
      />
    );
  }
  return <Component {...props} />;
};

/**
 * A node in its frame. Memoised by what it is drawn as: an untouched one
 * stays put. One that throws draws nothing until what it is drawn as changes.
 */
const ViewNode = React.memo(function ViewNode({ drawn }: { drawn: Drawn }) {
  const { report } = useContext(ViewContext) as ViewState;
  return (
    <View style={drawn.fills && styles.fill}>
      <NodeBoundary
        watch={drawn}
        onError={(error) => report(drawn.node, error)}
      >
        <LibraryRefs.Provider value={drawn.refs}>
          <ViewBody drawn={drawn} />
        </LibraryRefs.Provider>
      </NodeBoundary>
    </View>
  );
});

export interface LayoutViewProps {
  document: LayoutDocument;
  /**
   * Read once per host object: each node's answers are kept for as long as
   * the host and the theme stay the same. Give a new host when the data it
   * answers from changes (`useMemo` over that data), not one on every render.
   */
  host: BuilderHost;
  /**
   * The height, in dp, the page fills: the node marked `fill` takes what is
   * left of it under the rows above. Left out, the height its parent gives.
   */
  fillHeight?: number;
  /** Told of a node that threw while it was drawn (it is left out), for the app's log. */
  onError?: (node: LayoutNode, error: unknown) => void;
  testID?: string;
}

/** A saved layout, live: bindings resolved, actions run, library widgets drawn. */
export const LayoutView = ({
  document,
  host,
  fillHeight,
  onError,
  testID,
}: LayoutViewProps) => {
  const { theme } = useTheme();
  // The latest `onError`, read when a node fails: an inline one keeps the cache.
  const onErrorRef = useRef(onError);
  useLayoutEffect(() => {
    onErrorRef.current = onError;
  });
  const report = useCallback<Report>(
    (node, error) => onErrorRef.current?.(node, error),
    [],
  );
  // The reads live as long as the view does, whatever host it is given.
  const [own] = useState(createApiStore);
  const [store, version] = useApiStore(own);
  const draw = useMemo(
    () => rememberDraw(host, theme, store),
    [host, theme, store],
  );
  const api = useCallback<ApiReader>(
    (source, params) => store.read(host, source, params).state,
    [host, store],
  );
  const view = useMemo(
    () => ({ draw, grid: document.grid, report, api, version }),
    [draw, document.grid, report, api, version],
  );
  const { columns, rowHeight, gap, fitRows, padding = 0 } = document.grid;
  const page = (
    <ViewGrid
      nodes={document.items}
      columns={columns}
      rowHeight={rowHeight}
      gap={gap}
      fillHeight={
        fillHeight === undefined
          ? undefined
          : Math.max(0, fillHeight - 2 * padding)
      }
      fitRows={fitRows}
      testID={testID}
    />
  );
  return (
    <BuilderHostProvider host={host}>
      <BuilderModeProvider value="view">
        <ViewContext.Provider value={view}>
          {padding > 0 ? (
            <View style={[styles.fill, { padding }]}>{page}</View>
          ) : (
            page
          )}
        </ViewContext.Provider>
      </BuilderModeProvider>
    </BuilderHostProvider>
  );
};

const styles = StyleSheet.create({
  fill: { flexGrow: 1 },
});
