import { useCallback, useMemo, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type DimensionValue,
  type ViewStyle,
} from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import DataGrid, {
  type ColumnDefinition,
  type DataGridKey,
  type DataGridProps,
} from "./DataGrid";
import Icons from "./Glyph";
import { a11yState } from "./internal/a11yState";

export interface TreeGridCell {
  /** The key of the row, as `getKey` reads it. */
  row: DataGridKey;
  /** The id of the column. */
  column: string;
}

/** A `DataGrid` column, with the choice of leaving its cells out of the selection. */
export interface TreeGridColumn extends ColumnDefinition {
  /** `false`: the cells of this column are plain content, not buttons, even with `onSelectCell`. Defaults to `true`. */
  selectable?: boolean;
}

export interface TreeGridProps<T> {
  /** The roots. Their descendants come from `getChildren`. */
  rows: T[];
  /**
   * The grid's columns, as `DataGrid`'s. The first one carries the tree: the
   * indent, the chevron that folds a row, then its own cell. `renderCell`
   * receives the row itself (`T`), not a copy.
   */
  columns: TreeGridColumn[];
  /** The rows under a row; an empty list or `undefined` makes it a leaf. */
  getChildren: (row: T) => T[] | undefined;
  /** The rows unfolded, by key. */
  expanded: DataGridKey[];
  onExpandedChange: (keys: DataGridKey[]) => void;
  /** A row's identity. Defaults to its `id`. */
  getKey?: (row: T) => DataGridKey;
  /** The cell drawn selected: any column but the first. */
  selectedCell?: TreeGridCell | null;
  /** Makes the cells after the first pressable. */
  onSelectCell?: (cell: TreeGridCell) => void;
  /** The indent of each level, in px. Defaults to 24. */
  indent?: number;
  /** Draws the chevron on a leaf too (a closed one, not pressable), so every name starts at the same place. */
  chevronOnLeaves?: boolean;
  /**
   * The horizontal padding of a selectable cell, in px (default 8). Given, the cell also stretches over its
   * column, less a 4 px margin: the 12 px a weighted column pads its content with are taken back, so the
   * content gets the width.
   */
  cellPadding?: number;
  density?: DataGridProps["density"];
  /** `plain`: the grid as the content of a card, with no frame and no line between columns. */
  variant?: DataGridProps["variant"];
  /** A 32 px header row. */
  compactHeader?: boolean;
  headerStyle?: ViewStyle;
  /** One style for every row, or a function of the row (a tint on the root). */
  rowStyle?: ViewStyle | ((row: T, depth: number) => ViewStyle | undefined);
  height?: DimensionValue;
  /** A row under the rows, outside their scroll: the totals. Lay it out with `DataGridRowCells`. */
  footerRow?: ReactNode;
  style?: ViewStyle;
  testID?: string;
}

interface Entry<T> {
  id: string;
  row: T;
  depth: number;
  expandable: boolean;
  open: boolean;
}

const CHEVRON = 24;
// What a weighted column of `DataGrid` pads its cells with, on each side.
const COLUMN_PADDING = 12;

const isNothing = (value: unknown) =>
  value === null || value === undefined || value === "" || value === false;

/**
 * A `DataGrid` whose rows nest: each level is indented in the first column,
 * with a chevron that folds the rows under it, and the other columns keep
 * their widths all the way down, so the figures of a parent and its children
 * line up (a forecast by company, branch, team and person). A cell can be
 * selected. The unfolded rows are the caller's: `expanded` and
 * `onExpandedChange`.
 */
