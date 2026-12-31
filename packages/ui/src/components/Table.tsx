import React, { ReactNode } from "react";
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  StyleProp,
  ViewStyle,
  TextStyle,
  DimensionValue,
  Platform,
  type AccessibilityActionEvent,
  type AccessibilityActionInfo,
} from "react-native";
import Icons from "./Glyph";
import Pagination, { type PaginationLabels } from "./Pagination";
import { useTheme, getFocusRing } from "../providers/ThemeProvider";
import { PressableState } from "./types";
import { a11yState } from "./internal/a11yState";
import {
  isEmptyCell,
  usePagedRows,
  useSelectedRows,
} from "./internal/tableRows";

// Table: pass `columns` and `data` and it draws the whole table (title, header,
// rows, empty state, paging). Pass the primitives below as `children` instead
// and it is only their container, for a table whose rows the caller lays out
// itself. They carry the table/row/columnheader/cell roles, so a screen reader
// on web can navigate them as a table; DataGrid is assembled from them.

/** Horizontal alignment of a column's content: numbers read best on the right. */
export type TableAlign = "left" | "center" | "right";

/** One column of a data driven `Table`. */
export interface TableColumn {
  /** The key of the field of each `data` row this column shows. */
  id: string;
  /** The header: text, or any node. */
  label: ReactNode;
  /** Horizontal alignment of the header and the cells. Defaults to `"left"`. */
  alignment?: TableAlign;
  /**
   * Drawn in a cell whose value is empty: `null`, `undefined`, `""` or `false`.
   * `0` is a value, not an empty one. Without it an empty cell stays empty.
   */
  fallback?: ReactNode;
  /**
   * Fixed width in px. Without it the column shares the free width of the table
   * with the other such columns, and is never narrower than 120 px.
   */
  width?: number;
}

const rowKey = (row: Record<string, unknown>, index: number) =>
  typeof row.id === "string" || typeof row.id === "number"
    ? `id:${row.id}`
    : index;

/** A row of a data driven `Table`: its cells by column `id`. Text and numbers are drawn in the theme's type, any other node as given. */
export type TableRowData = Record<string, string | number | ReactNode>;

/** The words a `Table` or a `DataGrid` says itself. Defaults are English: pass translations. */
export interface TableLabels {
  /** A header's sort button; `{{column}}` is replaced by the column's label. Defaults to `"Sort by {{column}}"`. */
  sort?: string;
  /** Moves a column one place to the left. Defaults to `"Move {{column}} left"`. */
  moveLeft?: string;
  /** Moves a column one place to the right. Defaults to `"Move {{column}} right"`. */
  moveRight?: string;
  /** What stands for `{{column}}` when the column's label is not text. Defaults to `"column"`. */
  column?: string;
  /** The words of the pager under the rows. */
  pagination?: PaginationLabels;
}

export interface TableProps {
  /**
   * The primitives (`TableHead`, `TableRow`, `TableCell`, ...), when you lay the
   * rows out yourself. Ignored when `columns` is given.
   */
  children?: ReactNode;
  /** A heading drawn above the header row; also the table's accessible name. */
  tableTitle?: string;
  /** Width of the table. Without it the table fills its container. */
  width?: DimensionValue;
  /**
   * Height of the table. With it the rows scroll vertically under a header that
   * stays in place; without it the table is as tall as its rows.
   */
  height?: DimensionValue;
  style?: StyleProp<ViewStyle>;
  /**
   * The columns. Giving them makes the table data driven: it draws `data`
   * itself. When they add up to more than `width` the table scrolls sideways.
   */
  columns?: TableColumn[];
  /** The rows, as `{ [column id]: cell }`. Data driven only. */
  data?: TableRowData[];
  /**
   * Rows per page. A number slices `data` into pages and shows a `Pagination`
   * under the table (hidden while there is no data); the page goes back to the
   * first when `rowsPerPage` or the number of rows changes. Left out, `0` or
   * `Infinity`, every row is drawn in one page.
   */
  rowsPerPage?: number;
  /** Highlights the row under the pointer, on web; a row with `onClick` also highlights while pressed. */
  hover?: boolean;
  /**
   * The row index, or indexes, to draw as selected. An index is a position in
   * `data`, not in the page shown. The row is marked selected for assistive
   * technology too.
   */
  selected?: number | number[];
  /** Shown under the header when `data` is empty. Defaults to `"No data"`. */
  emptyMessage?: ReactNode;
  /**
   * Called with the row and its index in `data` when a row is pressed. Giving it
   * makes the rows pressable, with the button role.
   */
  onClick?: (row: TableRowData, index: number) => void;
  /** The words the table says itself, for an interface not in English. Here only `pagination` is used. */
  labels?: TableLabels;
  testID?: string;
}

