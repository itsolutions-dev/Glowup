import React, {
  Children,
  isValidElement,
  ReactElement,
  useId,
  useMemo,
  useState,
} from "react";
import {
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  View,
  ViewStyle,
} from "react-native";
import { SizeClass, useBreakpoint } from "../../hooks/useBreakpoint";
import { useTheme, Theme } from "../../providers/ThemeProvider";
import {
  DragDropProvider,
  DragEndEvent,
  DragItem,
  Draggable,
  Droppable,
  useDragState,
  useHasDragDrop,
} from "../DragDrop";
import { GridCells } from "../internal/GridCells";
import { ResizeHandles } from "../internal/ResizeHandles";
import {
  GridLayoutItem,
  clampGridItem,
  fitRowHeight,
  gridCellAt,
  gridFillIds,
  gridFreeRow,
  gridItemFits,
  gridLayoutHeight,
  gridPitch,
  gridReadingOrder,
  itemPlacement,
  resizeGridItem,
  rowsHeight,
  settleGridPixels,
  settledGridHeight,
  stretchGridFills,
} from "../internal/gridLayout";

export type { GridLayoutItem, GridHandle } from "../internal/gridLayout";
// The editing pieces GridLayout draws, for an editor that places its own boxes
// (one that cannot render through GridLayout, as the playground's canvas).
export { GridCells, type GridCellsProps } from "../internal/GridCells";
export {
  ResizeHandles as GridResizeHandles,
  type ResizeHandlesProps as GridResizeHandlesProps,
} from "../internal/ResizeHandles";
export {
  clampGridItem,
  fitRowHeight,
  gridCellAt,
  gridFillIds,
  gridFreeRow,
  gridItemFits,
  gridItemsOverlap,
  gridLayoutHeight,
  gridPitch,
  gridReadingOrder,
  gridRowsFor,
  resizeGridItem,
  settleGridItems,
  settleGridPixels,
  settledGridHeight,
  stretchGridFills,
  type SettledGridItem,
} from "../internal/gridLayout";

/** A corner of the grid, for a floating child. */
export type GridCorner = "bottomRight" | "bottomLeft" | "topRight" | "topLeft";

/** The cells an item dropped on the grid takes, without its id. */
export type GridPlacement = Omit<GridLayoutItem, "id">;

export interface GridLayoutProps {
  /** Where each child sits, matched to the child by `key` = `id`. */
  layout: GridLayoutItem[];
  /** How many columns the width is divided into. Defaults to 12. */
  columns?: number;
  /** Height of one row, in dp. Defaults to 48. */
  rowHeight?: number;
  /** Space between columns and between rows, in dp. Defaults to 16. */
  gap?: number;
  /**
   * Below this window size class the children stack in reading order (rows
   * top to bottom, then left to right), each at its content's height.
   * Defaults to `"medium"`.
   */
  stackBelow?: SizeClass;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Also gives each item's wrapper `${testID}-${id}`. */
  testID?: string;
  /**
   * Arrange the items: drag one to move it, pull the handles of the selected
   * one to resize it, drop a `Draggable` from elsewhere (a palette) to add
   * one. Nothing is compacted and nothing is pushed: an item stays where it
   * is put, and a move or a resize onto another item is refused. The items
   * take no taps of their own while editable, and the grid never stacks.
   */
  editable?: boolean;
  /** The layout after a move or a resize. Keep it in state and pass it back. */
  onLayoutChange?: (layout: GridLayoutItem[]) => void;
  /** The item drawn selected, with its handles. Uncontrolled when left out. */
  selected?: string | null;
  /** An item was tapped, or the grid's empty space (`null`). */
  onSelect?: (id: string | null) => void;
  /**
   * How big a dragged item from outside the grid lands, or null to refuse it.
   * Without it the grid takes no drops but its own items'.
   */
  dropSize?: (item: DragItem) => { w: number; h: number } | null;
  /**
   * An outside item was dropped: the cells it takes, on the first free row at
   * or below where it was let go. Add the child and its entry to `layout`.
   */
  onDrop?: (item: DragItem, placement: GridPlacement) => void;
  /**
   * The height the grid has to fill, in dp, for the items marked `fill`: each
   * reaches the bottom, and is never less than its own rows. Left out, the
   * grid takes the height its parent gives it (`flex: 1`) and measures it.
   * Not used while `editable`.
   */
  fillHeight?: number;
  /**
   * Divide the height (`fillHeight`, or what the parent gives) into this many
   * rows, gaps included: a row is as tall as that share, and `rowHeight` is
   * the least it gets. A layout taller than that many rows is taller than the
   * height. Not used while `editable`.
   */
  fitRows?: number;
  /**
   * Children drawn over the grid, at one of its corners, `spacing.m` in from
   * the edges (a "new" button over a list). Each is matched to its child by
   * `id` = `key` and takes no cells. Not used while `editable`.
   */
  floating?: { id: string; corner: GridCorner }[];
  /** Draw the empty cells while nothing is dragged. Only meaningful with `editable`. */
  showCells?: boolean;
  /** Empty rows kept below the lowest item while editable, to move items down into. Defaults to 4. */
  spareRows?: number;
}