const TreeGrid = <T,>({
  rows,
  columns,
  getChildren,
  expanded,
  onExpandedChange,
  getKey = (row) => (row as { id: DataGridKey }).id,
  selectedCell,
  onSelectCell,
  indent,
  chevronOnLeaves,
  cellPadding,
  density,
  variant,
  compactHeader,
  headerStyle,
  rowStyle,
  height,
  footerRow,
  style,
  testID,
}: TreeGridProps<T>) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const step = indent ?? theme.spacing.l;

  const flat = useMemo(() => {
    const open = new Set(expanded);
    const out: Entry<T>[] = [];
    const visit = (list: T[], depth: number) => {
      for (const row of list) {
        const key = getKey(row);
        const children = getChildren(row);
        const expandable = !!children && children.length > 0;
        const isOpen = expandable && open.has(key);
        out.push({ id: String(key), row, depth, expandable, open: isOpen });
        if (isOpen) visit(children, depth + 1);
      }
    };
    visit(rows, 0);
    return out;
    // `getKey` and `getChildren` are read as given: a caller passing new ones
    // each render pays a rebuild, not a wrong tree.
  }, [rows, expanded, getKey, getChildren]);

  // One function for `DataGrid`'s memoised rows, for as long as the caller's does not change.
  const gridRowStyle = useMemo(
    () =>
      typeof rowStyle === "function"
        ? (entry: Entry<T>) => rowStyle(entry.row, entry.depth)
        : rowStyle,
    [rowStyle],
  );

  const toggle = useCallback(
    (key: DataGridKey) =>
      onExpandedChange(
        expanded.includes(key)
          ? expanded.filter((k) => k !== key)
          : [...expanded, key],
      ),
    [expanded, onExpandedChange],
  );

  const gridColumns = useMemo<ColumnDefinition[]>(
    () =>
      columns.map((column, position) => ({
        ...column,
        renderCell: (_value: unknown, entry: Entry<T>, index: number) => {
          const value = (entry.row as Record<string, unknown>)[column.id];
          const body = column.renderCell
            ? column.renderCell(value, entry.row, index)
            : isNothing(value)
              ? column.fallback
              : (value as ReactNode);
          const text =
            typeof body === "string" || typeof body === "number" ? (
              <Text
                numberOfLines={1}
                style={[
                  theme.typography.bodyMedium,
                  {
                    color: theme.colors.onSurface,
                    textAlign: column.align ?? column.alignment,
                  },
                ]}
              >
                {body}
              </Text>
            ) : (
              body
            );

          if (position === 0) {
            const key = getKey(entry.row);
            return (
              <View style={[styles.first, { paddingLeft: entry.depth * step }]}>
                {entry.expandable ? (
                  <Pressable
                    accessibilityRole="button"
                    {...a11yState("button", { expanded: entry.open })}
                    hitSlop={theme.spacing.xs}
                    onPress={() => toggle(key)}
                    style={styles.chevron}
                    testID={testID && `${testID}-toggle-${entry.id}`}
                  >
                    <Icons
                      name={entry.open ? "chevron-down" : "chevron-right"}
                      size={20}
                      color={theme.colors.onSurfaceVariant}
                    />
                  </Pressable>
                ) : (
                  <View
                    style={styles.chevron}
                    testID={
                      chevronOnLeaves && testID
                        ? `${testID}-leaf-${entry.id}`
                        : undefined
                    }
                  >
                    {chevronOnLeaves && (
                      <Icons
                        name="chevron-right"
                        size={20}
                        color={theme.colors.onSurfaceVariant}
                      />
                    )}
                  </View>
                )}
                <View style={styles.label}>{text}</View>
              </View>
            );
          }

          if ((!onSelectCell && !selectedCell) || column.selectable === false)
            return text;
          const picked =
            selectedCell?.row === getKey(entry.row) &&
            selectedCell.column === column.id;
          return (
            <Pressable
              accessibilityRole="button"
              {...a11yState("button", { selected: picked })}
              disabled={!onSelectCell}
              onPress={() =>
                onSelectCell?.({ row: getKey(entry.row), column: column.id })
              }
              style={[
                styles.cell,
                cellPadding !== undefined && {
                  alignSelf: "stretch",
                  paddingHorizontal: cellPadding,
                  marginHorizontal: theme.spacing.xs - COLUMN_PADDING,
                },
                picked && {
                  backgroundColor: theme.colors.secondaryContainer,
                },
              ]}
              testID={testID && `${testID}-cell-${entry.id}-${column.id}`}
            >
              {text}
            </Pressable>
          );
        },
      })),
    [
      columns,
      theme,
      styles,
      step,
      chevronOnLeaves,
      cellPadding,
      getKey,
      toggle,
      selectedCell,
      onSelectCell,
      testID,
    ],
  );

  return (
    <DataGrid
      data={flat}
      columns={gridColumns}
      density={density}
      variant={variant}
      compactHeader={compactHeader}
      headerStyle={headerStyle}
      rowStyle={gridRowStyle}
      height={height}
      footerRow={footerRow}
      style={style}
      testID={testID}
    />
  );
};

export default TreeGrid;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    first: { flexDirection: "row", alignItems: "center" },
    chevron: {
      width: CHEVRON,
      height: CHEVRON,
      alignItems: "center",
      justifyContent: "center",
    },
    label: { flex: 1, minWidth: 0 },
    cell: {
      borderRadius: theme.shape.small,
      paddingHorizontal: theme.spacing.s,
      paddingVertical: theme.spacing.xs,
    },
  });
