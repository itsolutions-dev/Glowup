import { useCallback, useId, useMemo, type ReactNode } from "react";
import { StyleSheet, Text, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Chip from "./Chip";
import {
  DragDropProvider,
  Draggable,
  Droppable,
  useDragScroll,
  useHasDragDrop,
  type DragEndEvent,
} from "./DragDrop";
import ScrollArea from "./ScrollArea";
import { readableColor } from "polished";
import { tintOf } from "./internal/tintOf";
import type { ThemeColor } from "./internal/themeColor";

export interface KanbanColumn {
  /** What `columnOf` returns for the items in it. */
  key: string;
  title: string;
  /** A small chip at the right of the head: the stage's probability. */
  caption?: string;
  /**
   * Totals of the column under its head, pre-formatted by the caller. A figure
   * with `emphasis` is the one that matters: its value in the primary colour.
   */
  figures?: { label: string; value: string; emphasis?: boolean }[];
  /** The head's tint: a theme colour token or a colour string. Defaults to `secondary`. */
  color?: ThemeColor;
  /** Drawn in the list of the column while it has no cards: «no opportunities in this stage». */
  empty?: ReactNode;
}

export interface KanbanBoardProps<T> {
  columns: KanbanColumn[];
  items: T[];
  /** The key of the column an item is in. An item in no column is not drawn. */
  columnOf: (item: T) => string;
  renderCard: (item: T) => ReactNode;
  /**
   * An item was let go over a column. `index` is where it lands among that
   * column's items with the dragged one taken out: remove it from where it
   * was and insert it there (and set its column). Not called for a drop that
   * leaves it where it is.
   */
  onMove: (item: T, column: string, index: number) => void;
  /**
   * An item's identity, for the drag. Without it an item is identified by its
   * index in `items`, so keep that order stable while a card is held.
   */
  itemKey?: (item: T, index: number) => string | number;
  /** Width of a column, in px. Defaults to 288. */
  columnWidth?: number;
  /**
   * How a column's head is filled: `"tonal"` (the default) is the soft tint of its colour with its text on it, `"solid"`
   * the colour itself with the text that reads on it (a heat scale from cool to hot over the stages).
   */
  headVariant?: "tonal" | "solid";
  style?: ViewStyle;
  testID?: string;
}

interface Entry<T> {
  item: T;
  /** The index in `items`: what a drag carries. */
  index: number;
  key: string | number;
}

/**
 * Columns of cards that move between them: a pipeline's stages. Each column
 * has a head (the count, the name, a caption), its totals, and a list that
 * scrolls inside it while the board scrolls sideways. A card is picked up by
 * mouse or a long press and dropped on a column; `onMove` says where it landed.
 * It brings its own `DragDropProvider` unless it is inside one.
 */
const KanbanBoard = <T,>({
  columns,
  items,
  columnOf,
  renderCard,
  onMove,
  itemKey,
  columnWidth = 288,
  headVariant = "tonal",
  style,
  testID,
}: KanbanBoardProps<T>) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const zone = useId();
  const hasDragDrop = useHasDragDrop();

  const entries = useMemo(() => {
    const byColumn = new Map<string, Entry<T>[]>(
      columns.map((column) => [column.key, []]),
    );
    items.forEach((item, index) =>
      byColumn
        .get(columnOf(item))
        ?.push({ item, index, key: itemKey ? itemKey(item, index) : index }),
    );
    return byColumn;
  }, [columns, items, columnOf, itemKey]);

  const drop = useCallback(
    (column: string, event: DragEndEvent) => {
      const at = event.active.data;
      if (!event.over || typeof at !== "number") return;
      const item = items[at];
      if (item === undefined) return;
      const list = entries.get(column) ?? [];
      // Same column, same place: nothing moved.
      if (list.findIndex((entry) => entry.index === at) === event.over.index)
        return;
      onMove(item, column, event.over.index);
    },
    [entries, items, onMove],
  );

  const board = (
    <ScrollArea
      orientation="horizontal"
      style={[styles.board, style]}
      contentContainerStyle={styles.columns}
      testID={testID}
    >
      {columns.map((column) => (
        <KanbanColumnView
          key={column.key}
          column={column}
          entries={entries.get(column.key) ?? []}
          zone={zone}
          width={columnWidth}
          headVariant={headVariant}
          renderCard={renderCard}
          onDrop={drop}
          testID={testID && `${testID}-column-${column.key}`}
        />
      ))}
    </ScrollArea>
  );
  return hasDragDrop ? board : <DragDropProvider>{board}</DragDropProvider>;
};