/**
 * Places its children on a grid of cells from layout data: each child, matched
 * by its `key`, takes the columns and rows its entry in `layout` names, and
 * cells left empty stay empty. An item is as tall as its rows, and content
 * taller than that scrolls inside it (up to `gap` taller is drawn as it is); a
 * `bounded` item, and a `fill` one (which reaches the bottom of the grid), is
 * clipped and its child scrolls itself; an `auto` item is as
 * tall as its content, and what is under it moves by the dp it grew or shrank.
 * Below `stackBelow` the children stack full width in reading order instead,
 * at their content's height.
 *
 * Placement needs no measured width (percentages plus dp margins), so the grid
 * prerenders and follows its container's width by itself. A `GridLayout`
 * inside an item lays out on that item's width: with as many `columns` as the
 * item spans, its cells are about as wide as the outer grid's (exactly, in an
 * item with no padding; padding narrows them).
 */
const GridLayout = ({
  layout,
  columns = 12,
  rowHeight = 48,
  gap = 16,
  stackBelow = "medium",
  children,
  style,
  testID,
  editable = false,
  fillHeight,
  fitRows,
  floating = [],
  ...edit
}: GridLayoutProps) => {
  const { atLeast } = useBreakpoint();
  // forEach, not toArray: toArray rewrites the keys the layout refers to.
  const byId = new Map<string, ReactElement>();
  Children.forEach(children, (child) => {
    if (isValidElement(child) && child.key != null) {
      byId.set(String(child.key), child);
    }
  });
  const itemID = (id: string) => (testID ? `${testID}-${id}` : undefined);
  const { theme } = useTheme();
  const floatingIds = new Set(floating.map((one) => one.id));
  const floated = floating.map((one) =>
    byId.has(one.id) ? (
      <View
        key={one.id}
        testID={itemID(one.id)}
        style={floatingStyle(one.corner, theme.spacing.m)}
      >
        {byId.get(one.id)}
      </View>
    ) : null,
  );

  if (editable) {
    return (
      <EditableGrid
        {...edit}
        layout={layout}
        columns={columns}
        rowHeight={rowHeight}
        gap={gap}
        byId={byId}
        style={style}
        testID={testID}
      />
    );
  }

  const placed = layout.filter((item) => !floatingIds.has(item.id));

  if (!atLeast(stackBelow)) {
    return (
      <StackedGrid
        layout={placed}
        columns={columns}
        rowHeight={
          fitRows && fillHeight !== undefined
            ? fitRowHeight(fillHeight, fitRows, rowHeight, gap)
            : rowHeight
        }
        gap={gap}
        byId={byId}
        style={style}
        testID={testID}
      >
        {floated}
      </StackedGrid>
    );
  }

  return (
    <PlacedGrid
      layout={placed}
      columns={columns}
      rowHeight={rowHeight}
      gap={gap}
      byId={byId}
      style={style}
      testID={testID}
      fillHeight={fillHeight}
      fitRows={fitRows}
    >
      {floated}
    </PlacedGrid>
  );
};

