// The grid of a pivot without any drawing: what the header, the rows and the cells say. The rules
// (what a cell shows, which rows can open, the captions of the totals) are those of AuraPivot's
// compact grid (components/PivotTable/PivotTable.tsx there), so both show the same report alike.
import type { InternalSlice, FormatSnapshot } from "../core/PivotEngine";
import type { TreeNode } from "../core/types";
import {
  measureKeyOf,
  type AxisLeaf,
  type ComputedMatrix,
} from "../core/matrix/MatrixComputer";
import {
  formatNumberWithFormat,
  getValuesSection,
  type FormatObject,
} from "../core/format/CellFormatter";
import type { LocalizationDictionary } from "../localization/types";
import { INDENT } from "./layout";

export interface GridColumn {
  key: string;
  nodeKey: string;
  label: string;
  isTotal: boolean;
  canToggle: boolean;
  isExpanded: boolean;
  /** The measure the column carries: its `uniqueName` and its caption (none when the measures are not on the columns). */
  measure?: string;
  measureCaption?: string;
  /** The column is the total of a group of columns (a year over its months) or the grand total: not one of the members. */
  isGroupTotal?: boolean;
}

/**
 * One cell of a header band, over `span` columns. A `member` is a value of a column field (a year, a month) and opens and
 * closes when it has members under it; a `total` is the total of the group above it (`Total 2026`) or the grand total; a
 * `blank` has nothing to say (the grand total column under its caption).
 */
export interface GridBandCell {
  key: string;
  label: string;
  span: number;
  kind: "member" | "total" | "blank";
  nodeKey?: string;
  canToggle: boolean;
  isExpanded: boolean;
}

export interface GridCell {
  key: string;
  text: string;
  value: number | null;
  error: string | null;
  /** The text shows the value as a percentage (`45%` for 0.45): an export formats the number alike. */
  percent?: boolean;
}

export interface GridRow {
  key: string;
  nodeKey: string;
  label: string;
  depth: number;
  indent: number;
  isTotal: boolean;
  isGrandTotal: boolean;
  isSubtotal: boolean;
  canToggle: boolean;
  isExpanded: boolean;
  cells: GridCell[];
}

export interface GridModel {
  columns: GridColumn[];
  rows: GridRow[];
  /**
   * With `bands`: the header as rows of cells, one for each column field from the outermost in, each cell over the columns it
   * covers. The measures' captions are on the columns.
   */
  bands?: GridBandCell[][];
  /** With `bands`: the caption of the first field of the rows, which the header's corner carries. */
  corner?: string;
  /** No data row reaches the report (none loaded, or the filters leave none), or nothing to lay out. */
  empty: boolean;
}

export interface GridModelInput {
  matrix: ComputedMatrix;
  slice: InternalSlice;
  format: FormatSnapshot;
  metadata?: Record<string, { caption?: string }>;
  locale?: string;
  localization?: LocalizationDictionary;
  /** Build the header as bands (`GridModel.bands`), one for each field of the columns, the grand-total column and the group totals told apart. */
  bands?: boolean;
  /** Where the grand-total row goes: `top` (default), where the engine puts it, or `bottom`, after the last row. */
  grandTotal?: "top" | "bottom";
}

const section = (t: unknown, name: string): Record<string, string> => {
  const value = (t as Record<string, unknown> | null | undefined)?.[name];
  return value && typeof value === "object"
    ? (value as Record<string, string>)
    : {};
};

/** The `grid` captions of a localization dictionary (an absent one reads as empty). */
export const gridStrings = (localization?: LocalizationDictionary) =>
  section(localization, "grid");

const RATIOS = new Set(["ratioTotal", "currentRatio"]);

/** For each node of a tree, by key, the nodes from the outermost field down to it (the root is not one of them). */
const pathsByKey = (root: TreeNode): Map<string, TreeNode[]> => {
  const found = new Map<string, TreeNode[]>();
  const walk = (node: TreeNode, path: TreeNode[]) => {
    found.set(node.key, path);
    (node.children || []).forEach((child) => walk(child, [...path, child]));
  };
  walk(root, []);
  return found;
};

