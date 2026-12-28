import React, { useId } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import Svg, {
  Defs,
  G,
  Pattern,
  Rect,
  Text as SvgText,
  TSpan,
} from "react-native-svg";
import { labelWidth } from "./ChartAxes";
import { ChartFrame } from "./ChartFrame";
import { makeValueFormatter } from "./core/format";
import { readableOn, themeSeriesColors } from "./core/palette";
import { useTheme } from "@its/glowup-ui";

/**
 * One stage of a funnel. `count` is cumulative (how many reached at least this stage) and resolves as `advanced` (went on to the
 * next stage) + `lost` + `open` (still in the stage), so the bands nest: a stage's `advanced` is the whole width of the next band.
 */
export type FunnelStage = {
  label: string;
  count: number;
  advanced: number;
  lost: number;
  open: number;
  /** The colour of the band; default the theme's categorical palette, in turn. */
  color?: string;
  /** The figures of the side `columns`, one per column; `color` (a theme colour token or a colour string) tints one. */
  cells?: FunnelCell[];
  /** A caption in capitals at the far end of the stage's row (a stage that was switched off). */
  note?: string;
};

/** A column of figures drawn after the bands, one cell per stage. */
export type FunnelColumn = {
  label: string;
  /** Width in px. */
  width: number;
  /** The cells in the medium weight and the text colour, instead of the variant colour. */
  strong?: boolean;
  /** The cells in the small size. */
  small?: boolean;
};

export type FunnelCell = string | { text: string; color?: string };

export type FunnelChartProps = {
  stages: FunnelStage[];
  /** Split each band into what advanced, what was lost and what is still open (default), or draw it whole, the colour of the stage. */
  split?: boolean;
  /** Height of one stage in pixels, default 56. */
  rowHeight?: number;
  /** Words for a screen reader (`title`, then each stage with its figures). */
  labels?: { advanced?: string; lost?: string; open?: string };
  /** One colour per stage, in order; a stage's own `color` wins. */
  colors?: string[];
  /** Columns of figures after the bands, under their own headings; each stage fills them with `cells`. None by default. */
  columns?: FunnelColumn[];
  /** How the part still open is drawn: a dashed outline (default) or a fill of diagonal stripes. */
  openStyle?: "dashed" | "hatched";
  /** Corner radius of the bands in px; default the theme's `small`. */
  radius?: number;
  /** The fill of the lost part; default the theme's `errorContainer`. */
  lostColor?: string;
  /**
   * The share of the chart's width (0 to 1) the coloured part of a band must reach for its name and count to sit inside;
   * below it they go past the bands even if they would fit. Default 0: inside whenever they fit.
   */
  minInsideShare?: number;
  title?: string;
  /** BCP 47 tag (default "en-US") and `Intl.NumberFormat` options for the counts. */
  locale?: string;
  numberFormat?: Intl.NumberFormatOptions;
  formatValue?: (value: number) => string;
  loading?: boolean;
  emptyLabel?: string;
  /** A stage was tapped (its index). */
  onSelect?: (index: number) => void;
  /** The lost part of a stage was tapped (the stage's index). */
  onLostPress?: (index: number) => void;
  testID?: string;
};

/** Gap between two parts of a band, and between two stages, in dp. */
const GAP = 2;
const STAGE_GAP = 8;
/** Padding of the text inside a band. */
const PAD = 12;

/**
 * Nested horizontal bands for a funnel: each stage is a row as wide as the chart, and its band is as wide as the stage's count
 * against the largest. In the split reading the band is the part that advanced, followed by what was lost (with its count) and
 * what is still open (dashed). The stage's name and count sit inside its coloured band, or past the bands when it is too narrow.
 */
