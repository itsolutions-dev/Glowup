// The canvas's render tree (spec §11.1): the document drawn with the real
// library components on GridLayouts, inert. It also measures what the edit
// layer cannot compute: where a container's inner grid sits inside it, where a
// flow child sits inside its container, and how tall each node's content is.

import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
  type RefObject,
} from "react";
import { StyleSheet, View, type LayoutChangeEvent } from "react-native";
import {
  GridLayout,
  Skeleton,
  TabContent,
  Tabs,
  Typography,
  useTheme,
  type Theme,
} from "@its/glowup-ui";

import { useBuilderHost } from "../BuilderHost";
import { shownTab } from "../core/canvasMath";
import { badgeOf } from "../core/values";
import { arrangementOf, innerGridOf } from "../core/layout";
import type {
  GridSettings,
  LayoutDocument,
  LayoutNode,
  NodeId,
} from "../core/document";
import type { ApiReader } from "../core/data";
import { ApiStoreContext, useApiStore } from "./apiStore";
import { entryFor } from "../core/registry";
import { BuilderModeProvider } from "./mode";
import { NodeBoundary } from "./NodeBoundary";
import { createRects, RectsProvider, useRects, type Rect } from "./rects";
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

const NO_TABS: Record<NodeId, number> = {};

/** What an empty container and a Library node with no widget say on the canvas. */
export interface RenderTreePlaceholders {
  empty: string;
  library: string;
  /** What each component is called, by its type, on the one that stands for a broken node. */
  names?: Readonly<Record<string, string>>;
}

const PLACEHOLDERS: RenderTreePlaceholders = {
  empty: "Drop components here",
  library: "Library widget",
};

/** A node's content measured `height` dp tall, as drawn from the object `node`. */
type ContentHeight = (id: NodeId, height: number, node: LayoutNode) => void;

interface Tree {
  grid: GridSettings;
  dimmed: NodeId | null;
  tabs: Record<NodeId, number>;
  /** A phone's arrangement: grids stack, and every node is measured where it lands. */
  stacked: boolean;
  placeholders: RenderTreePlaceholders;
  onContentHeight?: ContentHeight;
  onAutoHeight?: (id: NodeId, height: number) => void;
  onFloatSize?: (id: NodeId, width: number, height: number) => void;
}

const TreeContext = createContext<Tree | null>(null);
/**
 * Inside a library widget's content: nothing is measured there. The edit layer
 * knows the Library node as one box, keyed on its own id, and the content's
 * ids are the widget's, which may be the page's too.
 */
const InLibrary = createContext(false);
/** The frame of the node whose body is being drawn: what offsets are measured against. */
const ParentFrame = createContext<RefObject<View | null> | null>(null);

/** The reads the canvas asks for, as the view asks for them. */
const useApiReader = (): [ApiReader | undefined, number] => {
  const host = useBuilderHost();
  const [store, version] = useApiStore();
  const api = useMemo<ApiReader | undefined>(
    () =>
      host.resolveApi
        ? (source, params) => store.read(host, source, params).state
        : undefined,
    [host, store],
  );
  return [api, version];
};

/** Where `view` sits inside `frame`, both measured in the window. */
const offsetIn = (
  view: View | null,
  frame: View | null | undefined,
  done: (rect: Rect) => void,
) => {
  if (!view || !frame) return;
  frame.measureInWindow((fx, fy) =>
    view.measureInWindow((x, y, width, height) =>
      done({ x: x - fx, y: y - fy, width, height }),
    ),
  );
};

const Placeholder = ({ label }: { label?: string }) => {
  const { theme } = useTheme();
  const tree = useContext(TreeContext);
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return (
    <View style={styles.placeholder}>
      <Typography variant="bodySmall" color="onSurfaceVariant">
        {label ?? tree?.placeholders.empty ?? PLACEHOLDERS.empty}
      </Typography>
    </View>
  );
};

