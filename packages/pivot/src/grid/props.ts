import type { ReactNode } from "react";
import type { ColorRole } from "@its/glowup-ui";
import type PivotEngine from "../core/PivotEngine";
import type { LocalizationDictionary } from "../localization/types";

/** A configuration of the report the app has saved: what `engine.getReport()` gave, under a name. */
export interface PivotConfiguration {
  id: string;
  name: string;
}

/**
 * The saved configurations of a report, at the left of the toolbar: a select of them with «Create new», and
 * Rename, Delete and Save for the one on show. The app keeps them: read `engine.getReport()` to save one and
 * apply one with `engine.setReport()`. A control shows only when its callback is given.
 */
export interface PivotConfigurations {
  items: PivotConfiguration[];
  /** The id of the configuration on show; none selected when null or unknown. */
  value?: string | null;
  /** A configuration was picked: apply it. */
  onChange?: (id: string) => void;
  /** «Create new», with the name the person gave. */
  onCreate?: (name: string) => void;
  onRename?: (id: string, name: string) => void;
  onDelete?: (id: string) => void;
  /** Save the layout on screen into the configuration `id`. */
  onSave?: (id: string) => void;
}

/**
 * How a grid is drawn: `standard` (default), or `report`, a dense report to read in one view. In `report` rows are 26 px
 * and the header is bands, one for each field of the columns (a year over its months) and a last one of the measures'
 * captions, each cell over the columns it covers, with an arrow on the ones that open and close; the label column and the
 * header stay in view; every cell has its lines, the columns that total a group are tinted and the grand total is the last
 * row. A column is as wide as `measureWidths` says and does not stretch.
 */
export type PivotLook = "standard" | "report";

export interface PivotGridProps {
  /** The engine to show: set its data and report, and its locale (`setLocale`), before or after. */
  engine: PivotEngine;
  /** Captions of the grid (`grid` section); English when absent. */
  localization?: LocalizationDictionary;
  /** Height of the scrolling area in pixels (with `toolbar`, of the toolbar and the grid together). */
  height?: number;
  /**
   * A toolbar above the grid: Fields (the field panel: move fields between filters, rows, columns and
   * values), Export to Excel (.xlsx on web, iOS and Android), Fullscreen and Reset; and, under it, the
   * report's filters, each one editable. An object adds `leading`: the app's own controls, at the left of the
   * toolbar before the configurations and the Fields button.
   */
  toolbar?: boolean | { leading?: ReactNode };
  /** With `toolbar`: the saved configurations of the report, in a select at the left of the toolbar. */
  configurations?: PivotConfigurations;
  /** How the grid is drawn; `standard` when absent. */
  look?: PivotLook;
  /** With `look="report"`: the width in dp of the columns of a measure, by the measure's `uniqueName`; the rest are 120. */
  measureWidths?: Record<string, number>;
  /** With `look="report"`: the text colour of the cells of a measure (a role of the theme), by the measure's `uniqueName`. */
  measureTones?: Record<string, ColorRole>;
  /** Name of the exported file; `.xlsx` is added when missing. Defaults to `pivot.xlsx`. */
  fileName?: string;
  /**
   * What Reset does, with `toolbar`. Without it Reset puts back the layout the engine had when the grid
   * first showed rows; an app that applies a saved configuration (`engine.setReport`) resets to that.
   */
  onReset?: () => void;
}