const FunnelChart = ({
  stages,
  split = true,
  rowHeight = 56,
  labels,
  colors,
  columns,
  openStyle = "dashed",
  radius: radiusProp,
  lostColor,
  minInsideShare = 0,
  title,
  locale,
  numberFormat,
  formatValue,
  loading,
  emptyLabel = "No data",
  onSelect,
  onLostPress,
  testID,
}: FunnelChartProps) => {
  const { theme } = useTheme();
  const format =
    formatValue ?? makeValueFormatter({ locale, options: numberFormat });
  const words = {
    advanced: labels?.advanced ?? "advanced",
    lost: labels?.lost ?? "lost",
    open: labels?.open ?? "open",
  };
  const palette = colors ?? themeSeriesColors(theme);
  const fontSize = theme.typography.labelLarge.fontSize ?? 14;
  const small = theme.typography.labelMedium.fontSize ?? 12;
  const height = Math.max(
    0,
    stages.length * rowHeight + Math.max(0, stages.length - 1) * STAGE_GAP,
  );
  const largest = Math.max(1, ...stages.map((s) => s.count));
  const summary = [
    ...(title ? [title] : []),
    ...stages.map(
      (s) =>
        `${s.label}: ${format(s.count)} (${words.advanced} ${format(s.advanced)}, ${words.lost} ${format(s.lost)}, ${words.open} ${format(s.open)})`,
    ),
  ].join(". ");
  const radius = radiusProp ?? theme.shape.small;
  const hatched = openStyle === "hatched";
  const hatchId = `hatch${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  const tone = (color?: string) =>
    color === undefined
      ? undefined
      : ((theme.colors as unknown as Record<string, string>)[color] ?? color);

  const chart = (
    <ChartFrame
      height={height}
      loading={loading}
      empty={stages.length === 0}
      emptyLabel={emptyLabel}
      summary={summary}
      testID={testID}
    >
      {({ width }) => {
        const at = (n: number) => (Math.max(0, n) / largest) * width;
        return (
          <>
            <Svg
              width={width}
              height={height}
              style={StyleSheet.absoluteFill}
              pointerEvents="none"
            >
              {hatched && (
                <Defs>
                  <Pattern
                    id={hatchId}
                    width={8}
                    height={8}
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <Rect
                      width={8}
                      height={8}
                      fill={theme.colors.surfaceContainerLow}
                    />
                    <Rect
                      width={4}
                      height={8}
                      fill={theme.colors.surfaceContainerHighest}
                    />
                  </Pattern>
                </Defs>
              )}
              {stages.map((stage, i) => {
                const top = i * (rowHeight + STAGE_GAP);
                const color = stage.color ?? palette[i % palette.length];
                const first = split ? stage.advanced : stage.count;
                const firstWidth = at(first);
                const lostWidth = split ? at(stage.lost) : 0;
                const openWidth = split ? at(stage.open) : 0;
                const lostFrom = firstWidth + (firstWidth > 0 ? GAP : 0);
                const openFrom =
                  lostFrom + lostWidth + (lostWidth > 0 ? GAP : 0);
                const name = stage.label;
                const count = format(first);
                const text =
                  labelWidth(name, fontSize) + labelWidth(count, small) + 8;
                const inside =
                  firstWidth >= text + 2 * PAD &&
                  firstWidth >= minInsideShare * width;
                const onColor = readableOn(
                  color,
                  theme.colors.onSurface,
                  theme.colors.surface,
                );
                const lostText = format(stage.lost);
                const textY = top + rowHeight / 2 + fontSize / 3;
                return (
                  <G key={i}>
                    <Rect
                      x={0}
                      y={top}
                      width={width}
                      height={rowHeight}
                      rx={radius}
                      fill={theme.colors.surfaceContainerLow}
                    />
                    {firstWidth > 0 && (
                      <Rect
                        testID={testID ? `${testID}-advanced-${i}` : undefined}
                        x={0}
                        y={top}
                        width={firstWidth}
                        height={rowHeight}
                        rx={radius}
                        fill={color}
                      />
                    )}
                    {lostWidth > 0 && (
                      <>
                        <Rect
                          testID={testID ? `${testID}-lost-${i}` : undefined}
                          x={lostFrom}
                          y={top}
                          width={lostWidth}
                          height={rowHeight}
                          rx={radius}
                          fill={lostColor ?? theme.colors.errorContainer}
                        />
                        {lostWidth >= labelWidth(lostText, small) + 8 && (
                          <SvgText
                            x={lostFrom + lostWidth / 2}
                            y={top + rowHeight / 2 + small / 3}
                            fontSize={small}
                            fontFamily={theme.typography.labelMedium.fontFamily}
                            fontWeight={theme.typography.labelMedium.fontWeight}
                            fill={theme.colors.onErrorContainer}
                            textAnchor="middle"
                          >
                            {lostText}
                          </SvgText>
                        )}
                      </>
                    )}
                    {openWidth > 0 &&
                      (hatched ? (
                        <Rect
                          testID={testID ? `${testID}-open-${i}` : undefined}
                          x={openFrom}
                          y={top}
                          width={openWidth}
                          height={rowHeight}
                          rx={radius}
                          fill={`url(#${hatchId})`}
                        />
                      ) : (
                        <Rect
                          testID={testID ? `${testID}-open-${i}` : undefined}
                          x={openFrom + 0.75}
                          y={top + 0.75}
                          width={Math.max(0, openWidth - 1.5)}
                          height={rowHeight - 1.5}
                          rx={radius}
                          fill={theme.colors.surfaceContainerHigh}
                          stroke={theme.colors.outline}
                          strokeWidth={1.5}
                          strokeDasharray="4 3"
                        />
                      ))}
                    {stage.note && (
                      <SvgText
                        testID={testID ? `${testID}-note-${i}` : undefined}
                        x={width - PAD}
                        y={top + rowHeight / 2 + 3}
                        fontSize={10}
                        letterSpacing={0.6}
                        fontFamily={theme.typography.labelSmall.fontFamily}
                        fill={theme.colors.onSurfaceVariant}
                        textAnchor="end"
                      >
                        {stage.note.toUpperCase()}
                      </SvgText>
                    )}
                    <SvgText
                      testID={testID ? `${testID}-label-${i}` : undefined}
                      x={inside ? PAD : openFrom + openWidth + 10}
                      y={textY}
                      fontSize={fontSize}
                      fontFamily={theme.typography.labelLarge.fontFamily}
                      fontWeight={theme.typography.labelLarge.fontWeight}
                      fill={inside ? onColor : theme.colors.onSurface}
                    >
                      {name}
                      <TSpan
                        dx={8}
                        fontSize={small}
                        fontFamily={theme.typography.bodySmall.fontFamily}
                        fontWeight={theme.typography.bodySmall.fontWeight}
                        fill={inside ? onColor : theme.colors.onSurfaceVariant}
                      >
                        {count}
                      </TSpan>
                    </SvgText>
                  </G>
                );
              })}
            </Svg>
            {stages.map((stage, i) => {
              const top = i * (rowHeight + STAGE_GAP);
              const lostFrom = at(split ? stage.advanced : stage.count) + GAP;
              return (
                <React.Fragment key={i}>
                  <Pressable
                    testID={testID ? `${testID}-stage-${i}` : undefined}
                    accessible={false}
                    onPress={() => onSelect?.(i)}
                    style={{
                      position: "absolute",
                      left: 0,
                      width,
                      top,
                      height: rowHeight,
                    }}
                  />
                  {split && onLostPress && at(stage.lost) > 0 && (
                    <Pressable
                      testID={testID ? `${testID}-drop-${i}` : undefined}
                      accessible={false}
                      onPress={() => onLostPress(i)}
                      style={{
                        position: "absolute",
                        left: lostFrom,
                        width: at(stage.lost),
                        top,
                        height: rowHeight,
                      }}
                    />
                  )}
                </React.Fragment>
              );
            })}
          </>
        );
      }}
    </ChartFrame>
  );
  if (!columns || columns.length === 0) return chart;

  const cellText = (cell: FunnelCell | undefined) =>
    typeof cell === "string" ? cell : (cell?.text ?? "");
  const cellColor = (cell: FunnelCell | undefined) =>
    typeof cell === "object" ? tone(cell.color) : undefined;
  return (
    <View testID={testID && `${testID}-columns`}>
      <View style={[styles.columnRow, { height: HEADING }]}>
        <View style={styles.bands} />
        {columns.map((column, c) => (
          <Text
            key={c}
            numberOfLines={1}
            style={[
              theme.typography.labelSmall,
              styles.heading,
              {
                width: column.width,
                color: theme.colors.onSurfaceVariant,
              },
            ]}
          >
            {column.label}
          </Text>
        ))}
      </View>
      <View style={styles.columnRow}>
        <View style={styles.bands}>{chart}</View>
        <View>
          {stages.map((stage, i) => (
            <View
              key={i}
              style={[
                styles.columnRow,
                { height: rowHeight, marginTop: i === 0 ? 0 : STAGE_GAP },
              ]}
            >
              {columns.map((column, c) => {
                const cell = stage.cells?.[c];
                return (
                  <Text
                    key={c}
                    numberOfLines={1}
                    style={[
                      column.small
                        ? theme.typography.labelMedium
                        : theme.typography.bodyMedium,
                      {
                        width: column.width,
                        textAlign: "right",
                        color:
                          cellColor(cell) ??
                          (column.strong
                            ? theme.colors.onSurface
                            : theme.colors.onSurfaceVariant),
                        fontWeight: column.strong ? "500" : "400",
                      },
                    ]}
                  >
                    {cellText(cell)}
                  </Text>
                );
              })}
            </View>
          ))}
        </View>
      </View>
    </View>
  );
};

const HEADING = 24;
/** Gap between the bands and the columns, and between two columns, in dp. */
const COLUMN_GAP = 10;

const styles = StyleSheet.create({
  columnRow: { flexDirection: "row", alignItems: "center", gap: COLUMN_GAP },
  bands: { flex: 1, minWidth: 0 },
  heading: {
    textAlign: "right",
    textTransform: "uppercase",
    letterSpacing: 0.6,
  },
});

export default FunnelChart;
export { FunnelChart };
