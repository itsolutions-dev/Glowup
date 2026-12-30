import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ScrollView,
  ActivityIndicator,
  Platform,
  Pressable,
  ViewStyle,
  DimensionValue,
  type StyleProp,
} from "react-native";
import TextScaleProvider, { type TextScale } from "./internal/TextScale";
import { useDefaultProps } from "../providers/ComponentDefaults";
import { useTheme, getFocusRing } from "../providers/ThemeProvider";
import Checkbox from "./Checkbox";
import {
  DragDropProvider,
  Draggable,
  Droppable,
  useHasDragDrop,
} from "./DragDrop";
import Icons from "./Glyph";
import IconButton, { type IconButtonProps } from "./IconButton";
import Pagination from "./Pagination";
import Table, {
  CellText,
  TableCell,
  TableHead,
  TableHeaderCell,
  TableRow,
  type CellWidth,
  type TableAlign,
  type TableVariant,
} from "./Table";
import { a11yState } from "./internal/a11yState";
import { focusVisible } from "./internal/focusVisible";
import { HoldOpenContext } from "./internal/holdOpen";
import { useHoverReveal } from "./internal/hoverReveal";
import type { MaterialCommunityIconsGlyphs, PressableState } from "./types";
import { useDensity, type Density } from "../providers/Density";

// --- Main DataGrid Component ---

export interface ColumnDefinition {
  id: string;
  /** The header: text, or any node. */
  label: ReactNode;
  /**
   * Fixed width in px, or a share of the grid as a percentage (`"30%"`).
   * Without it the column shares the free width with the other such columns.
   */
  width?: CellWidth;
  /**
   * A weight, as in `2fr`: the column takes a share of the width the other
   * columns leave, in proportion to the weights of the columns that have one
   * (and of those without `width`, which weigh 1). It wins over `width`;
   * `minWidth` still holds.
   */
  flex?: number;
  /**
   * The narrowest the column gets, in px: for a column without `width`
   * (default 150, or 96 in a `fit` grid) or with a percentage one (default
   * none). The grid scrolls sideways once its columns no longer fit.
   */
  minWidth?: number;
  sortable?: boolean;
  /** Alignment of the header and the cells. Defaults to `"left"`; use `"right"` for numbers. */
  align?: TableAlign;
  /** The spelling `Table`'s columns use, for `align`. `align` wins when both are given. */
  alignment?: TableAlign;
  /**
   * Drawn in a cell whose value is empty: `null`, `undefined`, `""` or `false`
   * (`0` is a value). Not used by a column with `renderCell`, which draws every cell.
   */
  fallback?: ReactNode;
  /**
   * Draws the cell instead of printing `row[id]`: a badge, a formatted
   * amount, a button. Receives the value, the row and its index in `data`.
   * Declared with one or two parameters it is not called again when a sort
   * only moves its row (it cannot read the index); declare `index` as the
   * third parameter, not a default one, when the cell shows it.
   */
  renderCell?: (value: any, row: any, index: number) => ReactNode;
}

/** The identity of a row for `selection` and `expanded`: its `id` when it has one, else its index in `data`. */
export type DataGridKey = string | number;

/** The rows ticked in a grid with a column of checkboxes. */
export interface DataGridSelection {
  selected: DataGridKey[];
  onChange: (keys: DataGridKey[]) => void;
}

/** An action on one row, drawn as an icon button in the grid's last column. */
export interface DataGridRowAction {
  icon: MaterialCommunityIconsGlyphs;
  /** Its accessible name, and the tooltip on the web. */
  label: string;
  onPress: () => void;
  disabled?: boolean;
  testID?: string;
}

/** A group of rows under a header row that folds them away. */
export interface DataGridSection {
  /** Unique among the sections; it keeps a section folded across new data. */
  key: string;
  /** The header row's text, or any node. */
  title: ReactNode;
  /** Drawn after the title: a count, a badge. */
  trailing?: ReactNode;
  data: any[];
}