export default GridLayout;

const styles = StyleSheet.create({
  item: { position: "absolute" },
  content: { flexGrow: 1 },
  grow: { flex: 1 },
  clip: { overflow: "hidden" },
  visible: { overflow: "visible" },
  // Web only (RNW takes `auto`, and one axis at a time): scrolls down, clips across.
  scrolling: { overflowX: "hidden", overflowY: "auto" } as ViewStyle,
});

/** A floating child's place: a corner of the grid, `margin` in from its edges. */
const floatingStyle = (corner: GridCorner, margin: number): ViewStyle => ({
  position: "absolute",
  zIndex: 1,
  ...(corner.startsWith("top") ? { top: margin } : { bottom: margin }),
  ...(corner.endsWith("Left") ? { left: margin } : { right: margin }),
});

interface PlacedProps {
  layout: GridLayoutItem[];
  columns: number;
  rowHeight: number;
  gap: number;
  byId: Map<string, ReactElement>;
  style: StyleProp<ViewStyle>;
  testID?: string;
  fillHeight?: number;
  fitRows?: number;
  children?: React.ReactNode;
}

/**
 * The grid below `stackBelow`: the children one under the other in reading
 * order, `gap` between those that have a height. An item that measures 0 dp
 * (its content is hidden) takes no gap, and the first one with height none
 * above it.
 */
const StackedGrid = ({
  layout,
  columns,
  rowHeight,
  gap,
  byId,
  style,
  testID,
  children,
}: Omit<PlacedProps, "fillHeight" | "fitRows">) => {
  const [heights, setHeights] = useState<Record<string, number>>({});
  const itemID = (id: string) => (testID ? `${testID}-${id}` : undefined);
  const stacked = gridReadingOrder(layout).filter((item) => byId.has(item.id));
  const fillIds = gridFillIds(
    stacked.map((item) => clampGridItem(item, columns)),
  );
  const fills = fillIds.size > 0;
  const firstShown = stacked.find((item) => heights[item.id] !== 0)?.id;
  return (
    <View testID={testID} style={[fills && styles.grow, style]}>
      {stacked.map((item) => (
        <View
          key={item.id}
          testID={itemID(item.id)}
          style={[
            fillIds.has(item.id) && [
              styles.grow,
              styles.clip,
              {
                minHeight: rowsHeight(
                  clampGridItem(item, columns).h,
                  rowHeight,
                  gap,
                ),
              },
            ],
            item.bounded &&
              !fillIds.has(item.id) && [
                styles.clip,
                {
                  height: rowsHeight(
                    clampGridItem(item, columns).h,
                    rowHeight,
                    gap,
                  ),
                },
              ],
            {
              marginTop:
                heights[item.id] === 0 || item.id === firstShown ? 0 : gap,
            },
          ]}
          onLayout={(event) => {
            const { height } = event.nativeEvent.layout;
            setHeights((now) =>
              now[item.id] === height ? now : { ...now, [item.id]: height },
            );
          }}
        >
          {byId.get(item.id)}
        </View>
      ))}
      {children}
    </View>
  );
};

/**
 * The grid wide enough not to stack. The `auto` items measure themselves with
 * `onLayout` and the grid draws again from `settleGridPixels`: an auto item
 * has no least height, so a measure never depends on where the grid has put
 * anything and the loop settles in one pass. A fixed item shows its content
 * as it is when it overflows its rows by no more than `gap`, and scrolls it
 * when it overflows by more; a `bounded` one, and a filling one (stretched to
 * the bottom by `stretchGridFills`), is clipped and never scrolls.
 */
