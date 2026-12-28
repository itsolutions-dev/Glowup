// The report look of the web grid (`look="report"`): the same engine and model as the standard grid, drawn dense, with the
// header as bands over the columns, lines round every cell and the totals tinted. One container scrolls on both axes; the
// header block is sticky at the top and the label column at the left, only the rows in view are mounted.
import React, { createElement, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
  type TextStyle,
  type ViewStyle,
} from "react-native";
import { Icon, colorRoleTokens, useTheme } from "@its/glowup-ui";
import { DEFAULT_HEIGHT, gridSizes } from "./layout";
import { boldFace, mediumFace, regularFace } from "./faces";
import type { GridBandCell, GridColumn, GridRow } from "./model";
import { gridStrings } from "./model";
import { messageText } from "./parts";
import type { PivotGridProps } from "./props";
import { usePivotGrid } from "./usePivotGrid";
import { visibleRange } from "./windowing";

/** Row and band heights of the report look, in dp. */
export const REPORT_ROW = 26;
export const REPORT_BANDS = 28;
export const REPORT_MEASURES = 34;
/** The width of a measure's columns when `measureWidths` says nothing of it. */
const DEFAULT_WIDTH = 120;
const ARROW = 14;

// react-native-web accepts `position: "sticky"`, which React Native's own style type does not.
const sticky = (top: number | undefined, left: number | undefined, z: number) =>
  ({ position: "sticky", top, left, zIndex: z }) as unknown as ViewStyle;