/** One grid of placed nodes: the page's, a container's, a tab panel's. */
const Grid = ({
  nodes,
  columns,
  rowHeight,
  gap,
  fillHeight,
  fitRows,
}: {
  nodes: LayoutNode[];
  columns: number;
  rowHeight: number;
  gap: number;
  fillHeight?: number;
  fitRows?: number;
}) => {
  const tree = useContext(TreeContext) as Tree;
  // A floating node sits over the grid, in no cells of its own.
  const placed = nodes.filter((node) => node.layout && !node.float);
  const floating = nodes.filter((node) => node.float);
  return (
    <GridLayout
      layout={placed.map((node) => ({
        id: node.id,
        ...node.layout!,
        ...(entryFor(node.type)?.bounded ? { bounded: true } : {}),
      }))}
      floating={floating.map((node) => ({
        id: node.id,
        corner: node.float!.corner,
      }))}
      columns={columns}
      rowHeight={rowHeight}
      gap={gap}
      fillHeight={fillHeight}
      fitRows={fitRows}
      // Stacked only for a phone (under its ViewportProvider), as the export
      // does there; otherwise the canvas, narrower than the window, never stacks.
      stackBelow={tree.stacked ? "medium" : "compact"}
    >
      {[...placed, ...floating].map((node) => (
        // Stacked, a sibling that changes moves the ones below it.
        <NodeView
          key={node.id}
          node={node}
          container={tree.stacked ? nodes : undefined}
        />
      ))}
    </GridLayout>
  );
};

/** A view measured against the frame of the node being drawn, into `rectKey`. */
const Measured = ({
  rectKey,
  watch,
  ...view
}: React.ComponentProps<typeof View> & {
  rectKey: string;
  /** onLayout misses a move on the web (a size change only): measured again when this changes. */
  watch: unknown;
}) => {
  const frame = useContext(ParentFrame);
  const muted = useContext(InLibrary);
  const ref = useRef<View>(null);
  const rects = useRects();
  const measure = () => {
    if (muted) return;
    offsetIn(ref.current, frame?.current, (rect) => rects.set(rectKey, rect));
  };
  useEffect(measure, [watch]); // eslint-disable-line react-hooks/exhaustive-deps
  return <View ref={ref} onLayout={measure} {...view} />;
};

/**
 * A container's own grid, measured against the container's frame. It takes the
 * whole of the container's inside, so a node can be dropped anywhere in it.
 */
const InnerGrid = ({
  node,
  nodes,
  columns,
  style,
}: {
  node: LayoutNode;
  nodes: LayoutNode[];
  columns: number;
  style?: React.ComponentProps<typeof View>["style"];
}) => {
  const tree = useContext(TreeContext) as Tree;
  return (
    <Measured
      rectKey={`inner:${node.id}`}
      watch={node}
      testID={`inner-${node.id}`}
      style={style}
    >
      {nodes.length > 0 ? (
        <Grid nodes={nodes} {...innerGridOf(tree.grid, node, columns)} />
      ) : (
        <Placeholder />
      )}
    </Measured>
  );
};

const Body = ({ node: given }: { node: LayoutNode }) => {
  const host = useBuilderHost();
  const { theme } = useTheme();
  const refs = useContext(LibraryRefs);
  const [api, version] = useApiReader();
  // Every node is drawn: a component with no data, with its sample.
  const drawn = useMemo(
    () => drawNode(given, host, theme, "edit", refs, api),
    // A new answer of a read draws it again.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [given, host, theme, refs, api, version],
  );
  if (!drawn) return null;
  const body = (
    <LibraryRefs.Provider value={drawn.refs}>
      <Drawing drawn={drawn} />
    </LibraryRefs.Provider>
  );
  // A Library node drawing its widget: the content is measured as nothing.
  return drawn.node === given ? (
    body
  ) : (
    <InLibrary.Provider value>{body}</InLibrary.Provider>
  );
};