export interface DataGridProps {
  /**
   * `"large"` draws the header and the cells one step of the type scale bigger,
   * custom cells included. Defaults to `"default"`.
   */
  textScale?: TextScale;
  /** The rows. Ignored when `sections` is given. */
  data?: any[];
  /**
   * The rows in groups, each under a header row that folds and unfolds it;
   * every section starts unfolded. A row's index is its position in all the
   * sections' rows, folded ones included. Not combined with `rowsPerPage`.
   */
  sections?: DataGridSection[];
  /**
   * The columns, in order. Keep the array stable (`useMemo`), and `onClick`
   * too (`useCallback`): a row is drawn again only when something it shows
   * changes, which a new array every render defeats.
   */
  columns: ColumnDefinition[];
  /** A heading drawn above the header row. */
  tableTitle?: string;
  /** Width of the grid. Without it the grid fills its container. */
  width?: DimensionValue;
  /**
   * Height of the grid. The header stays in place and the rows scroll under it
   * (a virtualised list). Without it the grid fills the height of its container,
   * which must then be bounded for the rows to scroll.
   */
  height?: DimensionValue;
  /**
   * Rows per page. A number slices `data` into pages and shows a `Pagination`
   * under the grid (hidden while there is no data); the page goes back to the
   * first when `rowsPerPage` or the number of rows changes. Left out, every row
   * is one scrolling list. Not meant to be combined with `onEndReached`: a page
   * is finished by the user, not by scrolling.
   */
  rowsPerPage?: number;
  /** Highlights the row under the pointer, on web; a row with `onClick` also highlights while pressed. */
  hover?: boolean;
  /**
   * The row index, or indexes, to draw as selected. An index is a position in
   * `data`, not in the page shown, so it follows the order `data` is given in
   * (sort the rows before passing them). The row is marked selected for
   * assistive technology too.
   */
  selected?: number | number[];
  /**
   * Called with the row and its index in `data` when a row is pressed. Giving it
   * makes the rows pressable: a button on iOS and Android, where a cell then
   * should not hold a control of its own (the row is read as one element); a
   * focusable row on the web, which Enter presses.
   */
  onClick?: (row: any, index: number) => void;
  loading?: boolean;
  onEndReached?: () => void;
  onEndReachedThreshold?: number;
  /** Row height; follows `ThemeProvider`'s `density` unless set here. */
  density?: Density;
  sortColumn?: string;
  sortDirection?: "asc" | "desc";
  onSort?: (columnId: string, direction: "asc" | "desc") => void;
  onColumnReorder?: (newColumns: ColumnDefinition[]) => void;
  /** Shown centered when data is empty and not loading. */
  emptyMessage?: ReactNode;
  /** Drawn instead of `emptyMessage` when data is empty and not loading: an illustration, a call to action. */
  emptyState?: ReactNode;
  /** The frame, as `Table`'s: `"plain"` leaves out the outline and the rules between the columns, for a grid inside a card. */
  variant?: TableVariant;
  style?: ViewStyle;
  /**
   * One style for every row, or a function of the row (to dim a closed one,
   * tint a warned one) that returns a style, or several as an array.
   */
  rowStyle?:
    StyleProp<ViewStyle> | ((row: any, index: number) => StyleProp<ViewStyle>);
  headerStyle?: ViewStyle;
  /**
   * Draws the header row 32 px high instead of 48, for a dense grid inside a
   * card. Defaults to `false`.
   */
  compactHeader?: boolean;
  /**
   * Shades every second row. Defaults to `true`; `false` draws the rows on the plain surface, for a grid that
   * answers the pointer with its hover tint alone.
   */
  striped?: boolean;
  /**
   * The horizontal padding of the cells and of the header labels, in px, for a grid in a roomier card.
   * Defaults to 12.
   */
  cellPadding?: number;
  /**
   * The actions on a row, in a last column. Either icon buttons, as
   * `DataGridRowAction[]` (the column is as wide as the row with the most), or
   * any node (a delete button, a `Menu` behind a kebab): a node cannot be
   * measured, so the column is `rowActionsWidth` wide, and it shows only while
   * the pointer or the keyboard focus is in the row or a menu opened from it
   * is open, as `ListItem`'s `hoverActions` do (always on a touch screen).
   * Keep the function stable (`useCallback`).
   */
  rowActions?: (row: any, index: number) => DataGridRowAction[] | ReactNode;
  /**
   * When the row actions show: `"always"`, or `"hover"`, only while the
   * pointer is over the row or one of them has the focus (web; on a touch
   * screen they always show). Defaults to `"always"` for `DataGridRowAction[]`
   * and `"hover"` for a node.
   */
  revealRowActions?: "always" | "hover";
  /** Width of the `rowActions` column when they are nodes, in px. Defaults to 96 (two icon buttons). */
  rowActionsWidth?: number;
  /** Leaves out the header row: a list that is only its rows. Defaults to `false`. */
  hideHeader?: boolean;
  /**
   * A column of checkboxes in front of the columns, with one in the header
   * that ticks all the rows (`data`, not only the page shown) or clears them.
   * The grid does not keep the keys: `selected` is the rows ticked, by
   * `DataGridKey`, and `onChange` gets the new list. A ticked row is drawn
   * selected, as with `selected`.
   */
  selection?: DataGridSelection;
  /**
   * Drawn instead of the header row while at least one row is ticked in
   * `selection` (the count and the actions on the ticked rows), given their
   * keys. Without it the header stays.
   */
  bulkBar?: (keys: DataGridKey[]) => ReactNode;
  /**
   * Rows under a row: a chevron in its first column folds the node out,
   * drawn full width under it. Return `null` for a row with none (no
   * chevron). Draw rows that line up with the parent's columns with
   * `DataGridRowCells`. Keep the function stable (`useCallback`).
   */
  renderSubRows?: (row: any) => ReactNode;
  /**
   * The rows unfolded, by `DataGridKey`. Left out, the grid keeps them
   * itself (every row folded to start with) and `onExpandedChange` only
   * reports.
   */
  expanded?: DataGridKey[];
  onExpandedChange?: (keys: DataGridKey[]) => void;
  /**
   * With `renderSubRows`: sets the first header label in line with the text of its cells, after the chevron, in
   * place of over the chevron. Defaults to `false`.
   */
  headerAfterChevron?: boolean;
  /**
   * A handle column in front of the columns: a row is picked up (by mouse,
   * or a long press on touch) and dropped between the others, and
   * `onReorder` gets where it was and where it lands: move the row in
   * `data` as `splice` does (take it out of `from`, put it back at `to`).
   * The grid draws every row at once, so keep it to lists that are short (a
   * list of criteria, the stages of a pipeline); it is not combined with
   * `sections`. It brings its own `DragDropProvider` unless it is inside one.
   */
  reorderable?: boolean;
  onReorder?: (from: number, to: number) => void;
  /**
   * A row fixed under the rows, outside their scroll: the totals. Lay it out
   * with `DataGridRowCells` to line it up with the columns.
   */
  footerRow?: ReactNode;
  /**
   * Drawn after the last row, inside the scrolling list: it is reached by scrolling to the end, as the
   * line under an endless list that says how many rows are loaded. Unlike `footerRow` it is not fixed
   * under the rows.
   */
  listFooter?: ReactNode;
  /**
   * Draws a whole row instead of its cells, for the rows it returns a node
   * for: a note spanning the grid, a divider. `null` or `undefined` draws the
   * row as usual. Keep the function stable (`useCallback`).
   */
  renderRow?: (row: any, index: number) => ReactNode;
  /**
   * Fits the grid to its box: a column without `width` is at least 96 px
   * (unless its `minWidth` says), text cells are drawn compact
   * (`components.table.compactCellFontSize`) and cut with an ellipsis, and the
   * grid scrolls sideways only once the columns' minimums exceed the box.
   * Defaults to `false`: 150 px columns at `bodyMedium`.
   */
  fit?: boolean;
  testID?: string;
}

const isEmptyCell = (value: unknown) =>
  value === null || value === undefined || value === "" || value === false;

const NO_DATA: any[] = [];