/**
 * The header of the columns as bands. A column's node and the ones above it give its cell in each band from the outermost in;
 * under its own band a group's total says `Total 2026`, and the grand total has its caption in the first and nothing under it.
 * Neighbouring columns that give the same cell in a band are one cell over all of them.
 */
const bandsOf = ({
  leaves,
  root,
  levels,
  grandTotalCaption,
  subtotalTemplate,
}: {
  leaves: AxisLeaf[];
  root: TreeNode;
  levels: number;
  grandTotalCaption: string;
  subtotalTemplate: string;
}): GridBandCell[][] => {
  const paths = pathsByKey(root);
  const cellFor = (leaf: AxisLeaf, level: number): GridBandCell => {
    if (leaf.depth < 0) {
      return level === 0
        ? {
            key: "total",
            label: grandTotalCaption,
            span: 1,
            kind: "total",
            canToggle: false,
            isExpanded: true,
          }
        : {
            key: `blank:${level}`,
            label: "",
            span: 1,
            kind: "blank",
            canToggle: false,
            isExpanded: true,
          };
    }
    const own = leaf.nodeKey || leaf.key;
    if (level > leaf.depth) {
      return {
        key: `${own}#total`,
        label: subtotalTemplate.replace(
          "{member}",
          leaf.memberCaption ?? leaf.caption,
        ),
        span: 1,
        kind: "total",
        canToggle: false,
        isExpanded: true,
      };
    }
    // The node of this level: the leaf's own, or the one above it that many levels up.
    const node = paths.get(own)?.[level];
    return {
      key: node?.key ?? `${own}:${level}`,
      label: node?.caption ?? "",
      span: 1,
      kind: "member",
      nodeKey: node?.key,
      canToggle: (node?.children?.length ?? 0) > 0,
      isExpanded: node?.isExpanded !== false,
    };
  };
  return Array.from({ length: levels }, (_, level) => {
    const cells: GridBandCell[] = [];
    leaves.forEach((leaf) => {
      const cell = cellFor(leaf, level);
      const last = cells[cells.length - 1];
      if (last && last.key === cell.key) last.span += 1;
      else cells.push(cell);
    });
    return cells;
  });
};