const ReportGrid = ({
  engine,
  localization,
  height = DEFAULT_HEIGHT,
  measureWidths,
  measureTones,
}: PivotGridProps) => {
  const { theme } = useTheme();
  const { model, loading, toggle } = usePivotGrid(engine, localization, {
    bands: true,
    grandTotal: "bottom",
  });
  const [scrollTop, setScrollTop] = useState(0);
  const [width, setWidth] = useState<number | undefined>(undefined);
  const grid = gridStrings(localization);
  const collapse = grid.collapseChildren || "Collapse";
  const expand = grid.expandChildren || "Expand";
  const colors = theme.colors;
  const sizes = gridSizes(width);
  const onLayout = (event: LayoutChangeEvent) =>
    setWidth(Math.round(event.nativeEvent.layout.width));

  if (!model || model.empty) {
    return (
      <View style={[styles.message, { height }]}>
        <Text
          style={{ color: colors.onSurface, ...theme.typography.bodyMedium }}
        >
          {messageText(loading, grid)}
        </Text>
      </View>
    );
  }

  const bands = model.bands ?? [];
  const labelWidth = sizes.chevron + sizes.label;
  const widthOf = (column: GridColumn) =>
    (column.measure ? measureWidths?.[column.measure] : undefined) ??
    DEFAULT_WIDTH;
  const widths = model.columns.map(widthOf);
  const contentWidth = labelWidth + widths.reduce((sum, w) => sum + w, 0);
  const headerHeight =
    bands.length * REPORT_BANDS + REPORT_MEASURES + (bands.length ? 0 : 0);
  const { start, end } = visibleRange({
    scrollTop,
    viewportHeight: height - headerHeight,
    rowHeight: REPORT_ROW,
    count: model.rows.length,
  });

  const small = theme.typography.labelSmall.fontSize ?? 11;
  const head: TextStyle = boldFace(theme, {
    fontSize: small,
    lineHeight: small + 4,
    color: colors.onSurfaceVariant,
  });
  const body: TextStyle = { fontSize: 12, lineHeight: 16 };
  const line = {
    borderRightWidth: 1,
    borderRightColor: colors.outlineVariant,
    borderBottomWidth: 1,
  };
  const headCell: ViewStyle = {
    ...line,
    borderBottomColor: colors.outlineVariant,
    backgroundColor: colors.surfaceContainer,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
  };

  const arrow = (open: boolean, onPress: () => void) => (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={open ? collapse : expand}
      onPress={onPress}
      style={styles.arrow}
    >
      <Icon
        source={open ? "chevron-down" : "chevron-right"}
        size={ARROW}
        color={colors.onSurfaceVariant}
      />
    </Pressable>
  );

  const bandCell = (cell: GridBandCell, band: number, width: number) => {
    const total = cell.kind === "total";
    const first = band === 0 && cell.kind === "member";
    return (
      <View
        key={cell.key}
        testID={`pivot-band-${band}-${cell.key}`}
        style={[
          headCell,
          { width, height: REPORT_BANDS },
          first ? null : styles.centered,
        ]}
      >
        {cell.canToggle && cell.nodeKey
          ? arrow(cell.isExpanded, () => toggle(cell.nodeKey as string))
          : null}
        <Text
          numberOfLines={1}
          style={[head, total ? { color: colors.primary } : null]}
        >
          {cell.label}
        </Text>
      </View>
    );
  };

  // The span of a band cell is the width of the columns it covers.
  const spanWidth = (index: number, span: number) =>
    widths.slice(index, index + span).reduce((sum, w) => sum + w, 0);
  const bandRow = (cells: GridBandCell[], band: number) => {
    let at = 0;
    return (
      <View key={band} style={styles.row}>
        <View
          style={[
            headCell,
            sticky(undefined, 0, 4),
            { width: labelWidth, height: REPORT_BANDS },
          ]}
        />
        {cells.map((cell) => {
          const used = spanWidth(at, cell.span);
          at += cell.span;
          return bandCell(cell, band, used);
        })}
      </View>
    );
  };

  const renderRow = (row: GridRow) => {
    const grand = row.isGrandTotal;
    const labelFace: TextStyle =
      grand || row.depth === 0
        ? boldFace(theme, body)
        : row.depth === 1
          ? mediumFace(theme, body)
          : regularFace(theme, body);
    const rowFill = grand ? colors.surfaceContainer : colors.surface;
    return (
      <View
        key={row.key}
        testID={`pivot-row-${row.key}`}
        style={[styles.row, { height: REPORT_ROW }]}
      >
        <View
          testID={`pivot-label-${row.key}`}
          style={[
            styles.label,
            sticky(undefined, 0, 2),
            line,
            {
              width: labelWidth,
              height: REPORT_ROW,
              backgroundColor: rowFill,
              borderBottomColor: colors.surfaceContainer,
              paddingLeft: (grand ? 0 : row.indent) + 8,
            },
          ]}
        >
          {row.canToggle
            ? arrow(row.isExpanded, () => toggle(row.nodeKey))
            : null}
          <Text
            numberOfLines={1}
            style={[
              labelFace,
              {
                color:
                  row.depth >= 2 ? colors.onSurfaceVariant : colors.onSurface,
              },
            ]}
          >
            {row.label}
          </Text>
        </View>
        {row.cells.map((cell, index) => {
          const column = model.columns[index];
          const tone = column.measure
            ? measureTones?.[column.measure]
            : undefined;
          return (
            <View
              key={cell.key}
              testID={`pivot-cell-${row.key}-${index}`}
              style={[
                styles.cell,
                line,
                {
                  width: widths[index],
                  height: REPORT_ROW,
                  borderBottomColor: colors.surfaceContainer,
                  backgroundColor: grand
                    ? colors.surfaceContainer
                    : column.isGroupTotal
                      ? colors.surfaceContainerLow
                      : colors.surface,
                },
              ]}
            >
              <Text
                numberOfLines={1}
                style={[
                  grand ? boldFace(theme, body) : regularFace(theme, body),
                  {
                    color: cell.error
                      ? colors.error
                      : tone
                        ? colorRoleTokens(theme, tone).main
                        : colors.onSurface,
                  },
                ]}
              >
                {cell.error ? "!" : cell.text}
              </Text>
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <View testID="pivot-grid" onLayout={onLayout}>
      {createElement(
        "div",
        {
          style: { overflow: "auto", height, position: "relative" },
          onScroll: (event: { currentTarget: { scrollTop: number } }) =>
            setScrollTop(event.currentTarget.scrollTop),
        },
        <View
          testID="pivot-content"
          style={{ width: contentWidth, minWidth: contentWidth }}
        >
          <View testID="pivot-header" style={sticky(0, undefined, 3)}>
            {bands.map(bandRow)}
            <View style={styles.row}>
              <View
                testID="pivot-corner"
                style={[
                  headCell,
                  sticky(undefined, 0, 4),
                  { width: labelWidth, height: REPORT_MEASURES },
                ]}
              >
                <Text numberOfLines={1} style={head}>
                  {model.corner ?? ""}
                </Text>
              </View>
              {model.columns.map((column, index) => (
                <View
                  key={column.key}
                  style={[
                    headCell,
                    styles.measure,
                    { width: widths[index], height: REPORT_MEASURES },
                  ]}
                >
                  <Text
                    style={[
                      head,
                      {
                        fontSize: small - 0.5,
                        lineHeight: Math.round((small - 0.5) * 1.15),
                        textAlign: "right",
                        // a word that does not fit its column runs out of it rather than breaking
                        ...({
                          wordBreak: "normal",
                          overflowWrap: "normal",
                        } as object),
                      },
                    ]}
                  >
                    {column.measureCaption ?? column.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>
          <View style={{ height: start * REPORT_ROW }} />
          {model.rows.slice(start, end).map(renderRow)}
          <View style={{ height: (model.rows.length - end) * REPORT_ROW }} />
        </View>,
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  message: { alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row" },
  centered: { justifyContent: "center" },
  measure: {
    alignItems: "flex-end",
    justifyContent: "flex-end",
    paddingBottom: 5,
    paddingLeft: 0,
  },
  arrow: { alignItems: "center", justifyContent: "center", marginRight: 4 },
  label: { flexDirection: "row", alignItems: "center" },
  cell: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    paddingHorizontal: 8,
  },
});

export default ReportGrid;