type GridItem =
  | { section: DataGridSection; collapsed: boolean; key: string }
  | { row: any; index: number; stripe: boolean; key: string }
  | { subRowsOf: any; key: string };

const keyOf = (row: any, index: number): DataGridKey =>
  typeof row?.id === "string" || typeof row?.id === "number" ? row.id : index;

const isActionList = (value: unknown): value is DataGridRowAction[] =>
  Array.isArray(value) &&
  value.every(
    (action) =>
      !!action &&
      typeof action === "object" &&
      !React.isValidElement(action) &&
      "onPress" in action,
  );

const isNothing = (value: unknown) =>
  value === null || value === undefined || value === false;

/** What a row's cells line up with: the grid's columns and the extra ones around them. */
interface GridLayout {
  columns: ColumnDefinition[];
  flexMin: number;
  fit: boolean;
  dense: boolean;
  /** Width of the handle and checkbox columns in front of the columns. */
  leading: number;
  actionsWidth: number;
  /** The grid's `cellPadding`, when given. */
  cellPadding?: number;
}
const GridLayoutContext = createContext<GridLayout | null>(null);

// The handle column's width, and the checkbox column's (a 40 px box).
const HANDLE_WIDTH = 40;
// The header row of a `compactHeader` grid.
const HEADER_COMPACT = 32;
// The chevron of a row with sub rows, a small icon button, and the gap before the cell's content.
const EXPANDER_WIDTH = 36;
const SELECT_WIDTH = 48;

/** Filled icon buttons side by side need room between them. */
const useActionGap = () => {
  const { variant } = useDefaultProps<Partial<IconButtonProps>>(
    "IconButton",
    {},
  );
  return variant && variant !== "standard" ? 4 : 0;
};