export const buildGridModel = ({
  matrix,
  slice,
  format,
  metadata,
  locale,
  localization,
  bands = false,
  grandTotal = "top",
}: GridModelInput): GridModel => {
  const grid = section(localization, "grid");

  const hidden = new Set<string>();
  (slice.measures || []).forEach((m) => {
    if (m?.hidden && m.uniqueName) hidden.add(measureKeyOf(m));
  });
  const visible = (leaf: AxisLeaf) =>
    !(leaf.measureKey && hidden.has(leaf.measureKey));

  // A ratio on the grand-total column is always 100%: when it is the only measure, drop that column.
  const shown = (matrix.measures || []).filter(
    (m) => m.aggregation !== "formula" && !hidden.has(measureKeyOf(m)),
  );
  const onlyCurrentRatio =
    shown.length === 1 && shown[0].aggregation === "currentRatio";

  const colLeaves = matrix.colLeaves.filter(
    (c) => visible(c) && !(onlyCurrentRatio && c.isTotal && c.depth === -1),
  );
  const rowLeaves = matrix.rowLeaves.filter(visible);

  const totalCaption = (() => {
    const measures = matrix.measures || [];
    if (matrix.measuresOnColumns || measures.length <= 1)
      return grid.grandTotal || "Grand Total";
    return measures
      .map(
        (m) =>
          m.grandTotalCaption ||
          m.caption ||
          metadata?.[m.uniqueName]?.caption ||
          m.uniqueName,
      )
      .join(" · ");
  })();

  const subtotalCaption = (row: AxisLeaf) => {
    const template = grid.subtotalCaptionTemplate || "{member} Total";
    const labelled = template.replace(
      "{member}",
      row.memberCaption ?? row.caption,
    );
    return row.measureCaption
      ? `${labelled} — ${row.measureCaption}`
      : labelled;
  };

  const owns = (leaf: AxisLeaf) =>
    leaf.measureKey == null || leaf.isFirstMeasure === true;
  const hasChildren = (leaf: AxisLeaf) =>
    !!leaf.children && leaf.children.length > 0;

  const columns: GridColumn[] = colLeaves.map((c) => ({
    key: c.key,
    nodeKey: c.nodeKey || c.key,
    label: c.caption,
    isTotal: !!c.isTotal,
    canToggle: hasChildren(c) && !c.isTotal && owns(c),
    isExpanded: c.isExpanded !== false,
    ...(bands
      ? {
          measure: c.measureKey?.split(":")[0],
          measureCaption: c.measureCaption,
          isGroupTotal: !!c.isTotal || hasChildren(c),
        }
      : null),
  }));

  const cellOf = (row: AxisLeaf, col: AxisLeaf): GridCell => {
    const key = `${row.key}::${col.key}`;
    const cell = matrix.cells.get(key);
    const measureKey = cell?.measureKey ?? null;
    const aggregation = measureKey ? measureKey.split(":")[1] : null;
    // FormatSnapshot is the engine's view of the same object; AuraPivot casts it the same way.
    let values = getValuesSection(
      format as unknown as FormatObject,
      measureKey,
    );
    if (aggregation && RATIOS.has(aggregation) && values) {
      const byMeasure = format?.valuesByMeasure || {};
      const override =
        (measureKey ? byMeasure[measureKey] : undefined) ||
        byMeasure[String(measureKey).split(":")[0]];
      const userSet =
        !!override &&
        Object.prototype.hasOwnProperty.call(override, "percentage");
      if (!userSet) values = { ...values, percentage: true };
    }
    const empty =
      !cell ||
      (aggregation === "currentRatio" && !!col.isTotal) ||
      !!row.totalsHidden ||
      !!col.totalsHidden;
    return {
      key,
      text: empty
        ? ""
        : formatNumberWithFormat(cell.value, values, locale) ||
          cell.formattedValue,
      value: cell?.value ?? null,
      error: cell?.error || null,
      percent: !!values?.percentage,
    };
  };

  const rows: GridRow[] = rowLeaves.map((r) => {
    const isGrandTotal = !!r.isTotal && r.depth === -1;
    const isSubtotal = !!r.isSubtotal;
    return {
      key: r.key,
      nodeKey: r.nodeKey || r.key,
      label:
        r.isTotal &&
        (!r.measureKey || (isGrandTotal && (matrix.measures || []).length <= 1))
          ? totalCaption
          : isSubtotal
            ? subtotalCaption(r)
            : r.caption,
      depth: r.depth,
      indent: Math.max(0, r.depth) * INDENT,
      isTotal: !!r.isTotal,
      isGrandTotal,
      isSubtotal,
      canToggle: hasChildren(r) && owns(r) && !r.isTotal && !isSubtotal,
      isExpanded: r.isExpanded !== false,
      cells: colLeaves.map((c) => cellOf(r, c)),
    };
  });

  if (grandTotal === "bottom") {
    const at = rows.findIndex((row) => row.isGrandTotal);
    if (at >= 0) rows.push(...rows.splice(at, 1));
  }

  return {
    columns,
    rows,
    ...(bands
      ? {
          bands: bandsOf({
            leaves: colLeaves,
            root: matrix.colRoot,
            levels: (slice.columns || []).filter(
              (field) => field.uniqueName !== "Measures",
            ).length,
            grandTotalCaption: totalCaption,
            subtotalTemplate: grid.subtotalCaptionTemplate || "{member} Total",
          }),
          corner: metadata?.[slice.rows?.[0]?.uniqueName]?.caption,
        }
      : null),
    empty:
      (matrix.sourceRows || []).length === 0 ||
      rows.length === 0 ||
      columns.length === 0,
  };
};