interface KanbanColumnViewProps<T> {
  column: KanbanColumn;
  entries: Entry<T>[];
  zone: string;
  width: number;
  headVariant: "tonal" | "solid";
  renderCard: (item: T) => ReactNode;
  onDrop: (column: string, event: DragEndEvent) => void;
  testID?: string;
}

const KanbanColumnView = <T,>({
  column,
  entries,
  zone,
  width,
  headVariant,
  renderCard,
  onDrop,
  testID,
}: KanbanColumnViewProps<T>) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const scroll = useDragScroll();
  const soft = tintOf(theme, column.color ?? "secondary");
  const tint =
    headVariant === "solid"
      ? { background: soft.accent, foreground: readableColor(soft.accent) }
      : soft;

  return (
    <View
      style={[
        styles.column,
        { width, backgroundColor: theme.colors.surfaceContainerLow },
      ]}
      testID={testID}
    >
      <View style={styles.headFrame}>
        <View
          style={[styles.head, { backgroundColor: tint.background }]}
          testID={testID && `${testID}-head`}
        >
          <View
            style={[styles.count, { backgroundColor: theme.colors.surface }]}
            testID={testID && `${testID}-count`}
          >
            <Text
              style={[
                theme.typography.titleLarge,
                {
                  color:
                    headVariant === "solid" ? soft.accent : tint.foreground,
                },
              ]}
            >
              {entries.length}
            </Text>
          </View>
          <Text
            numberOfLines={1}
            style={[
              theme.typography.titleMedium,
              styles.title,
              { color: tint.foreground },
            ]}
          >
            {column.title}
          </Text>
          {column.caption !== undefined && (
            <Chip size="small" label={column.caption} />
          )}
        </View>
      </View>
      {column.figures && column.figures.length > 0 && (
        <View style={styles.figures}>
          {column.figures.map((figure) => (
            <View key={figure.label}>
              <Text
                style={[
                  theme.typography.labelSmall,
                  styles.figureLabel,
                  { color: theme.colors.onSurfaceVariant },
                ]}
              >
                {figure.label}
              </Text>
              <Text
                style={[
                  theme.typography.titleSmall,
                  {
                    color: figure.emphasis
                      ? theme.colors.primary
                      : theme.colors.onSurfaceVariant,
                  },
                ]}
              >
                {figure.value}
              </Text>
            </View>
          ))}
        </View>
      )}
      <ScrollArea
        {...scroll}
        style={styles.body}
        contentContainerStyle={styles.bodyContent}
        testID={testID && `${testID}-scroll`}
      >
        <Droppable
          id={`${zone}:${column.key}`}
          data={column.key}
          onDrop={(event) => onDrop(column.key, event)}
          style={styles.cards}
          testID={testID && `${testID}-cards`}
        >
          {entries.length === 0 && column.empty}
          {entries.map((entry) => (
            <Draggable
              key={entry.key}
              id={`${zone}:${entry.key}`}
              data={entry.index}
              testID={testID && `${testID}-card-${entry.key}`}
            >
              {renderCard(entry.item)}
            </Draggable>
          ))}
        </Droppable>
      </ScrollArea>
    </View>
  );
};

export default KanbanBoard;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    board: { flex: 1, minHeight: 0 },
    columns: { gap: theme.spacing.m, flexGrow: 1 },
    column: {
      borderRadius: theme.shape.large,
      overflow: "hidden",
    },
    // The head sits inset in the column, a pill of its own.
    headFrame: { padding: theme.spacing.xs },
    head: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
      padding: theme.spacing.s,
      borderRadius: theme.shape.extraLarge,
    },
    count: {
      minWidth: theme.spacing.xl + theme.spacing.m,
      paddingHorizontal: theme.spacing.s,
      borderRadius: theme.shape.extraLarge,
      alignItems: "center",
      justifyContent: "center",
    },
    title: { flex: 1, minWidth: 0 },
    figureLabel: { textTransform: "uppercase", letterSpacing: 0.6 },
    figures: {
      flexDirection: "row",
      gap: theme.spacing.m,
      paddingHorizontal: theme.spacing.m,
      paddingVertical: theme.spacing.s,
    },
    body: { flex: 1, minHeight: 0 },
    bodyContent: { flexGrow: 1 },
    cards: {
      flexGrow: 1,
      gap: theme.spacing.s,
      padding: theme.spacing.s,
      // An empty column is still somewhere to drop.
      minHeight: theme.spacing.xl * 2,
    },
  });