const PlacedGrid = ({
  layout: given,
  columns,
  rowHeight,
  gap,
  byId,
  style,
  testID,
  fillHeight,
  fitRows,
  children,
}: PlacedProps) => {
  const [measured, setMeasured] = useState<Record<string, number>>({});
  const [contents, setContents] = useState<Record<string, number>>({});
  const [ownHeight, setOwnHeight] = useState(0);
  const saved = useMemo(
    () => given.map((item) => clampGridItem(item, columns)),
    [given, columns],
  );
  const fillIds = useMemo(() => gridFillIds(saved), [saved]);
  const fills = saved.some((item) => fillIds.has(item.id) && byId.has(item.id));
  // The room is given, or measured on the grid's own box: that box never
  // takes its height from the rows, so a row cannot grow the room it divides.
  const measures = (fills || !!fitRows) && fillHeight === undefined;
  const available = fillHeight ?? ownHeight;
  const rows = fitRows
    ? fitRowHeight(available, fitRows, rowHeight, gap)
    : rowHeight;
  // Where the rows put everything, before the fills reach the bottom: the
  // least the grid is tall, which the room it is measured in never changes.
  const resting = useMemo(
    () => settleGridPixels(saved, measured, rows, gap),
    [saved, measured, rows, gap],
  );
  const settled = useMemo(
    () => stretchGridFills(saved, resting, available, gap),
    [saved, resting, available, gap],
  );
  const itemID = (id: string) => (testID ? `${testID}-${id}` : undefined);
  const bottom = settledGridHeight(settled, gap);
  const rootStyle: ViewStyle = measures
    ? {
        flex: 1,
        minHeight: fitRows
          ? gridLayoutHeight(saved, rowHeight, gap)
          : settledGridHeight(resting, gap),
      }
    : fills
      ? { height: Math.max(bottom, available) }
      : { height: bottom };

  return (
    <View
      testID={testID}
      style={[rootStyle, style]}
      onLayout={
        measures
          ? (event) => setOwnHeight(event.nativeEvent.layout.height)
          : undefined
      }
    >
      {saved.map((item, index) => {
        const child = byId.get(item.id);
        if (!child) return null;
        const { top, height } = settled[index];
        const { height: _rows, ...position } = itemPlacement(
          item,
          columns,
          rows,
          gap,
        );
        const box = { ...position, top };
        const fills = fillIds.has(item.id);
        if (item.auto && !fills) {
          return (
            <View
              key={item.id}
              testID={itemID(item.id)}
              style={[styles.item, box]}
              onLayout={(event) => {
                const { height: measuredHeight } = event.nativeEvent.layout;
                setMeasured((now) =>
                  now[item.id] === measuredHeight
                    ? now
                    : { ...now, [item.id]: measuredHeight },
                );
              }}
            >
              {child}
            </View>
          );
        }
        if (item.bounded || fills) {
          return (
            <View
              key={item.id}
              testID={itemID(item.id)}
              style={[styles.item, styles.clip, box, { height }]}
            >
              {child}
            </View>
          );
        }
        // The content's own height, in a view at least as tall as the item.
        // The tree never changes with it (a swap would remount the child and
        // lose its state): an overflow of up to `gap` is drawn as it is, a
        // larger one scrolls.
        const scrolls = (contents[item.id] ?? 0) - height > gap;
        const content = (
          <View
            style={styles.content}
            onLayout={(event) => {
              const { height: contentHeight } = event.nativeEvent.layout;
              setContents((now) =>
                now[item.id] === contentHeight
                  ? now
                  : { ...now, [item.id]: contentHeight },
              );
            }}
          >
            {child}
          </View>
        );
        // On the web the item itself scrolls its overflow, and shows a small
        // one in full. Elsewhere only a ScrollView scrolls, and it clips.
        return Platform.OS === "web" ? (
          <View
            key={item.id}
            testID={itemID(item.id)}
            style={[
              styles.item,
              box,
              { height },
              scrolls ? styles.scrolling : styles.visible,
            ]}
          >
            {content}
          </View>
        ) : (
          <View
            key={item.id}
            testID={itemID(item.id)}
            style={[styles.item, box, { height }]}
          >
            {/* Like the library's other nested scrollers: no bounce, or iOS
                gives every vertical pan to the item and the page stops
                scrolling; a tap with the keyboard up reaches its control. */}
            <ScrollView
              nestedScrollEnabled
              bounces={false}
              scrollEnabled={scrolls}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={styles.content}
            >
              {content}
            </ScrollView>
          </View>
        );
      })}
      {children}
    </View>
  );
};