const Drawing = ({ drawn }: { drawn: Drawn }) => {
  const tree = useContext(TreeContext) as Tree;
  const { node, props, text } = drawn;
  const host = useBuilderHost();
  const [api] = useApiReader();
  if (drawn.loading) return <Skeleton width="100%" height={48} />;
  if (node.type === "Library") {
    return <Placeholder label={tree.placeholders.library} />;
  }
  const entry = entryFor(node.type);
  const fill = [styles.fill, props.style, paddingStyle(node)];

  if (entry?.kind === "tabs") {
    const panels = node.tabs ?? [];
    const shown = shownTab(node, tree.tabs);
    const panel = panels[shown];
    return (
      <View style={styles.fill}>
        {/* Measured for the edit layer's tab targets: the tabs share the width equally. */}
        <Measured
          rectKey={`bar:${node.id}`}
          watch={panels}
          testID={`bar-${node.id}`}
        >
          <Tabs
            tabs={panels.map((tab) => ({
              label: tab.label,
              badge: badgeOf(tab.badge, host, "0", api),
            }))}
            activeTab={shown}
            onChange={noop}
            trailing={props.trailing as ReactNode}
          />
        </Measured>
        {/* In TabContent, as the export draws it (§15): its padding and surface too. */}
        {panel ? (
          <TabContent activeTab={0} style={paddingStyle(node)}>
            <InnerGrid
              node={node}
              nodes={panel.children}
              columns={panel.columns}
              style={{ minHeight: tallestPanel(node, tree.grid) }}
            />
          </TabContent>
        ) : null}
      </View>
    );
  }

  const Component = entry?.render ?? COMPONENTS[node.type];
  if (!Component) return null;

  if (entry && arrangementOf(node) === "grid") {
    return (
      <Component
        {...props}
        {...(entry.form ? { onSubmit: noop } : {})}
        style={fill}
      >
        <InnerGrid
          node={node}
          nodes={node.children ?? []}
          columns={node.columns ?? 1}
          style={entry.kind === "grid" ? styles.fill : gridHolderStyle(node)}
        />
      </Component>
    );
  }
  if (entry?.kind === "flow") {
    const children = node.children ?? [];
    return (
      <Component {...props} style={[...fill, gapStyle(node)]}>
        {children.length > 0 ? (
          children.map((child) => (
            <NodeView key={child.id} node={child} inFlow container={node} />
          ))
        ) : (
          <Placeholder />
        )}
      </Component>
    );
  }
  if (entry?.kind === "text") {
    return <Component {...props}>{text}</Component>;
  }
  return <Component {...props} />;
};

/** A node in its frame. Memoised by node object: an untouched subtree stays put (§18). */
const NodeView = React.memo(function NodeView({
  node,
  inFlow = false,
  container,
}: {
  node: LayoutNode;
  inFlow?: boolean;
  /** What, when it changes, may have moved the node (its flow container, its stacked siblings). */
  container?: unknown;
}) {
  const tree = useContext(TreeContext) as Tree;
  const parent = useContext(ParentFrame);
  const muted = useContext(InLibrary);
  const frame = useRef<View>(null);
  const rects = useRects();
  const measured = useRef<{ node: LayoutNode; height: number } | null>(null);

  // Measured while nobody listened (a draft is drawn during a drag): told
  // again when the listener comes back, since a drop that keeps the draft's
  // layout fires no new layout event. Only if it was measured on this very
  // node object: the canvas commits the draft it drew, so a drop keeps the
  // objects, while a cancelled drag shows the old ones again.
  const onContentHeight = muted ? undefined : tree.onContentHeight;
  useEffect(() => {
    const last = measured.current;
    if (last && last.node === node) {
      onContentHeight?.(node.id, last.height, node);
    }
  }, [onContentHeight, node]);

  const measureOffset = () => {
    if (!muted && (inFlow || tree.stacked)) {
      offsetIn(frame.current, parent?.current, (rect) =>
        rects.set(`child:${node.id}`, rect),
      );
    }
  };
  // On the web onLayout reports a change of size only: a flow child moved by
  // a sibling (deleted, added, grown) is measured again whenever its
  // container changes.
  useEffect(measureOffset, [container]); // eslint-disable-line react-hooks/exhaustive-deps

  const onLayout = (event: LayoutChangeEvent) => {
    measured.current = { node, height: event.nativeEvent.layout.height };
    onContentHeight?.(node.id, measured.current.height, node);
    if (!muted && node.layout?.auto) {
      tree.onAutoHeight?.(node.id, measured.current.height);
    }
    if (!muted && node.float) {
      const { width, height } = event.nativeEvent.layout;
      tree.onFloatSize?.(node.id, width, height);
    }
    measureOffset();
  };

  return (
    <View
      ref={frame}
      testID={`frame-${node.id}`}
      onLayout={onLayout}
      style={[
        node.layout && styles.fill,
        tree.dimmed === node.id && styles.dimmed,
      ]}
    >
      <ParentFrame.Provider value={frame}>
        {/* One that throws is a placeholder, named by its type: it is still selected and edited. */}
        <NodeBoundary
          watch={node}
          fallback={
            <Placeholder
              label={tree.placeholders.names?.[node.type] ?? node.type}
            />
          }
        >
          <Body node={node} />
        </NodeBoundary>
      </ParentFrame.Provider>
    </View>
  );
});

