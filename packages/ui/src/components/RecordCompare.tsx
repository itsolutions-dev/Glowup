import { useMemo, type ReactNode } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Icons from "./Glyph";
import RadioButton from "./RadioButton";
import { a11yState } from "./internal/a11yState";

export type RecordSide = "a" | "b";

export interface RecordCompareField {
  /** The property of `a` and `b` this row compares; reported to `onPick`. */
  key: string;
  label: ReactNode;
  /** Draws a value (a date, a list, an amount). Without it the value is drawn as text. */
  format?: (value: unknown) => ReactNode;
}

/** The widths of a line of the comparison, in px: its label, the picker between the two values, the gap and the room at the sides. */
export interface RecordCompareColumns {
  label?: number;
  picker?: number;
  gap?: number;
  inset?: number;
}

export interface RecordCompareProps {
  /** The two records, read by `field.key`. */
  a: Record<string, unknown>;
  b: Record<string, unknown>;
  fields: RecordCompareField[];
  /** Which record's value a field keeps: the choice is the caller's, drawn here. */
  side: (field: string) => RecordSide;
  onPick: (field: string, side: RecordSide) => void;
  /** Whether the fields whose two values are the same are drawn (dimmed) or left out. */
  showIdentical: boolean;
  /** Called by the line that folds the identical fields. Without it (or without `identicalLabel`) there is no line. */
  onShowIdenticalChange?: (show: boolean) => void;
  /** The folding line's text: «3 identical fields». */
  identicalLabel?: string;
  /** Drawn between the two values of an identical field. */
  identicalMark?: string;
  /** Drawn in place of a value that is empty (`null`, `undefined` or `""`). */
  emptyLabel: string;
  /**
   * How a line that differs is drawn. `"outlined"` (the default) puts a line around each value and tints
   * the one kept. `"banded"` tints the whole line and sets it off from the next with a rule: the value
   * kept is drawn on the surface in a heavy outline, the other struck through and faint.
   */
  look?: "outlined" | "banded";
  /** The widths of a line; the label 160, the picker 72, the gap between the columns 8 and no room at the sides when left out. */
  columns?: RecordCompareColumns;
  style?: ViewStyle;
  testID?: string;
}

const LABEL = 160;
const PICKER = 72;

const isEmpty = (value: unknown) =>
  value === null || value === undefined || value === "";

const same = (x: unknown, y: unknown) =>
  (isEmpty(x) && isEmpty(y)) ||
  x === y ||
  (typeof x === "object" &&
    typeof y === "object" &&
    JSON.stringify(x) === JSON.stringify(y));

/**
 * Two versions of a record side by side, field by field, with the choice of
 * which one a field keeps: the merge of two duplicate customers. Fields that
 * differ come first, each with a picker between its two values; the ones that
 * are the same are folded under a line that opens them. The caller keeps the
 * choices (`side`) and every word is a prop.
 */