const DataGrid = (rawProps: DataGridProps) => {
  const {
    data = NO_DATA,
    sections,
    columns,
    tableTitle,
    width,
    height,
    rowsPerPage,
    hover = false,
    selected,
    onClick,
    loading = false,
    onEndReached,
    onEndReachedThreshold = 0.5,
    density: densityProp,
    sortColumn,
    sortDirection,
    onSort,
    onColumnReorder,
    emptyMessage,
    emptyState,
    style,
    rowStyle,
    headerStyle,
    compactHeader = false,
    striped = true,
    cellPadding,
    variant,
    rowActions,
    revealRowActions,
    rowActionsWidth = 2 * ACTION_SIZE + 16,
    hideHeader = false,
    selection,
    bulkBar,
    renderSubRows,
    expanded,
    onExpandedChange,
    headerAfterChevron = false,
    reorderable: reorderableProp = false,
    onReorder,
    footerRow,
    listFooter,
    renderRow: renderWholeRow,
    fit = false,
    testID,
    textScale,
  } = useDefaultProps("DataGrid", rawProps);
  // Filled icon buttons side by side need room between them.
  const actionGap = useActionGap();
  const density = useDensity(densityProp);
  const { theme } = useTheme();
  // The user's order is kept as column ids and applied to the latest `columns`,
  // so an inline array (new identity every render, new `renderCell` closures)
  // keeps both the reorder and fresh cells. It resets only when the ids, or
  // their order, change (render-time adjustment).
  const idsKey = columns.map((c) => c.id).join("\u0000");
  const [order, setOrder] = useState(() => columns.map((c) => c.id));
  const [prevIdsKey, setPrevIdsKey] = useState(idsKey);
  if (prevIdsKey !== idsKey) {
    setPrevIdsKey(idsKey);
    setOrder(columns.map((c) => c.id));
  }
  const orderedColumns = useMemo(() => {
    const byId = new Map(columns.map((c) => [c.id, c]));
    return order.flatMap((id) => byId.get(id) ?? []);
  }, [columns, order]);
  const allRows = useMemo(
    () => (sections ? sections.flatMap((section) => section.data) : data),
    [sections, data],
  );
  // Icon buttons: as wide as the row with the most, 40 px a button, 8 px either
  // side. Nodes cannot be measured: `rowActionsWidth`.
  const actionsWidth = useMemo(() => {
    if (!rowActions) return 0;
    let most = 0;
    let node = false;
    allRows.forEach((row, index) => {
      const actions = rowActions(row, index);
      if (isActionList(actions)) most = Math.max(most, actions.length);
      else if (!isNothing(actions)) node = true;
    });
    return Math.max(
      most && most * ACTION_SIZE + (most - 1) * actionGap + 16,
      node ? rowActionsWidth : 0,
    );
  }, [allRows, rowActions, rowActionsWidth, actionGap]);
  // Grouped sections have no row order to move.
  const reorderable = reorderableProp && !sections;
  const selectable = !!selection;
  const leading =
    (reorderable ? HANDLE_WIDTH : 0) + (selectable ? SELECT_WIDTH : 0);
  // The grid is never narrower than its columns: past that it scrolls sideways.
  const flexMin = fit ? FIT_MIN : FLEX_MIN;
  const minWidth = gridMinWidth(
    orderedColumns,
    actionsWidth + leading,
    flexMin,
  );

  const paged = !sections && typeof rowsPerPage === "number" && rowsPerPage > 0;
  const perPage = paged ? Math.floor(rowsPerPage) || 1 : 0;
  const totalPages = paged ? Math.max(1, Math.ceil(data.length / perPage)) : 1;
  const [page, setPage] = useState(1);
  // Back to the first page when the grid is paged differently or holds other
  // rows. Compared by count, not by identity, like `Table`: an inline `data`
  // array is a new array every render.
  const [paging, setPaging] = useState({ rowsPerPage, rows: data.length });
  if (paging.rowsPerPage !== rowsPerPage || paging.rows !== data.length) {
    setPaging({ rowsPerPage, rows: data.length });
    setPage(1);
  }
  const current = Math.min(page, totalPages);
  const start = paged ? (current - 1) * perPage : 0;
  const rows = paged ? data.slice(start, start + perPage) : data;

  const [viewport, setViewport] = useState(0);
  const [collapsed, setCollapsed] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const toggleSection = useCallback(
    (key: string) =>
      setCollapsed((held) => {
        const next = new Set(held);
        if (!next.delete(key)) next.add(key);
        return next;
      }),
    [],
  );
  const [ownExpanded, setOwnExpanded] = useState<DataGridKey[]>([]);
  const unfolded = useMemo(
    () => new Set(expanded ?? ownExpanded),
    [expanded, ownExpanded],
  );
  // What the handlers below read, so they keep their identity (a row is
  // drawn again only when its own props change) while the keys change.
  const latest = useRef({ unfolded, selection });
  useEffect(() => {
    latest.current = { unfolded, selection };
  });
  const toggleExpanded = useCallback(
    (key: DataGridKey) => {
      const next = new Set(latest.current.unfolded);
      if (!next.delete(key)) next.add(key);
      if (expanded === undefined) setOwnExpanded([...next]);
      onExpandedChange?.([...next]);
    },
    [expanded, onExpandedChange],
  );
  const toggleSelected = useCallback((key: DataGridKey) => {
    const { selection: current } = latest.current;
    if (!current) return;
    current.onChange(
      current.selected.includes(key)
        ? current.selected.filter((k) => k !== key)
        : [...current.selected, key],
    );
  }, []);
  const withSubRows = useCallback(
    (list: GridItem[]) =>
      renderSubRows
        ? list.flatMap((item) =>
            "row" in item && unfolded.has(keyOf(item.row, item.index))
              ? [item, { subRowsOf: item.row, key: `sub:${item.key}` }]
              : [item],
          )
        : list,
    [renderSubRows, unfolded],
  );
  // One list of header rows and rows, so a single FlatList scrolls them all.
  const items = useMemo<GridItem[]>(() => {
    if (!sections)
      return withSubRows(
        rows.map((row, offset) => ({
          row,
          // The index in `data`, not in the page.
          index: start + offset,
          stripe: offset % 2 === 1,
          key: row.id?.toString() || (start + offset).toString(),
        })),
      );
    let index = 0;
    return sections.flatMap((section) => {
      const folded = collapsed.has(section.key);
      const first = index;
      index += section.data.length;
      return [
        { section, collapsed: folded, key: `section:${section.key}` },
        ...(folded
          ? []
          : withSubRows(
              section.data.map((row, offset) => ({
                row,
                index: first + offset,
                stripe: offset % 2 === 1,
                key: row.id?.toString() || `${section.key}:${offset}`,
              })),
            )),
      ];
    });
  }, [sections, collapsed, rows, start, withSubRows]);

  const selectedRows = useMemo(
    () => new Set(typeof selected === "number" ? [selected] : (selected ?? [])),
    [selected],
  );
  const ticked = useMemo(
    () => new Set(selection?.selected ?? []),
    [selection?.selected],
  );
  const allKeys = useMemo(
    () => allRows.map((row, index) => keyOf(row, index)),
    [allRows],
  );
  const tickedCount = allKeys.filter((key) => ticked.has(key)).length;

  // A row picked up and let go among the others: `index` is where it lands
  // with the dragged one taken out, which is its place in the new order.
  const zone = useId();
  const hasDragDrop = useHasDragDrop();
  const handleDrop = useCallback(
    (event: { active: { data?: unknown }; over: { index: number } | null }) => {
      if (!event.over || typeof event.active.data !== "number") return;
      const to = start + event.over.index;
      if (to !== event.active.data) onReorder?.(event.active.data, to);
    },
    [onReorder, start],
  );

  const handleSort = useCallback(
    (columnId: string) => {
      if (!onSort) return;
      const column = orderedColumns.find((c) => c.id === columnId);
      if (!column?.sortable) return;

      let nextDirection: "asc" | "desc" = "asc";
      if (sortColumn === columnId) {
        nextDirection = sortDirection === "asc" ? "desc" : "asc";
      }
      onSort(columnId, nextDirection);
    },
    [onSort, sortColumn, sortDirection, orderedColumns],
  );

  const moveColumn = (fromIndex: number, toIndex: number) => {
    if (!onColumnReorder) return;
    const newColumns = [...orderedColumns];
    const [removed] = newColumns.splice(fromIndex, 1);
    newColumns.splice(toIndex, 0, removed);
    setOrder(newColumns.map((c) => c.id));
    onColumnReorder(newColumns);
  };

  const headerHeight = compactHeader ? { height: HEADER_COMPACT } : undefined;
  const renderHeader = () => (
    <TableHead style={headerStyle}>
      <TableRow>
        {reorderable && (
          <TableHeaderCell width={HANDLE_WIDTH} style={headerHeight}>
            {""}
          </TableHeaderCell>
        )}
        {selectable && (
          <TableHeaderCell
            width={SELECT_WIDTH}
            align="center"
            style={headerHeight}
          >
            <View style={styles.checkbox}>
              <Checkbox
                accessibilityLabel="Select all"
                checked={allKeys.length > 0 && tickedCount === allKeys.length}
                indeterminate={tickedCount > 0 && tickedCount < allKeys.length}
                onValueChange={(on) => selection?.onChange(on ? allKeys : [])}
              />
            </View>
          </TableHeaderCell>
        )}
        {orderedColumns.map((column, index) => (
          <TableHeaderCell
            key={column.id}
            {...columnSize(column, flexMin)}
            align={column.align ?? column.alignment}
            padding={cellPadding}
            sortable={column.sortable}
            sortDirection={sortColumn === column.id ? sortDirection : null}
            onClick={() => handleSort(column.id)}
            onMoveLeft={
              onColumnReorder && index > 0
                ? () => moveColumn(index, index - 1)
                : undefined
            }
            onMoveRight={
              onColumnReorder && index < orderedColumns.length - 1
                ? () => moveColumn(index, index + 1)
                : undefined
            }
            inset={
              index === 0 && headerAfterChevron && renderSubRows
                ? EXPANDER_WIDTH
                : undefined
            }
            style={[
              index === orderedColumns.length - 1 && !actionsWidth
                ? { borderRightWidth: 0 }
                : null,
              headerHeight,
            ]}
          >
            {column.label}
          </TableHeaderCell>
        ))}
        {!!actionsWidth && (
          <TableHeaderCell
            width={actionsWidth}
            style={[styles.lastCell, headerHeight]}
          >
            {""}
          </TableHeaderCell>
        )}
      </TableRow>
    </TableHead>
  );

  // The bulk bar replaces the header row while something is ticked.
  const renderTop = () =>
    bulkBar && selection && selection.selected.length > 0 ? (
      <TableHead style={headerStyle}>
        <View style={styles.bulkBar}>{bulkBar(selection.selected)}</View>
      </TableHead>
    ) : hideHeader ? null : (
      renderHeader()
    );

  const stripeColor = theme.colors.surfaceVariant + "20";
  const renderItem = ({ item }: { item: GridItem }) =>
    "section" in item ? (
      <SectionHeader
        section={item.section}
        collapsed={item.collapsed}
        onToggle={toggleSection}
      />
    ) : "subRowsOf" in item ? (
      <View>{renderSubRows?.(item.subRowsOf)}</View>
    ) : (
      <DataGridRow
        item={item.row}
        index={item.index}
        striped={striped && item.stripe}
        stripeColor={stripeColor}
        selected={selectedRows.has(item.index)}
        columns={orderedColumns}
        dense={density === "dense"}
        hover={hover}
        onClick={onClick}
        rowStyle={rowStyle}
        rowActions={rowActions}
        actionsWidth={actionsWidth}
        reveal={revealRowActions}
        renderWholeRow={renderWholeRow}
        fit={fit}
        flexMin={flexMin}
        selectable={selectable}
        ticked={ticked.has(keyOf(item.row, item.index))}
        onToggleSelected={toggleSelected}
        renderSubRows={renderSubRows}
        unfolded={unfolded.has(keyOf(item.row, item.index))}
        onToggleExpanded={toggleExpanded}
        reorderable={reorderable}
        zone={zone}
        testID={testID}
      />
    );

  const renderFooter = () => {
    if (!loading && isNothing(listFooter)) return null;
    return (
      <>
        {loading && (
          <View style={styles.tfoot}>
            <ActivityIndicator color={theme.colors.primary} />
          </View>
        )}
        {!isNothing(listFooter) && listFooter}
      </>
    );
  };

  const layout = useMemo<GridLayout>(
    () => ({
      columns: orderedColumns,
      flexMin,
      fit,
      dense: density === "dense",
      leading,
      actionsWidth,
      cellPadding,
    }),
    [orderedColumns, flexMin, fit, density, leading, actionsWidth, cellPadding],
  );

  const list = (
    <FlatList
      // A new page starts at the top. Rows arriving in a grid mounted empty start a new list too: the
      // virtualized list kept the window of its empty first render, drew about ten rows and never
      // called onEndReached.
      key={`${current}:${data.length > 0 ? "rows" : "empty"}`}
      // No scrollbar, as in Table: on the web it takes width from the rows and not from the header above
      // them, and the columns would not line up.
      showsVerticalScrollIndicator={false}
      data={items}
      renderItem={renderItem}
      keyExtractor={(item) => item.key}
      onEndReached={onEndReached}
      onEndReachedThreshold={onEndReachedThreshold}
      // A reorderable grid draws all its rows: a row's place among the others is the order of the
      // rows that are drawn.
      {...(reorderable && {
        initialNumToRender: items.length,
        windowSize: Math.max(21, items.length),
        maxToRenderPerBatch: Math.max(10, items.length),
      })}
      ListFooterComponent={renderFooter}
      ListEmptyComponent={
        loading ? null : emptyState ? (
          <View style={styles.emptyContainer}>{emptyState}</View>
        ) : emptyMessage ? (
          <View style={styles.emptyContainer}>
            {typeof emptyMessage === "string" ? (
              <Text
                style={[
                  theme.typography.bodyMedium,
                  { color: theme.colors.onSurfaceVariant },
                ]}
              >
                {emptyMessage}
              </Text>
            ) : (
              emptyMessage
            )}
          </View>
        ) : null
      }
      contentContainerStyle={styles.listContent}
    />
  );

  const table = (
    <Table
      testID={testID}
      variant={variant}
      style={[
        // Without a height the grid fills its container; with one it is that tall.
        height === undefined && styles.grid,
        width !== undefined && { width },
        height !== undefined && { height },
        style,
      ]}
    >
      {!!tableTitle && (
        <View
          style={[
            styles.title,
            { borderBottomColor: theme.colors.outlineVariant },
          ]}
        >
          <Text
            accessibilityRole="header"
            style={[
              theme.typography.titleMedium,
              { color: theme.colors.onSurface },
            ]}
          >
            {tableTitle}
          </Text>
        </View>
      )}
      <ScrollView
        horizontal
        bounces={false}
        contentContainerStyle={styles.fill}
        onLayout={(event) => setViewport(event.nativeEvent.layout.width)}
        // A fitted grid that holds its columns has nothing to scroll sideways.
        scrollEnabled={fit && viewport > 0 ? minWidth > viewport : undefined}
      >
        <View
          style={[
            styles.fill,
            { minWidth },
            // As wide as the grid's box once it is known: left to the content, a long header or cell text
            // widened the row past the box and the grid scrolled with room to spare.
            viewport > 0 && { width: Math.max(viewport, minWidth) },
          ]}
        >
          {renderTop()}
          {reorderable ? (
            <Droppable
              id={zone}
              testID={testID && `${testID}-rows`}
              onDrop={handleDrop}
              style={styles.zone}
            >
              {list}
            </Droppable>
          ) : (
            list
          )}
          {!isNothing(footerRow) && (
            <View
              style={[
                styles.footerRow,
                { borderTopColor: theme.colors.outlineVariant },
              ]}
            >
              {footerRow}
            </View>
          )}
        </View>
      </ScrollView>
      {paged && data.length > 0 && (
        <View
          style={[
            styles.footer,
            { borderTopColor: theme.colors.outlineVariant },
          ]}
        >
          <Pagination
            activePage={current}
            totalPages={totalPages}
            onChange={setPage}
            size="sm"
          />
        </View>
      )}
    </Table>
  );

  return (
    <TextScaleProvider scale={textScale}>
      <GridLayoutContext.Provider value={layout}>
        {reorderable && !hasDragDrop ? (
          <DragDropProvider>{table}</DragDropProvider>
        ) : (
          table
        )}
      </GridLayoutContext.Provider>
    </TextScaleProvider>
  );
};