export interface RenderTreeProps {
  doc: LayoutDocument;
  /** The node drawn at its landing cells while it is dragged (§11.3.3). */
  dimmed?: NodeId | null;
  /** The panel shown of each TabbedPanel (the first by default). */
  tabs?: Record<NodeId, number>;
  /** A phone's arrangement (§17): grids stack, and each node's place is measured. */
  stacked?: boolean;
  /** What an empty container and an unresolved Library node say (English by default). */
  placeholders?: RenderTreePlaceholders;
  onContentHeight?: ContentHeight;
  /**
   * The page's height in dp, as the view fills it: the rows divide it
   * (`fitRows`) and a `fill` node reaches it. Left out, neither.
   */
  pageHeight?: number;
  /**
   * Each `auto` node's drawn height, draft or not, as GridLayout settles it:
   * the edit layer places its boxes from it.
   */
  onAutoHeight?: (id: NodeId, height: number) => void;
  /** Each floating node's drawn size: the edit layer paints no cell under it. */
  onFloatSize?: (id: NodeId, width: number, height: number) => void;
}

export const RenderTree = ({
  doc,
  dimmed = null,
  tabs = NO_TABS,
  stacked = false,
  placeholders = PLACEHOLDERS,
  onContentHeight,
  onAutoHeight,
  onFloatSize,
  pageHeight,
}: RenderTreeProps) => {
  const tree = useMemo(
    () => ({
      grid: doc.grid,
      dimmed,
      tabs,
      stacked,
      placeholders,
      onContentHeight,
      onAutoHeight,
      onFloatSize,
    }),
    [
      doc.grid,
      dimmed,
      tabs,
      stacked,
      placeholders,
      onContentHeight,
      onAutoHeight,
      onFloatSize,
    ],
  );
  const [store] = useApiStore();
  // The page's nodes are measured against the page.
  const page = useRef<View>(null);
  return (
    <View
      ref={page}
      testID="canvas-render"
      pointerEvents="none"
      style={doc.grid.padding ? { padding: doc.grid.padding } : undefined}
    >
      <ApiStoreContext.Provider value={store}>
        <BuilderModeProvider value="edit">
          <TreeContext.Provider value={tree}>
            <ParentFrame.Provider value={page}>
              <Grid
                nodes={doc.items}
                columns={doc.grid.columns}
                rowHeight={doc.grid.rowHeight}
                gap={doc.grid.gap}
                fillHeight={
                  pageHeight === undefined
                    ? undefined
                    : Math.max(0, pageHeight - 2 * (doc.grid.padding ?? 0))
                }
                fitRows={
                  pageHeight === undefined ? undefined : doc.grid.fitRows
                }
              />
            </ParentFrame.Provider>
          </TreeContext.Provider>
        </BuilderModeProvider>
      </ApiStoreContext.Provider>
    </View>
  );
};

/** A node drawn alone, at its box's size: what follows the pointer while it is dragged. */
export const NodePreview = ({
  node,
  grid,
  placeholders = PLACEHOLDERS,
}: {
  node: LayoutNode;
  grid: GridSettings;
  placeholders?: RenderTreePlaceholders;
}) => {
  const rects = useMemo(() => createRects(), []);
  const tree = useMemo(
    () => ({ grid, dimmed: null, tabs: NO_TABS, stacked: false, placeholders }),
    [grid, placeholders],
  );
  return (
    <RectsProvider value={rects}>
      <BuilderModeProvider value="edit">
        <TreeContext.Provider value={tree}>
          <View pointerEvents="none" style={styles.fill}>
            <NodeBoundary
              watch={node}
              fallback={<Placeholder label={node.type} />}
            >
              <Body node={node} />
            </NodeBoundary>
          </View>
        </TreeContext.Provider>
      </BuilderModeProvider>
    </RectsProvider>
  );
};

// A grid-placed node fills its cells (its item grows past them when the
// content is taller, which is what the canvas measures to grow a container).
const styles = StyleSheet.create({
  fill: { flexGrow: 1 },
  dimmed: { opacity: 0.5 },
});

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    placeholder: {
      minHeight: 48,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderStyle: "dashed",
      borderColor: theme.colors.outlineVariant,
      borderRadius: theme.shape.small,
    },
  });