const RecordCompare = ({
  a,
  b,
  fields,
  side,
  onPick,
  showIdentical,
  onShowIdenticalChange,
  identicalLabel,
  identicalMark,
  emptyLabel,
  look = "outlined",
  columns,
  style,
  testID,
}: RecordCompareProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const banded = look === "banded";
  const width = {
    label: columns?.label ?? LABEL,
    picker: columns?.picker ?? PICKER,
    gap: columns?.gap ?? theme.spacing.s,
    inset: columns?.inset ?? 0,
  };
  const lineStyle = {
    gap: width.gap,
    paddingHorizontal: width.inset,
  };

  const { differing, identical } = useMemo(() => {
    const split = {
      differing: [] as RecordCompareField[],
      identical: [] as RecordCompareField[],
    };
    for (const field of fields)
      (same(a[field.key], b[field.key])
        ? split.identical
        : split.differing
      ).push(field);
    return split;
  }, [a, b, fields]);

  const value = (
    field: RecordCompareField,
    record: Record<string, unknown>,
    kept = true,
  ) => {
    const raw = record[field.key];
    if (isEmpty(raw))
      return (
        <Text
          style={[
            banded ? theme.typography.labelMedium : theme.typography.bodyMedium,
            styles.empty,
            {
              color: banded
                ? theme.colors.outline
                : theme.colors.onSurfaceVariant,
            },
            banded && styles.faint,
          ]}
        >
          {emptyLabel}
        </Text>
      );
    const shown = field.format ? field.format(raw) : String(raw);
    // A value not kept is struck through in a banded line.
    const struck = banded && !kept;
    return typeof shown === "string" || typeof shown === "number" ? (
      <Text
        numberOfLines={banded ? 1 : undefined}
        style={[
          theme.typography.bodyMedium,
          {
            color: struck ? theme.colors.outline : theme.colors.onSurface,
          },
          struck && styles.struck,
          struck && styles.faint,
        ]}
      >
        {shown}
      </Text>
    ) : (
      shown
    );
  };

  const label = (field: RecordCompareField) => (
    <View style={[styles.label, { width: width.label }]}>
      <Text
        style={[
          theme.typography.bodySmall,
          { color: theme.colors.onSurfaceVariant },
        ]}
      >
        {field.label}
      </Text>
    </View>
  );

  const pick = (field: RecordCompareField) => {
    const chosen = side(field.key);
    const cell = (which: RecordSide, record: Record<string, unknown>) => {
      const picked = chosen === which;
      return (
        <Pressable
          accessibilityRole="button"
          {...a11yState("button", { selected: picked })}
          onPress={() => onPick(field.key, which)}
          style={[
            styles.value,
            banded
              ? {
                  minHeight: theme.spacing.xl + theme.spacing.xs,
                  backgroundColor: picked
                    ? theme.colors.surface
                    : "transparent",
                  borderWidth: picked ? 2 : 1,
                  borderColor: picked ? theme.colors.primary : "transparent",
                }
              : {
                  backgroundColor: picked
                    ? theme.colors.primaryContainer
                    : "transparent",
                  borderColor: picked
                    ? theme.colors.primary
                    : theme.colors.outlineVariant,
                },
          ]}
          testID={testID && `${testID}-${field.key}-${which}`}
        >
          {value(field, record, picked)}
        </Pressable>
      );
    };
    return (
      <View
        key={field.key}
        style={[
          styles.line,
          lineStyle,
          banded && {
            backgroundColor: theme.colors.surfaceContainerHighest,
            borderBottomWidth: 2,
            borderBottomColor: theme.colors.surface,
          },
        ]}
        testID={testID && `${testID}-row-${field.key}`}
      >
        {label(field)}
        {cell("a", a)}
        <View style={[styles.picker, { width: width.picker }]}>
          <RadioButton
            dense={banded}
            selected={chosen === "a"}
            onPress={() => onPick(field.key, "a")}
          />
          <RadioButton
            dense={banded}
            selected={chosen === "b"}
            onPress={() => onPick(field.key, "b")}
          />
        </View>
        {cell("b", b)}
      </View>
    );
  };

  const settled = (field: RecordCompareField) => (
    <View
      key={field.key}
      style={[styles.line, lineStyle, styles.dim]}
      testID={testID && `${testID}-identical-${field.key}`}
    >
      {label(field)}
      <View style={styles.plain}>{value(field, a)}</View>
      <View style={[styles.picker, { width: width.picker }]}>
        {identicalMark !== undefined && (
          <Text
            style={[
              theme.typography.labelSmall,
              { color: theme.colors.onSurfaceVariant },
            ]}
          >
            {identicalMark}
          </Text>
        )}
      </View>
      <View style={styles.plain}>{value(field, b)}</View>
    </View>
  );

  const folds =
    identical.length > 0 &&
    identicalLabel !== undefined &&
    onShowIdenticalChange !== undefined;

  return (
    <View style={style} testID={testID}>
      {differing.map(pick)}
      {folds && (
        <Pressable
          accessibilityRole="button"
          {...a11yState("button", { expanded: showIdentical })}
          onPress={() => onShowIdenticalChange(!showIdentical)}
          style={[styles.fold, { paddingHorizontal: width.inset }]}
          testID={testID && `${testID}-fold`}
        >
          <Icons
            name={showIdentical ? "chevron-down" : "chevron-right"}
            size={18}
            color={theme.colors.primary}
          />
          <Text
            style={[
              theme.typography.labelLarge,
              { color: theme.colors.primary },
            ]}
          >
            {identicalLabel}
          </Text>
        </Pressable>
      )}
      {showIdentical && identical.map(settled)}
    </View>
  );
};

export default RecordCompare;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    line: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
      paddingVertical: theme.spacing.xs,
    },
    label: { width: LABEL },
    value: {
      flex: 1,
      minWidth: 0,
      minHeight: theme.spacing.xl + theme.spacing.s,
      justifyContent: "center",
      paddingHorizontal: theme.spacing.s,
      borderWidth: 1,
      borderRadius: theme.shape.small,
    },
    plain: {
      flex: 1,
      minWidth: 0,
      paddingHorizontal: theme.spacing.s,
    },
    picker: {
      width: PICKER,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
    },
    empty: { fontStyle: "italic" },
    struck: { textDecorationLine: "line-through" },
    faint: { opacity: 0.5 },
    dim: { opacity: 0.6 },
    fold: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      paddingVertical: theme.spacing.s,
    },
  });