/** What an item of an editable grid carries as it is dragged. */
interface ItemDrag {
  grid: string;
  item: GridLayoutItem;
}

const ownItem = (item: DragItem | null, grid: string) =>
  (item?.data as ItemDrag | undefined)?.grid === grid
    ? (item?.data as ItemDrag).item
    : null;

interface EditableProps extends Omit<
  GridLayoutProps,
  "children" | "stackBelow" | "editable" | "fillHeight" | "floating"
> {
  columns: number;
  rowHeight: number;
  gap: number;
  byId: Map<string, ReactElement>;
}

/** A provider of its own when the app brings none: moves and resizes need no palette. */
const EditableGrid = (props: EditableProps) =>
  useHasDragDrop() ? (
    <EditableZone {...props} />
  ) : (
    <DragDropProvider>
      <EditableZone {...props} />
    </DragDropProvider>
  );

const EditableZone = ({
  layout: given,
  columns,
  rowHeight,
  gap,
  byId,
  style,
  testID,
  onLayoutChange,
  selected: controlled,
  onSelect,
  dropSize,
  onDrop,
  spareRows = 4,
  showCells = false,
}: EditableProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeEditStyles(theme), [theme]);
  const zone = `grid-layout-${useId()}`;
  const [width, setWidth] = useState(0);
  const [own, setOwn] = useState<string | null>(null);
  const selected = controlled === undefined ? own : controlled;
  const select = (id: string | null) => {
    setOwn(id);
    onSelect?.(id);
  };
  // The item as a handle is pulled: drawn there, written on release.
  const [resizing, setResizing] = useState<GridLayoutItem | null>(null);
  const layout = useMemo(
    () =>
      given.map((item) =>
        clampGridItem(
          resizing && item.id === resizing.id ? resizing : item,
          columns,
        ),
      ),
    [given, resizing, columns],
  );
  const pitch = gridPitch(width, columns, rowHeight, gap);

  // Where the dragged thing would land, as one string: the grid re-renders
  // once per cell crossed, not on every move.
  const landingKey = useDragState(({ active, over }) => {
    if (!active || over?.id !== zone) return null;
    const mine = ownItem(active, zone);
    const size = mine ?? dropSize?.(active);
    if (!size) return null;
    const cell = gridCellAt(
      over.rect,
      gridPitch(over.zone.width, columns, rowHeight, gap),
      columns,
      size,
    );
    const at = { id: mine?.id ?? "", ...cell, w: size.w, h: size.h };
    // An outside item goes to the first free row; one of ours is refused.
    const y = mine ? at.y : gridFreeRow(layout, at);
    const fits = gridItemFits(layout, { ...at, y });
    return `${at.id}|${at.x}|${y}|${at.w}|${at.h}|${fits ? 1 : 0}`;
  });
  const landing = landingKey
    ? (() => {
        const [id, x, y, w, h, fits] = landingKey.split("|");
        return {
          item: { id, x: +x, y: +y, w: +w, h: +h },
          fits: fits === "1",
        };
      })()
    : null;

  const handleDrop = ({ active, over }: DragEndEvent) => {
    if (!over) return;
    const mine = ownItem(active, zone);
    const size = mine ?? dropSize?.(active);
    if (!size) return;
    const cell = gridCellAt(
      over.rect,
      gridPitch(over.zone.width, columns, rowHeight, gap),
      columns,
      size,
    );
    if (mine) {
      const moved = { ...mine, ...cell };
      if (
        (moved.x !== mine.x || moved.y !== mine.y) &&
        gridItemFits(layout, moved)
      ) {
        onLayoutChange?.(
          layout.map((item) => (item.id === mine.id ? moved : item)),
        );
      }
      return;
    }
    const at = { id: "", ...cell, w: size.w, h: size.h };
    onDrop?.(active, { x: at.x, y: gridFreeRow(layout, at), w: at.w, h: at.h });
  };

  const rows =
    Math.max(
      ...layout.map((item) => item.y + item.h),
      landing ? landing.item.y + landing.item.h : 0,
      0,
    ) + spareRows;
  const height = rows * rowHeight + Math.max(0, rows - 1) * gap;

  return (
    <Droppable
      id={zone}
      testID={testID}
      indicator={false}
      accept={(item) => Boolean(ownItem(item, zone) ?? dropSize?.(item))}
      onDrop={handleDrop}
      style={[{ height }, style]}
    >
      <View
        testID={testID ? `${testID}-space` : undefined}
        style={StyleSheet.absoluteFill}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderRelease={() => select(null)}
      />
      {landing || showCells ? (
        <GridCells
          columns={columns}
          rows={rows}
          gap={gap}
          rowHeight={rowHeight}
          taken={layout.filter((item) => item.id !== landing?.item.id)}
          landing={landing?.item ?? null}
          refused={landing ? !landing.fits : false}
        />
      ) : null}
      {layout.map((item) => {
        const child = byId.get(item.id);
        if (!child) return null;
        const isSelected = item.id === selected;
        return (
          <Draggable
            key={item.id}
            id={`${zone}:${item.id}`}
            data={{ grid: zone, item } satisfies ItemDrag}
            onPress={() => select(item.id)}
            accessibilityLabel={item.id}
            testID={testID ? `${testID}-${item.id}` : undefined}
            style={[styles.item, itemPlacement(item, columns, rowHeight, gap)]}
          >
            <View style={styles.content}>{child}</View>
            <View style={[styles.frame, isSelected && styles.selected]} />
            {isSelected ? (
              <ResizeHandles
                onResize={(handle, dx, dy, done) => {
                  const start = given.find((one) => one.id === item.id);
                  if (!start) return;
                  const next = resizeGridItem(
                    clampGridItem(start, columns),
                    handle,
                    dx,
                    dy,
                    pitch,
                    columns,
                  );
                  const fits = gridItemFits(layout, next);
                  if (!done) {
                    if (fits) setResizing(next);
                    return;
                  }
                  const last = fits ? next : resizing;
                  setResizing(null);
                  if (last) {
                    onLayoutChange?.(
                      layout.map((one) => (one.id === last.id ? last : one)),
                    );
                  }
                }}
                onCancel={() => setResizing(null)}
              />
            ) : null}
          </Draggable>
        );
      })}
    </Droppable>
  );
};

const makeEditStyles = (theme: Theme) =>
  StyleSheet.create({
    item: { position: "absolute" },
    // Drawn, never touched: a press on an item is a press on the item.
    content: { flex: 1, overflow: "hidden", pointerEvents: "none" },
    frame: {
      pointerEvents: "none",
      position: "absolute",
      top: 0,
      right: 0,
      bottom: 0,
      left: 0,
      borderWidth: 1,
      borderStyle: "dashed",
      borderColor: theme.colors.outlineVariant,
      borderRadius: theme.shape.small,
    },
    selected: {
      borderWidth: 2,
      borderStyle: "solid",
      borderColor: theme.colors.primary,
    },
  });