// Width a column without one never goes below, and the primitives' default.
const FLEX_MIN_WIDTH = 120;
const CELL_WIDTH = 150;

const NO_ROWS: TableRowData[] = [];

const Table = ({ children, columns, ...rest }: TableProps) => {
  if (columns) return <DataTable columns={columns} {...rest} />;
  return <TableFrame {...rest}>{children}</TableFrame>;
};

/** The bordered box of a table, named by its title, which it draws on top. */
const TableFrame = ({
  tableTitle,
  width,
  height,
  style,
  testID,
  children,
}: Pick<
  TableProps,
  "tableTitle" | "width" | "height" | "style" | "testID" | "children"
>) => {
  const { theme } = useTheme();
  return (
    <View
      role="table"
      aria-label={tableTitle}
      testID={testID}
      style={[
        styles.table,
        {
          backgroundColor: theme.colors.surface,
          borderColor: theme.colors.outlineVariant,
        },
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
      {children}
    </View>
  );
};

const DataTable = ({
  tableTitle,
  width,
  height,
  style,
  columns = [],
  data = NO_ROWS,
  rowsPerPage,
  hover = false,
  selected,
  emptyMessage = "No data",
  onClick,
  labels,
  testID,
}: TableProps) => {
  const { theme } = useTheme();
  const { paged, current, totalPages, start, rows, setPage } = usePagedRows(
    data,
    rowsPerPage,
  );
  const selectedRows = useSelectedRows(selected);
  const minWidth = columns.reduce(
    (sum, column) => sum + (column.width ?? FLEX_MIN_WIDTH),
    0,
  );
  const scrolls = height !== undefined;

  // The cell props a column gives its header and its cells alike, so the two
  // line up; the last column has no border on its right edge.
  const cellProps = (column: TableColumn, index: number) => ({
    align: column.alignment,
    width: column.width ?? FLEX_MIN_WIDTH,
    flex: column.width === undefined,
    style:
      index === columns.length - 1
        ? [styles.dataCell, styles.lastCell]
        : styles.dataCell,
  });

  const body =
    rows.length === 0 ? (
      <View style={styles.empty}>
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
    ) : (
      rows.map((row, offset) => {
        const index = start + offset;
        return (
          <TableRow
            // By id when the row has one, so its local state follows it through a
            // sort or a filter; by position otherwise.
            key={rowKey(row, index)}
            hover={hover}
            selected={selectedRows.has(index)}
            onClick={onClick ? () => onClick(row, index) : undefined}
            style={[
              styles.dataRow,
              offset === rows.length - 1 && styles.lastRow,
            ]}
          >
            {columns.map((column, c) => (
              <TableCell key={column.id} {...cellProps(column, c)}>
                {isEmptyCell(row[column.id]) ? column.fallback : row[column.id]}
              </TableCell>
            ))}
          </TableRow>
        );
      })
    );

  return (
    <TableFrame
      tableTitle={tableTitle}
      width={width}
      height={height}
      style={style}
      testID={testID}
    >
      <ScrollView
        horizontal
        nestedScrollEnabled
        style={scrolls ? styles.fill : undefined}
        contentContainerStyle={styles.grow}
      >
        <View style={[styles.grow, { minWidth }]}>
          <TableHead>
            <TableRow>
              {columns.map((column, c) => (
                <TableHeaderCell
                  key={column.id}
                  {...cellProps(column, c)}
                  style={c === columns.length - 1 ? styles.lastCell : undefined}
                >
                  {column.label}
                </TableHeaderCell>
              ))}
            </TableRow>
          </TableHead>
          {scrolls ? (
            // No scrollbar: on web it would take width from the rows and not
            // from the header above them, and the columns would not line up.
            <ScrollView
              nestedScrollEnabled
              showsVerticalScrollIndicator={false}
              style={styles.fill}
              role="rowgroup"
            >
              {body}
            </ScrollView>
          ) : (
            <View role="rowgroup">{body}</View>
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
            labels={labels?.pagination}
          />
        </View>
      )}
    </TableFrame>
  );
};

export interface TableHeadProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}
export const TableHead = ({ children, style, testID }: TableHeadProps) => {
  const { theme } = useTheme();
  return (
    <View
      role="rowgroup"
      testID={testID}
      style={[
        styles.thead,
        {
          backgroundColor: theme.colors.surfaceContainerLow,
          borderBottomColor: theme.colors.outlineVariant,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

export interface TableRowProps {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Makes the row pressable. It then takes the button role, so give it a cell that says what it does. */
  onClick?: () => void;
  /**
   * Highlights the row under the pointer, on web. A row with `onClick` also
   * highlights while it is pressed, `hover` or not.
   */
  hover?: boolean;
  /** Draws the row highlighted and marks it selected for assistive technology. */
  selected?: boolean;
  /** Called with `true` when the pointer enters the row and `false` when it leaves (web). */
  onHoverChange?: (hovered: boolean) => void;
  /**
   * What a screen reader can do on the row besides pressing it, on iOS and
   * Android. A row with `onClick` is read there as one element, so the buttons
   * in its cells are out of reach: offer them here.
   */
  accessibilityActions?: AccessibilityActionInfo[];
  /** Called with the action of `accessibilityActions` the user picked. */
  onAccessibilityAction?: (event: AccessibilityActionEvent) => void;
  testID?: string;
}
export const TableRow = ({
  children,
  style,
  onClick,
  hover = false,
  selected = false,
  onHoverChange,
  accessibilityActions,
  onAccessibilityAction,
  testID,
}: TableRowProps) => {
  const { theme } = useTheme();
  const base = [
    styles.tr,
    { borderBottomColor: theme.colors.outlineVariant },
    selected && { backgroundColor: theme.colors.secondaryContainer },
  ];

  if (!onClick && !hover && !onHoverChange) {
    return (
      <View
        role="row"
        testID={testID}
        {...a11yState("row", selected ? { selected } : undefined)}
        style={[base, style]}
      >
        {children}
      </View>
    );
  }

  // On the web a clickable row stays a row (focusable, Enter presses it): a
  // button may not hold the buttons in its cells. iOS and Android have no
  // rows, so there it is a button.
  const role = onClick && Platform.OS !== "web" ? "button" : "row";
  // On the web a press inside a portal a cell opened (a dialog) bubbles up the
  // React tree to the row: only a press on the row's own elements presses it.
  const onPress =
    onClick &&
    ((event: { target?: unknown; currentTarget?: unknown }) => {
      const row = event.currentTarget as
        { contains?: (node: unknown) => boolean } | undefined;
      if (Platform.OS === "web" && row?.contains && !row.contains(event.target))
        return;
      onClick();
    });
  return (
    <Pressable
      role={role}
      onPress={onPress}
      onHoverIn={onHoverChange && (() => onHoverChange(true))}
      onHoverOut={onHoverChange && (() => onHoverChange(false))}
      testID={testID}
      // A row that only highlights is not a control: no tab stop, and no
      // grouping of the controls in its cells into one element.
      focusable={!!onClick}
      accessible={!!onClick}
      accessibilityActions={accessibilityActions}
      onAccessibilityAction={onAccessibilityAction}
      {...a11yState(role, { selected })}
      style={({ hovered, pressed }: PressableState) => [
        base,
        // react-native-web gives every Pressable the hand cursor.
        !onClick && styles.plainRow,
        !selected &&
          ((onClick && pressed) || (hover && hovered)) && {
            backgroundColor: pressed
              ? theme.colors.surfaceContainerHighest
              : theme.colors.surfaceContainerHigh,
          },
        style,
      ]}
    >
      {children}
    </Pressable>
  );
};

const FLEX: Record<TableAlign, "flex-start" | "center" | "flex-end"> = {
  left: "flex-start",
  center: "center",
  right: "flex-end",
};

/** A cell's width: pixels, or a share of the row as a percentage (`"30%"`). */
export type CellWidth = number | `${number}%`;

/**
 * A cell's size: `width` px; a percentage of the row, never below `minWidth`;
 * or with `flex` a share of the row's free width that is never below
 * `minWidth`, else `width`.
 */
const cellSize = (
  width: CellWidth | undefined,
  flex: boolean | undefined,
  minWidth: number | undefined,
) =>
  typeof width === "string"
    ? { width, minWidth }
    : flex
      ? { flex: 1, minWidth: minWidth ?? width ?? CELL_WIDTH }
      : { width: width || CELL_WIDTH };

export interface TableHeaderCellProps {
  children: ReactNode;
  align?: TableAlign;
  style?: StyleProp<ViewStyle>;
  /**
   * Width in px, or a percentage of the row (`"30%"`). Defaults to 150. With
   * `flex`, the narrowest the cell gets (unless `minWidth` says).
   */
  width?: CellWidth;
  /** Shares the row's free width with the other `flex` cells instead of having a fixed `width`. */
  flex?: boolean;
  /** The narrowest a `flex` cell, or one with a percentage `width`, gets, in px. */
  minWidth?: number;
  /** Called when a `sortable` header is pressed. */
  onClick?: () => void;
  sortable?: boolean;
  sortDirection?: "asc" | "desc" | null;
  onMoveLeft?: () => void;
  onMoveRight?: () => void;
  /** The names of the sort and reorder buttons, for an interface not in English. */
  labels?: TableLabels;
  testID?: string;
}
export const TableHeaderCell = ({
  children,
  align = "left",
  style,
  width,
  flex,
  minWidth,
  onClick,
  sortable,
  sortDirection,
  onMoveLeft,
  onMoveRight,
  labels,
  testID,
}: TableHeaderCellProps) => {
  const { theme } = useTheme();
  const interactive = !!onClick && !!sortable;
  const contentStyle = {
    justifyContent: FLEX[align],
    // Room for the reorder arrows only when they are there, so a
    // right-aligned header lines up with its cells.
    paddingRight: onMoveLeft || onMoveRight ? 40 : 12,
  };
  const content = (
    <>
      {/* Text on one line, cut with an ellipsis: the header is one row high. Any other node is drawn as it
          is, outside a Text (a Text nested in another ignores its own numberOfLines). */}
      {typeof children === "string" || typeof children === "number" ? (
        <Text
          numberOfLines={1}
          style={[
            styles.thText,
            // The palette's font; the weight stays the header's own.
            {
              color: theme.colors.onSurface,
              fontFamily: theme.typography.labelLarge.fontFamily,
            },
          ]}
        >
          {children}
        </Text>
      ) : (
        children
      )}
      {sortable && (
        <View style={styles.sortIconContainer}>
          {sortDirection ? (
            <Icons
              name={sortDirection === "asc" ? "chevron-up" : "chevron-down"}
              size={18}
              color={theme.colors.primary}
            />
          ) : (
            // Sortable, not sorted yet: visible at a glance, not only once pressed.
            <Icons
              name="unfold-more-horizontal"
              size={18}
              color={theme.colors.onSurfaceVariant}
            />
          )}
        </View>
      )}
    </>
  );
  const name =
    typeof children === "string" ? children : (labels?.column ?? "column");
  // A function, or a `$&` in the column's label would be read as a pattern.
  const named = (label: string) => label.replace("{{column}}", () => name);
  return (
    <View
      role="columnheader"
      testID={testID}
      {...((sortable
        ? {
            "aria-sort": sortDirection
              ? sortDirection === "asc"
                ? "ascending"
                : "descending"
              : "none",
          }
        : null) as object)}
      style={[
        styles.th,
        cellSize(width, flex, minWidth),
        { borderRightColor: theme.colors.outlineVariant },
        style,
      ]}
    >
      {interactive ? (
        <Pressable
          onPress={onClick}
          accessibilityRole="button"
          accessibilityLabel={named(labels?.sort ?? "Sort by {{column}}")}
          style={({ hovered, pressed }: PressableState) => [
            styles.thContent,
            contentStyle,
            (hovered || pressed) && getFocusRing(theme),
            (hovered || pressed) && {
              backgroundColor: theme.colors.surfaceContainerHigh,
            },
          ]}
        >
          {content}
        </Pressable>
      ) : (
        // Not a disabled Pressable: that marks every header aria-disabled.
        <View style={[styles.thContent, contentStyle]}>{content}</View>
      )}

      <View style={styles.reorderContainer}>
        {onMoveLeft && (
          <Pressable
            onPress={onMoveLeft}
            accessibilityRole="button"
            accessibilityLabel={named(
              labels?.moveLeft ?? "Move {{column}} left",
            )}
            style={styles.reorderButton}
          >
            <Icons
              name="chevron-left"
              size={14}
              color={theme.colors.onSurfaceVariant}
            />
          </Pressable>
        )}
        {onMoveRight && (
          <Pressable
            onPress={onMoveRight}
            accessibilityRole="button"
            accessibilityLabel={named(
              labels?.moveRight ?? "Move {{column}} right",
            )}
            style={styles.reorderButton}
          >
            <Icons
              name="chevron-right"
              size={14}
              color={theme.colors.onSurfaceVariant}
            />
          </Pressable>
        )}
      </View>
    </View>
  );
};

export interface TableCellProps {
  children: ReactNode;
  align?: TableAlign;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  /**
   * Width in px, or a percentage of the row (`"30%"`). Defaults to 150. With
   * `flex`, the narrowest the cell gets (unless `minWidth` says).
   */
  width?: CellWidth;
  /** Shares the row's free width with the other `flex` cells instead of having a fixed `width`. */
  flex?: boolean;
  /** The narrowest a `flex` cell, or one with a percentage `width`, gets, in px. */
  minWidth?: number;
  testID?: string;
}
export const TableCell = ({
  children,
  align = "left",
  style,
  textStyle,
  width,
  flex,
  minWidth,
  testID,
}: TableCellProps) => {
  const { theme } = useTheme();
  return (
    <View
      role="cell"
      testID={testID}
      style={[
        styles.td,
        cellSize(width, flex, minWidth),
        {
          borderRightColor: theme.colors.outlineVariant,
          alignItems: FLEX[align],
        },
        style,
      ]}
    >
      <CellText align={align} textStyle={textStyle}>
        {children}
      </CellText>
    </View>
  );
};

/**
 * A cell's content: text and numbers in the table's type on one line, any
 * other node as it is. DataGrid draws its custom cells through it too.
 */
export const CellText = ({
  children,
  align = "left",
  textStyle,
}: {
  children?: React.ReactNode;
  align?: TableCellProps["align"];
  textStyle?: TableCellProps["textStyle"];
}) => {
  const { theme } = useTheme();
  return typeof children === "string" || typeof children === "number" ? (
    <Text
      style={[
        { color: theme.colors.onSurface },
        theme.typography.bodyMedium,
        { textAlign: align },
        textStyle,
      ]}
      numberOfLines={1}
    >
      {children}
    </Text>
  ) : (
    <>{children}</>
  );
};

const styles = StyleSheet.create({
  table: {
    borderRadius: 12,
    borderWidth: 1,
    overflow: "hidden",
  },
  title: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  fill: { flex: 1 },
  grow: { flexGrow: 1 },
  thead: {
    borderBottomWidth: 1,
    zIndex: 10,
  },
  tr: {
    flexDirection: "row",
    borderBottomWidth: 1,
  },
  plainRow: { cursor: "auto" },
  dataRow: {
    minHeight: 52,
  },
  dataCell: {
    paddingVertical: 12,
  },
  lastRow: {
    borderBottomWidth: 0,
  },
  lastCell: {
    borderRightWidth: 0,
  },
  empty: {
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  footer: {
    borderTopWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    alignItems: "flex-end",
  },
  th: {
    height: 48,
    borderRightWidth: 1,
    justifyContent: "center",
  },
  thContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    paddingLeft: 12,
    paddingRight: 40,
  },
  thText: {
    fontWeight: "700",
    flexShrink: 1,
  },
  td: {
    paddingHorizontal: 12,
    borderRightWidth: 1,
    justifyContent: "center",
  },
  sortIconContainer: {
    marginLeft: 4,
  },
  reorderContainer: {
    position: "absolute",
    right: 0,
    top: 0,
    bottom: 0,
    flexDirection: "row",
    alignItems: "center",
    paddingRight: 4,
  },
  reorderButton: {
    padding: 2,
  },
});

export default Table;