// What a column without a width gets at least: the width every column had before they shared the free width.
const FLEX_MIN = 150;
// The same in a `fit` grid, which gives its columns the box before scrolling.
const FIT_MIN = 96;
// An action button's box (IconButton "medium").
const ACTION_SIZE = 40;

// A column with a weight takes its share of the free width, whatever its `width` says.
const widthOf = (column: ColumnDefinition) =>
  column.flex ? undefined : column.width;

const columnSize = (column: ColumnDefinition, flexMin = FLEX_MIN) =>
  widthOf(column) === undefined
    ? { width: column.minWidth ?? flexMin, flex: column.flex || true }
    : { width: column.width, minWidth: column.minWidth };

const FLEX_ALIGN: Record<TableAlign, "flex-start" | "center" | "flex-end"> = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
};

// A weighted column takes its width from its weight alone, as its header does.
// The cell's own padding would add to its share and bring the body out of line
// with the header, so the padding goes round the content instead.
const weightedContent = (
  column: ColumnDefinition,
  fit: boolean,
  content: ReactNode,
  padding?: number,
) => {
  const align = column.align ?? column.alignment ?? "left";
  return (
    <View
      style={[
        styles.weightedPad,
        padding !== undefined && { paddingHorizontal: padding },
        { alignItems: FLEX_ALIGN[align] },
      ]}
    >
      <CellText
        align={align}
        textSize={fit ? "compact" : "regular"}
        textStyle={fit ? styles.clip : undefined}
      >
        {content}
      </CellText>
    </View>
  );
};

