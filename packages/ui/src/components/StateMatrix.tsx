import { useCallback, useMemo, useState, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type DimensionValue,
  type ViewStyle,
} from "react-native";
import { rgba } from "polished";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Icons from "./Glyph";
import ScrollArea from "./ScrollArea";
import { a11yState } from "./internal/a11yState";
import { tintOf } from "./internal/tintOf";
import { resolveColor, type ThemeColor } from "./internal/themeColor";
import type { MaterialCommunityIconsGlyphs } from "./types";

export interface StateMatrixState {
  /** What `value` returns for a cell in this state. */
  key: string;
  /** The cell's tint: a theme colour token or a colour string. */
  color: ThemeColor;
  /**
   * `soft` only: the colour the cell is filled with, as given (a colour with its own alpha, say) instead of 14% of
   * `color`.
   */
  fill?: ThemeColor;
  /** Drawn in the cell; a state without one is a plain tinted cell. */
  icon?: MaterialCommunityIconsGlyphs;
  /** The state's name: the legend's text and the cell's accessible name. */
  label: string;
}

export interface StateMatrixColumn {
  key: string;
  label: ReactNode;
  /** A second, smaller line under the label. */
  caption?: ReactNode;
}

export interface StateMatrixRow {
  key: string;
  label: ReactNode;
  /** After the label, smaller: a count. */
  caption?: ReactNode;
  /** At the end of the key cell (or of a group's header): a badge, a warning. */
  trailing?: ReactNode;
  /** `warning` tints the row; `muted` dims it (a permission that is obsolete). */
  emphasis?: "warning" | "muted";
  /** Makes the row a group: a header that folds the rows under it. */
  children?: StateMatrixRow[];
}

export interface StateMatrixProps {
  rows: StateMatrixRow[];
  columns: StateMatrixColumn[];
  states: StateMatrixState[];
  /** The `key` of the state a cell is in (a row and a column, by key). Anything else draws an empty cell. */
  value: (row: string, column: string) => string | null | undefined;
  /** Makes the cells pressable; it gets the row's and the column's key. */
  onCell?: (row: string, column: string) => void;
  /** A cell nobody can change: drawn with a lock instead of its state, and not pressable. */
  locked?: (row: string, column: string) => boolean;
  /** A cell drawn as it is but not pressable (no lock): a row that is obsolete. */
  inert?: (row: string, column: string) => boolean;
  /** A line under a cell's icon: the date of a consent. */
  detail?: (row: string, column: string) => ReactNode;
  /** Columns drawn dimmed, by key. */
  dimColumns?: string[];
  /** Draws the states (and the lock, with `lockedLabel`) as a key, above or below the matrix. */
  legend?: "top" | "bottom";
  /** The lock's name in the legend. */
  lockedLabel?: string;
  /** The corner over the key column. */
  keyHeader?: ReactNode;
  /**
   * `"soft"` is a roomy grid for a dialog: no line under the header, the column names in small spaced
   * capitals, 40 px cells with a 12 px corner and 8 px between them, their icon in the state's own colour.
   * `"compact"` is a dense page grid: 30 px cells with a 6 px corner and 12 px between them, each filled
   * with 14% of its state's colour (or the state's `fill`), a hairline under every row and a rule at the
   * start of its key, the column names in the medium label, the groups in small spaced capitals with room
   * above, a warned row tinted lightly, and the legend's swatches bare. Defaults to `"default"`.
   */
  variant?: "default" | "soft" | "compact";
  /** Width of the key column. Defaults to `"32%"`. */
  keyWidth?: DimensionValue;
  /** The groups unfolded, by key. Left out, the matrix keeps them itself, all unfolded to start with. */
  expanded?: string[];
  onExpandedChange?: (keys: string[]) => void;
  /** Fixed height: the header stays and the rows scroll. Without it the matrix is as tall as its rows. */
  height?: DimensionValue;
  style?: ViewStyle;
  testID?: string;
}

const CELL = 36;
const SOFT_CELL = 40;
const COMPACT_CELL = 30;
/** How much of the warning colour a warned compact row is tinted with. */
const WARNED_TINT = 0.08;
/** How much of its colour a soft cell carries as its fill. */
const SOFT_TINT = 0.14;
const COLUMN_MIN = 72;

const textOf = (node: ReactNode, fallback: string) =>
  typeof node === "string" || typeof node === "number"
    ? String(node)
    : fallback;

const groupKeys = (rows: StateMatrixRow[]): string[] =>
  rows.flatMap((row) => (row.children ? [row.key] : []));

/**
 * A grid of rows by columns whose cells are in one of a few states: the
 * permissions of each role, the consents of a person by channel and purpose.
 * The header stays while the rows scroll, rows can be groups that fold, a
 * cell can be locked, a column dimmed. It draws no wording of its own: the
 * state names, the legend and every label come from props.
 */
const StateMatrix = ({
  rows,
  columns,
  states,
  value,
  onCell,
  locked,
  inert,
  detail,
  dimColumns,
  legend,
  lockedLabel,
  keyHeader,
  variant = "default",
  keyWidth = "32%",
  expanded,
  onExpandedChange,
  height,
  style,
  testID,
}: StateMatrixProps) => {
  const { theme } = useTheme();
  const soft = variant === "soft";
  const compact = variant === "compact";
  const tinted = soft || compact;
  const styles = useMemo(
    () => makeStyles(theme, soft, compact),
    [theme, soft, compact],
  );
  const [own, setOwn] = useState(() => groupKeys(rows));
  const unfolded = expanded ?? own;

  const toggle = useCallback(
    (key: string) => {
      const next = unfolded.includes(key)
        ? unfolded.filter((k) => k !== key)
        : [...unfolded, key];
      if (expanded === undefined) setOwn(next);
      onExpandedChange?.(next);
    },
    [unfolded, expanded, onExpandedChange],
  );

  const byKey = useMemo(
    () => new Map(states.map((state) => [state.key, state])),
    [states],
  );
  const dimmed = useMemo(() => new Set(dimColumns), [dimColumns]);

  const header = (
    <View
      style={[
        styles.line,
        !soft && styles.headerLine,
        compact && styles.headerCompact,
        { borderBottomColor: theme.colors.outlineVariant },
      ]}
    >
      <View style={[styles.key, { width: keyWidth }]}>
        {typeof keyHeader === "string" ? (
          <Text
            style={[
              theme.typography.labelMedium,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {keyHeader}
          </Text>
        ) : (
          keyHeader
        )}
      </View>
      <View style={styles.cells}>
        {columns.map((column) => (
          <View
            key={column.key}
            style={[
              styles.column,
              compact && styles.columnCompact,
              dimmed.has(column.key) && styles.dim,
            ]}
            testID={testID && `${testID}-column-${column.key}`}
          >
            <Text
              numberOfLines={1}
              style={[
                soft
                  ? theme.typography.labelSmall
                  : compact
                    ? theme.typography.labelMedium
                    : theme.typography.labelLarge,
                soft ? styles.capitals : undefined,
                {
                  color: tinted
                    ? theme.colors.onSurfaceVariant
                    : theme.colors.onSurface,
                },
              ]}
            >
              {column.label}
            </Text>
            {column.caption !== undefined && (
              <Text
                numberOfLines={1}
                style={[
                  soft ? styles.softCaption : theme.typography.labelSmall,
                  {
                    color: soft
                      ? theme.colors.outline
                      : theme.colors.onSurfaceVariant,
                  },
                ]}
              >
                {column.caption}
              </Text>
            )}
          </View>
        ))}
      </View>
    </View>
  );

  const cell = (row: StateMatrixRow, column: StateMatrixColumn) => {
    const isLocked = locked?.(row.key, column.key) ?? false;
    const isInert = inert?.(row.key, column.key) ?? false;
    const state = byKey.get(value(row.key, column.key) ?? "");
    const tint = state && tintOf(theme, state.color);
    const extra = isLocked ? undefined : detail?.(row.key, column.key);
    const name = `${textOf(row.label, row.key)}, ${textOf(column.label, column.key)}${
      isLocked
        ? lockedLabel
          ? `: ${lockedLabel}`
          : ""
        : state
          ? `: ${state.label}`
          : ""
    }`;
    const body = (
      <>
        {isLocked ? (
          <Icons
            name="lock-outline"
            size={18}
            color={theme.colors.onSurfaceVariant}
          />
        ) : (
          state?.icon && (
            <Icons
              name={state.icon}
              size={18}
              color={tinted ? tint?.accent : tint?.foreground}
            />
          )
        )}
        {extra !== undefined &&
          extra !== null &&
          (typeof extra === "string" || typeof extra === "number" ? (
            <Text
              style={[
                theme.typography.labelSmall,
                {
                  color: soft
                    ? theme.colors.outline
                    : (tint?.foreground ?? theme.colors.onSurfaceVariant),
                },
              ]}
            >
              {extra}
            </Text>
          ) : (
            extra
          ))}
      </>
    );
    const look = [
      styles.cell,
      {
        backgroundColor: isLocked
          ? theme.colors.surfaceContainerHigh
          : tinted && tint
            ? state?.fill
              ? (resolveColor(theme, state.fill) ?? state.fill)
              : rgba(tint.accent, SOFT_TINT)
            : (tint?.background ?? theme.colors.surfaceContainerLow),
      },
    ];
    const id = testID && `${testID}-cell-${row.key}-${column.key}`;
    return (
      <View
        key={column.key}
        style={[
          styles.slot,
          compact && styles.slotCompact,
          dimmed.has(column.key) && styles.dim,
        ]}
      >
        {onCell && !isLocked && !isInert ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={name}
            onPress={() => onCell(row.key, column.key)}
            style={look}
            testID={id}
          >
            {body}
          </Pressable>
        ) : (
          <View accessibilityLabel={name} style={look} testID={id}>
            {body}
          </View>
        )}
      </View>
    );
  };

  const line = (row: StateMatrixRow): ReactNode => {
    if (row.children) {
      const open = unfolded.includes(row.key);
      return (
        <View key={row.key}>
          <Pressable
            accessibilityRole="button"
            {...a11yState("button", { expanded: open })}
            onPress={() => toggle(row.key)}
            style={[styles.group, compact && styles.groupCompact]}
            testID={testID && `${testID}-group-${row.key}`}
          >
            <Icons
              name={open ? "chevron-down" : "chevron-right"}
              size={compact ? 16 : 20}
              color={theme.colors.onSurfaceVariant}
            />
            <Text
              style={[
                compact
                  ? theme.typography.labelSmall
                  : theme.typography.labelMedium,
                compact && styles.capitals,
                { color: theme.colors.onSurfaceVariant },
              ]}
            >
              {row.label}
            </Text>
            {row.caption !== undefined && (
              <Text
                style={[
                  theme.typography.bodySmall,
                  { color: theme.colors.onSurfaceVariant },
                ]}
              >
                {row.caption}
              </Text>
            )}
            {row.trailing}
          </Pressable>
          {open && row.children.map(line)}
        </View>
      );
    }
    return (
      <View
        key={row.key}
        style={[
          styles.line,
          compact && styles.lineCompact,
          row.emphasis === "warning" && {
            backgroundColor: compact
              ? rgba(theme.colors.warning, WARNED_TINT)
              : theme.colors.warningContainer,
          },
          row.emphasis === "muted" && styles.dim,
        ]}
        testID={testID && `${testID}-row-${row.key}`}
      >
        <View
          style={[
            styles.key,
            styles.keyRow,
            compact && styles.keyCompact,
            { width: keyWidth },
          ]}
        >
          {typeof row.label === "string" ? (
            <Text
              numberOfLines={1}
              style={[
                theme.typography.bodyMedium,
                styles.label,
                { color: theme.colors.onSurface },
              ]}
            >
              {row.label}
            </Text>
          ) : (
            <View style={styles.label}>{row.label}</View>
          )}
          {row.trailing}
        </View>
        <View style={styles.cells}>
          {columns.map((column) => cell(row, column))}
        </View>
      </View>
    );
  };

  const legendView = legend && (
    <StateMatrixLegend
      variant={variant}
      states={states}
      lockedLabel={lockedLabel}
      testID={testID && `${testID}-legend`}
    />
  );

  return (
    <View style={[styles.matrix, { height }, style]} testID={testID}>
      {legend === "top" && legendView}
      {header}
      <ScrollArea style={styles.body}>{rows.map(line)}</ScrollArea>
      {legend === "bottom" && legendView}
    </View>
  );
};

export default StateMatrix;

export interface StateMatrixLegendProps {
  states: StateMatrixState[];
  /** The lock's name; without it the lock is not in the key. */
  lockedLabel?: string;
  /**
   * `"soft"` sets each state as its bare icon in the state's colour and a small label, as the soft matrix's cells
   * draw it; `"compact"` sets each as a bare square in its 14% tint, with no icon.
   */
  variant?: "default" | "soft" | "compact";
  /** Style for the row, for a key that sits somewhere of its own (the foot of a dialog). */
  style?: ViewStyle;
  testID?: string;
}

/**
 * The key of a `StateMatrix` on its own: a swatch and the name of each state, and of the lock. For a
 * place the matrix's `legend` does not reach, such as a dialog's foot beside its button.
 */
export const StateMatrixLegend = ({
  states,
  lockedLabel,
  variant = "default",
  style,
  testID,
}: StateMatrixLegendProps) => {
  const { theme } = useTheme();
  const soft = variant === "soft";
  const compact = variant === "compact";
  const styles = useMemo(
    () => makeStyles(theme, soft, compact),
    [theme, soft, compact],
  );
  const text = [
    soft ? theme.typography.labelSmall : theme.typography.bodySmall,
    { color: theme.colors.onSurfaceVariant },
  ];
  // The soft key is the bare icon; the default one sits it on a small tinted square.
  const mark = (
    icon: MaterialCommunityIconsGlyphs | undefined,
    background: string,
    foreground: string,
  ) =>
    soft ? (
      icon && <Icons name={icon} size={14} color={foreground} />
    ) : compact ? (
      <View style={[styles.swatch, { backgroundColor: background }]} />
    ) : (
      <View style={[styles.swatch, { backgroundColor: background }]}>
        {icon && <Icons name={icon} size={12} color={foreground} />}
      </View>
    );
  return (
    <View style={[styles.legend, style]} testID={testID}>
      {states.map((state) => {
        const tint = tintOf(theme, state.color);
        return (
          <View key={state.key} style={styles.legendItem}>
            {mark(
              state.icon,
              compact ? rgba(tint.accent, SOFT_TINT) : tint.background,
              soft ? tint.accent : tint.foreground,
            )}
            <Text style={text}>{state.label}</Text>
          </View>
        );
      })}
      {lockedLabel !== undefined && (
        <View style={styles.legendItem}>
          {mark(
            "lock-outline",
            theme.colors.surfaceContainerHigh,
            theme.colors.onSurfaceVariant,
          )}
          <Text style={text}>{lockedLabel}</Text>
        </View>
      )}
    </View>
  );
};

const makeStyles = (theme: Theme, soft: boolean, compact: boolean) =>
  StyleSheet.create({
    // The soft caption is the small label in the regular weight: it reads as a note under the name.
    softCaption: {
      ...theme.typography.labelSmall,
      fontFamily: theme.typography.bodySmall.fontFamily,
      fontWeight: theme.typography.bodySmall.fontWeight,
    },
    capitals: { textTransform: "uppercase", letterSpacing: 0.6 },
    matrix: { minHeight: 0 },
    body: { flexShrink: 1, minHeight: 0 },
    line: {
      flexDirection: "row",
      alignItems: "center",
      paddingVertical: theme.spacing.xs,
      paddingHorizontal: theme.spacing.s,
    },
    headerLine: { borderBottomWidth: 1 },
    key: { paddingRight: theme.spacing.s },
    keyRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
    },
    label: { flexShrink: 1, minWidth: 0 },
    cells: {
      flex: 1,
      flexDirection: "row",
      gap: soft ? theme.spacing.s : compact ? 0 : theme.spacing.xs,
    },
    column: {
      flex: 1,
      minWidth: COLUMN_MIN,
      alignItems: "center",
      paddingTop: soft ? theme.spacing.xs : theme.spacing.s,
      paddingBottom: soft ? 0 : theme.spacing.s,
    },
    slot: { flex: 1, minWidth: COLUMN_MIN },
    cell: {
      minHeight: soft ? SOFT_CELL : compact ? COMPACT_CELL : CELL,
      borderRadius: soft
        ? theme.shape.medium
        : compact
          ? theme.shape.small * 0.75
          : theme.shape.small,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: soft || compact ? 0 : theme.spacing.xs,
    },
    headerCompact: {
      paddingHorizontal: 0,
      paddingVertical: theme.spacing.xs,
    },
    lineCompact: {
      paddingHorizontal: 0,
      paddingVertical: 0,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.colors.outlineVariant,
    },
    columnCompact: {
      paddingHorizontal: theme.spacing.xs + theme.spacing.xs / 2,
    },
    slotCompact: {
      paddingHorizontal: theme.spacing.xs + theme.spacing.xs / 2,
      paddingVertical: theme.spacing.xs + theme.spacing.xs / 4,
    },
    keyCompact: {
      alignSelf: "stretch",
      borderLeftWidth: 2,
      borderLeftColor: theme.colors.outlineVariant,
      paddingLeft: theme.spacing.s + theme.spacing.xs / 2,
    },
    groupCompact: {
      paddingHorizontal: 0,
      paddingTop: theme.spacing.m,
      paddingBottom: theme.spacing.xs + theme.spacing.xs / 2,
      gap: theme.spacing.xs + theme.spacing.xs / 2,
    },
    dim: { opacity: 0.4 },
    group: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
      paddingVertical: theme.spacing.s,
      paddingHorizontal: theme.spacing.s,
    },
    legend: {
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
      gap: theme.spacing.m,
      padding: soft ? 0 : theme.spacing.s,
    },
    legendItem: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
    },
    swatch: {
      width: theme.spacing.m,
      height: theme.spacing.m,
      borderRadius: theme.shape.small / 2,
      alignItems: "center",
      justifyContent: "center",
    },
  });