const percent = (width: CellWidth | undefined) =>
  typeof width === "string" ? parseFloat(width) / 100 : 0;

/**
 * The narrowest the grid can be with every column at its minimum. A
 * percentage column grows with the grid, so the rest must fit in what it
 * leaves: W - Σ p·W >= the others. A percentage column held at its
 * `minWidth` counts as fixed, which may hold another, hence the loop.
 * `flexMin` is what a column without a width counts as (150, 96 when `fit`).
 */
export const gridMinWidth = (
  columns: ColumnDefinition[],
  extra = 0,
  flexMin = FLEX_MIN,
): number => {
  const fixed = columns.reduce((sum, column) => {
    const width = widthOf(column);
    return typeof width === "string"
      ? sum
      : sum + (width ?? column.minWidth ?? flexMin);
  }, extra);
  let shares = columns.filter((column) => percent(widthOf(column)) > 0);
  let held = 0;
  for (;;) {
    const share = shares.reduce(
      (sum, column) => sum + percent(widthOf(column)),
      0,
    );
    if (share >= 1) return fixed + held;
    const width = (fixed + held) / (1 - share);
    const floored = shares.filter(
      (column) => percent(widthOf(column)) * width < (column.minWidth ?? 0),
    );
    if (floored.length === 0) return Math.ceil(width);
    held += floored.reduce((sum, column) => sum + (column.minWidth ?? 0), 0);
    shares = shares.filter((column) => !floored.includes(column));
  }
};

/** A section's header row: its title and `trailing`, pressed to fold or unfold its rows. */
const SectionHeader = React.memo(function SectionHeader({
  section,
  collapsed,
  onToggle,
}: {
  section: DataGridSection;
  collapsed: boolean;
  onToggle: (key: string) => void;
}) {
  const { theme } = useTheme();
  return (
    <View
      role="row"
      style={[
        styles.sectionRow,
        { borderBottomColor: theme.colors.outlineVariant },
      ]}
    >
      <Pressable
        role="button"
        onPress={() => onToggle(section.key)}
        {...a11yState("button", { expanded: !collapsed })}
        style={({ hovered, pressed, focused }: PressableState) => [
          styles.sectionButton,
          (hovered || pressed) && {
            backgroundColor: theme.colors.surfaceContainerHigh,
          },
          focusVisible(focused) && getFocusRing(theme),
        ]}
      >
        <Icons
          name={collapsed ? "chevron-right" : "chevron-down"}
          size={18}
          color={theme.colors.onSurfaceVariant}
        />
        {typeof section.title === "string" ? (
          <Text
            style={[
              theme.typography.labelLarge,
              { color: theme.colors.onSurfaceVariant },
            ]}
            numberOfLines={1}
          >
            {section.title}
          </Text>
        ) : (
          section.title
        )}
        {typeof section.trailing === "string" ||
        typeof section.trailing === "number" ? (
          <Text
            style={[
              theme.typography.bodySmall,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {section.trailing}
          </Text>
        ) : (
          section.trailing
        )}
      </Pressable>
    </View>
  );
});

export interface DataGridRowCellsProps {
  /** What each column shows, by column id: a text, a number or any node. A column left out stays empty. */
  cells: Record<string, ReactNode>;
  /** What the row shows in the grid's actions column, at its end: a button of its own, as a parent row's `rowActions`. Left out, the column stays empty. */
  actions?: ReactNode;
  onClick?: () => void;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * A row whose cells sit in the grid's columns, whatever their widths and order
 * and the handle, checkbox and action columns around them: what a
 * `renderSubRows` returns to line the child rows up with their parent, and
 * what a `footerRow` is made of. Only inside a `DataGrid`.
 */
export const DataGridRowCells = ({
  cells,
  actions,
  onClick,
  style,
  testID,
}: DataGridRowCellsProps) => {
  const grid = useContext(GridLayoutContext);
  if (!grid) throw new Error("DataGridRowCells must be inside a DataGrid.");
  const { columns, flexMin, fit, dense, leading, actionsWidth, cellPadding } =
    grid;
  return (
    <TableRow
      onClick={onClick}
      testID={testID}
      style={[style, { minHeight: dense ? 40 : 56 }]}
    >
      {leading > 0 && <TableCell width={leading}>{null}</TableCell>}
      {columns.map((column, colIndex) => (
        <TableCell
          key={column.id}
          {...columnSize(column, flexMin)}
          align={column.align ?? column.alignment}
          textSize={fit ? "compact" : "regular"}
          textStyle={fit ? styles.clip : undefined}
          style={[
            colIndex === columns.length - 1 && !actionsWidth
              ? { borderRightWidth: 0 }
              : {},
            { paddingVertical: dense ? 4 : 12 },
            cellPadding !== undefined && { paddingHorizontal: cellPadding },
            !!column.flex && styles.weightedCell,
            fit && styles.clipCell,
          ]}
        >
          {column.flex
            ? weightedContent(column, fit, cells[column.id], cellPadding)
            : cells[column.id]}
        </TableCell>
      ))}
      {!!actionsWidth && (
        <TableCell
          width={actionsWidth}
          align="right"
          style={[
            styles.lastCell,
            actions ? { paddingVertical: 0, paddingHorizontal: 8 } : null,
          ]}
        >
          {actions ? <View style={styles.actions}>{actions}</View> : null}
        </TableCell>
      )}
    </TableRow>
  );
};

interface DataGridRowProps {
  item: any;
  index: number;
  striped: boolean;
  stripeColor: string;
  selected: boolean;
  columns: ColumnDefinition[];
  dense: boolean;
  hover?: boolean;
  onClick?: DataGridProps["onClick"];
  rowStyle?: DataGridProps["rowStyle"];
  rowActions?: DataGridProps["rowActions"];
  actionsWidth: number;
  reveal?: DataGridProps["revealRowActions"];
  renderWholeRow?: DataGridProps["renderRow"];
  fit: boolean;
  flexMin: number;
  selectable: boolean;
  ticked: boolean;
  onToggleSelected: (key: DataGridKey) => void;
  renderSubRows?: DataGridProps["renderSubRows"];
  unfolded: boolean;
  onToggleExpanded: (key: DataGridKey) => void;
  reorderable: boolean;
  /** The grid's drop zone: it scopes a row's drag id, which is unique per provider, not per grid. */
  zone: string;
  testID?: string;
}

/**
 * One row, drawn again only when one of its props changes: a screen that
 * re-renders around the grid (a keystroke in a search box, a counter) no
 * longer redraws every row with the same data. It skips only while `columns`,
 * `onClick` and a function `rowStyle` keep their identity (`useMemo`,
 * `useCallback` in the app); a sort still redraws the rows that moved.
 */
const DataGridRow = React.memo(function DataGridRow({
  item,
  index,
  striped,
  stripeColor,
  selected,
  columns,
  dense,
  hover,
  onClick,
  rowStyle,
  rowActions,
  actionsWidth,
  reveal,
  renderWholeRow,
  fit,
  flexMin,
  selectable,
  ticked,
  onToggleSelected,
  renderSubRows,
  unfolded,
  onToggleExpanded,
  reorderable,
  zone,
  testID,
}: DataGridRowProps) {
  const { theme } = useTheme();
  const cellPadding = useContext(GridLayoutContext)?.cellPadding;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const actionGap = useActionGap();
  const actions = rowActions?.(item, index);
  // Icon buttons keep their own reveal; any other node reveals like `ListItem`'s hover actions.
  const buttons = isActionList(actions);
  const revealOnHover = (reveal ?? (buttons ? "always" : "hover")) === "hover";
  const hoverNode = !buttons && !isNothing(actions) && revealOnHover;
  const { shown: nodeShown, hold, hoverProps } = useHoverReveal(hoverNode);
  const whole = renderWholeRow?.(item, index);
  if (whole !== null && whole !== undefined) return <>{whole}</>;
  const web = Platform.OS === "web";
  const shown = buttons
    ? !(revealOnHover && web) || hovered || focused
    : !hoverNode || nodeShown;
  const key = keyOf(item, index);
  const sub = renderSubRows?.(item);
  const expandable = !isNothing(sub);
  const row = (
    <TableRow
      hover={hover}
      selected={selected || ticked}
      onClick={onClick ? () => onClick(item, index) : undefined}
      onHoverChange={buttons && revealOnHover && web ? setHovered : undefined}
      style={[
        typeof rowStyle === "function" ? rowStyle(item, index) : rowStyle,
        // A minimum: a cell of two lines (a name and a chip) grows its row instead of spilling out.
        { minHeight: dense ? 40 : 56 },
      ]}
    >
      {reorderable && (
        <TableCell
          width={HANDLE_WIDTH}
          align="center"
          style={[
            styles.leadingCell,
            striped && { backgroundColor: stripeColor },
          ]}
        >
          <Icons
            name="drag-vertical"
            size={20}
            color={theme.colors.onSurfaceVariant}
          />
        </TableCell>
      )}
      {selectable && (
        <TableCell
          width={SELECT_WIDTH}
          align="center"
          style={[
            styles.leadingCell,
            striped && { backgroundColor: stripeColor },
          ]}
        >
          <View style={styles.checkbox}>
            <Checkbox
              accessibilityLabel="Select row"
              checked={ticked}
              onValueChange={() => onToggleSelected(key)}
            />
          </View>
        </TableCell>
      )}
      {columns.map((column, colIndex) => {
        const content = column.renderCell ? (
          <CellContent
            column={column}
            item={item}
            value={item[column.id]}
            compact={fit}
            // A sort moves rows to new indexes; a renderCell that declares one
            // or two parameters cannot read the index, and keeps what it drew.
            // Any other (three, or none as with rest parameters) gets it.
            index={skipsIndex(column.renderCell) ? undefined : index}
          />
        ) : isEmptyCell(item[column.id]) ? (
          column.fallback
        ) : (
          item[column.id]
        );
        const weighted = !!column.flex;
        return (
          <TableCell
            key={`${item.id ?? index}-${column.id}`}
            {...columnSize(column, flexMin)}
            align={column.align ?? column.alignment}
            textSize={fit ? "compact" : "regular"}
            textStyle={fit ? styles.clip : undefined}
            style={[
              colIndex === columns.length - 1 && !actionsWidth
                ? { borderRightWidth: 0 }
                : {},
              { paddingVertical: dense ? 4 : 12 },
              cellPadding !== undefined && { paddingHorizontal: cellPadding },
              weighted && styles.weightedCell,
              // The stripe is drawn on the cells, not the row: a row's own
              // background (selected, hovered, `rowStyle`) would otherwise be
              // painted over by it.
              striped && { backgroundColor: stripeColor },
              // A cell holds its content: text ends in an ellipsis, a node is clipped.
              fit && styles.clipCell,
            ]}
          >
            {colIndex === 0 && expandable ? (
              <View
                style={[
                  styles.expandCell,
                  weighted && styles.weightedExpand,
                  weighted &&
                    cellPadding !== undefined && {
                      paddingHorizontal: cellPadding,
                    },
                ]}
              >
                <IconButton
                  icon={unfolded ? "chevron-down" : "chevron-right"}
                  size="small"
                  variant="standard"
                  accessibilityLabel={unfolded ? "Collapse" : "Expand"}
                  onClick={() => onToggleExpanded(key)}
                />
                <View style={styles.expandBody}>
                  <CellText
                    align={column.align ?? column.alignment}
                    textSize={fit ? "compact" : "regular"}
                    textStyle={fit ? styles.clip : undefined}
                  >
                    {content}
                  </CellText>
                </View>
              </View>
            ) : weighted ? (
              weightedContent(column, fit, content, cellPadding)
            ) : (
              content
            )}
          </TableCell>
        );
      })}
      {!!actionsWidth && (
        <TableCell
          width={actionsWidth}
          align="right"
          style={[
            styles.lastCell,
            { paddingVertical: 0, paddingHorizontal: 8 },
            striped && { backgroundColor: stripeColor },
          ]}
        >
          {buttons ? (
            <View
              style={[
                styles.actions,
                { gap: actionGap, opacity: shown ? 1 : 0 },
              ]}
              onFocus={
                revealOnHover && web ? () => setFocused(true) : undefined
              }
              onBlur={
                revealOnHover && web ? () => setFocused(false) : undefined
              }
            >
              {actions.map((action) => (
                <IconButton
                  key={action.label}
                  icon={action.icon}
                  accessibilityLabel={action.label}
                  title={action.label}
                  disabled={action.disabled}
                  onClick={action.onPress}
                  testID={action.testID}
                />
              ))}
            </View>
          ) : (
            // Kept in place while hidden, so showing it never moves the row.
            <HoldOpenContext.Provider value={hold}>
              <View style={[styles.actions, { opacity: shown ? 1 : 0 }]}>
                {actions}
              </View>
            </HoldOpenContext.Provider>
          )}
        </TableCell>
      )}
    </TableRow>
  );
  const placed = hoverProps ? <View {...hoverProps}>{row}</View> : row;
  return reorderable ? (
    <Draggable
      id={`${zone}:${key}`}
      data={index}
      testID={testID && `${testID}-row-${key}`}
    >
      {placed}
    </Draggable>
  ) : (
    placed
  );
});

const skipsIndex = (render: (...args: never[]) => unknown) =>
  render.length === 1 || render.length === 2;

/**
 * What a custom cell (`renderCell`) shows, memoised on its own: a row that only moved (a sort) is
 * drawn again for its new index and stripe, its custom cells are not. `index`
 * is left out only for a renderCell that declares one or two parameters.
 */
const CellContent = React.memo(function CellContent({
  column,
  item,
  value,
  index,
  compact,
}: {
  column: ColumnDefinition;
  item: any;
  value: unknown;
  index: number | undefined;
  compact: boolean;
}) {
  return (
    <CellText
      align={column.align ?? column.alignment}
      textSize={compact ? "compact" : "regular"}
      textStyle={compact ? styles.clip : undefined}
    >
      {column.renderCell?.(value, item, index as number)}
    </CellText>
  );
});

const styles = StyleSheet.create({
  // The columns span the grid when they fit, and scroll sideways when they do not.
  fill: { flexGrow: 1 },
  // The grid fills its container, so the FlatList inside it can scroll.
  grid: { flex: 1 },
  title: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "flex-end",
  },
  tfoot: {
    paddingVertical: 16,
    alignItems: "center",
  },
  emptyContainer: {
    paddingVertical: 24,
    alignItems: "center",
  },
  listContent: {
    flexGrow: 1,
  },
  lastCell: { borderRightWidth: 0 },
  // The handle and checkbox columns: the control is centred, with no padding of its own.
  leadingCell: { paddingHorizontal: 0, paddingVertical: 0 },
  // Checkbox draws 8 px above and below its 40 px box: pulled back, a dense row stays 40 high.
  checkbox: { marginVertical: -8 },
  bulkBar: {
    minHeight: 48,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 12,
  },
  expandCell: { flexDirection: "row", alignItems: "center", gap: 4 },
  expandBody: { flexShrink: 1, minWidth: 0 },
  // The drop zone around the rows: it keeps the list's own growing and scrolling.
  zone: { flexGrow: 1, flexShrink: 1 },
  footerRow: { borderTopWidth: 1 },
  // A fitted cell's text: never wider than the cell, so the ellipsis shows.
  clip: { maxWidth: "100%" },
  clipCell: { overflow: "hidden" },
  weightedCell: { paddingHorizontal: 0 },
  weightedExpand: { paddingHorizontal: 12 },
  weightedPad: { alignSelf: "stretch", paddingHorizontal: 12, minWidth: 0 },
  actions: { flexDirection: "row", justifyContent: "flex-end" },
  sectionRow: {
    borderBottomWidth: 1,
    paddingHorizontal: 4,
    paddingVertical: 4,
    flexDirection: "row",
  },
  sectionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
  },
});

export default DataGrid;
