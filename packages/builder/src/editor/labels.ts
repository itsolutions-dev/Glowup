// Every word the layout editor shows: Italian by default, English for an app
// that speaks it, any of them replaced through `LayoutEditor`'s `labels`.

import { createContext, useContext } from "react";

import type { DataGroup } from "../core/data";

import { ITALIAN_COMPONENTS, ITALIAN_OPTIONS, ITALIAN_PROPS } from "./italian";

/** A direction an arrow key moves or resizes the selection in. */
export type EditorWay = "left" | "right" | "up" | "down";

/** The kind of a JSON value, as a data field checks it. */
export type JsonKind =
  "array" | "object" | "string" | "number" | "boolean" | "null" | "undefined";

export interface EditorLabels {
  /** The language these are: what `mergeLabels` lays an app's words over. */
  locale: "it" | "en";
  /** A component's name, by its type; one not listed shows its type. */
  components: Record<string, string>;
  /** A prop's label, by the manifest's (a prop with no control, by its name). */
  props: Record<string, string>;
  /** A choice's label, by the manifest's. */
  options: Record<string, string>;
  // Spacing and how a container arranges what it holds.
  spacing: string;
  gap: string;
  padding: string;
  arrangement: string;
  asGrid: string;
  asFlow: string;
  fillHeight: string;
  autoHeight: string;
  layoutKeys: Record<"x" | "y" | "w" | "h", string>;

  // The toolbar and the arrangements below 1400 dp.
  undo: string;
  redo: string;
  /** The palette's tab, and the button that opens it below 1400 dp. */
  add: string;
  layers: string;
  properties: string;
  /** The banner on a phone held upright. */
  turnSideways: string;
  /** Over the page drawn at a phone's width. */
  stackedNote: string;

  // The canvas.
  clearSelection: string;
  duplicate: string;
  delete: string;
  /** Names the strip of the nodes that float over a grid. */
  floating: string;
  /** A TabbedPanel's tab, by its label. */
  tab: (label: string) => string;
  /** An empty container. */
  emptyContainer: string;
  /** A Library node whose widget the app does not find. */
  libraryWidget: string;

  // The palette.
  search: string;
  noMatch: string;
  /** A palette entry, by its name. */
  addEntry: (name: string) => string;
  /** The palette's group names, by the manifest's; a group not listed shows as it is. */
  groups: Record<string, string>;

  // The Layers panel.
  moveInto: string;
  /** A container to move the selection into, by its name. */
  moveIntoTarget: (name: string) => string;
  /** The page, as a place to move the selection into. */
  page: string;

  // The Properties panel.
  selectSomething: string;
  dataTab: string;
  lookTab: string;
  actionsTab: string;
  /** A tab with nothing to edit. */
  nothingHere: string;
  content: string;
  text: string;
  notJson: string;
  expected: (kind: JsonKind) => string;
  everyItem: (kind: JsonKind) => string;
  layout: string;
  notNumber: string;
  field: string;
  fieldName: string;
  required: string;
  tabs: string;
  /** A tab's label field, and a new tab's label, by its number. */
  tabNumber: (n: number) => string;
  moveUp: string;
  moveDown: string;
  removeTab: string;
  addTab: string;
  removeTabQuestion: string;
  cancel: string;
  remove: string;
  setInCode: string;
  /** The choice that unsets a prop with no default: the component's own behaviour. */
  unset: string;
  /** The switch between a value typed in and one bound to the app's data, by the value's label. */
  bind: (field: string) => string;

  // The data picker, by the value's (or the parameter's) label.
  dataSource: (field: string) => string;
  dataEntry: (field: string) => string;
  paramFrom: (param: string) => string;
  dataGroups: Record<DataGroup, string>;
  literalValue: string;
  noData: string;
  customBinding: string;
  editJson: string;

  // The keyboard shortcuts, as a shortcuts list describes them.
  shortcutDelete: string;
  shortcutBackspace: string;
  shortcutUndo: string;
  shortcutRedo: string;
  shortcutDuplicate: string;
  shortcutMove: (way: EditorWay) => string;
  shortcutResize: (way: EditorWay) => string;
  shortcutDeselect: string;
}

const KINDS_IT: Record<JsonKind, string> = {
  array: "una lista",
  object: "un oggetto",
  string: "un testo",
  number: "un numero",
  boolean: "un sì o no",
  null: "null",
  undefined: "un valore",
};

const WAYS_IT: Record<EditorWay, string> = {
  left: "a sinistra",
  right: "a destra",
  up: "in alto",
  down: "in basso",
};

/** The editor's words in Italian: its default. */
export const ITALIAN_LABELS: EditorLabels = {
  locale: "it",
  components: ITALIAN_COMPONENTS,
  props: ITALIAN_PROPS,
  options: ITALIAN_OPTIONS,
  spacing: "Spaziatura",
  gap: "Spazio tra gli elementi",
  padding: "Margine interno",
  arrangement: "Disposizione",
  asGrid: "A griglia",
  asFlow: "In fila",
  fillHeight: "Riempi l'altezza",
  autoHeight: "Altezza dal contenuto",
  layoutKeys: { x: "Colonna", y: "Riga", w: "Larghezza", h: "Altezza" },
  undo: "Annulla",
  redo: "Ripeti",
  add: "Aggiungi",
  layers: "Livelli",
  properties: "Proprietà",
  turnSideways: "Gira il telefono per spostare e ridimensionare",
  stackedNote:
    "Alla larghezza di un telefono la pagina si impila. Sposta e ridimensiona in una vista più larga.",

  clearSelection: "Deseleziona",
  duplicate: "Duplica",
  delete: "Elimina",
  floating: "Sopra la griglia",
  tab: (label) => `Scheda ${label}`,
  emptyContainer: "Trascina qui i componenti",
  libraryWidget: "Widget della libreria",

  search: "Cerca componenti",
  noMatch: "Nessun componente trovato",
  addEntry: (name) => `Aggiungi ${name}`,
  groups: {
    Foundations: "Fondamenti",
    Actions: "Azioni",
    Inputs: "Campi",
    "Data Display": "Visualizzazione",
    Feedback: "Avvisi",
    Navigation: "Navigazione",
    Layout: "Contenitori",
    Charts: "Grafici",
  },

  moveInto: "Sposta in…",
  moveIntoTarget: (name) => `Sposta in ${name}`,
  page: "Pagina",

  selectSomething: "Seleziona un componente per modificarlo.",
  dataTab: "Dati",
  lookTab: "Aspetto",
  actionsTab: "Azioni",
  nothingHere: "Niente da impostare qui.",
  content: "Contenuto",
  text: "Testo",
  notJson: "JSON non valido",
  expected: (kind) => `Serve ${KINDS_IT[kind]}`,
  everyItem: (kind) => `Ogni elemento deve essere ${KINDS_IT[kind]}`,
  layout: "Posizione",
  notNumber: "Non è un numero",
  field: "Campo",
  fieldName: "Nome del campo",
  required: "Obbligatorio",
  tabs: "Schede",
  tabNumber: (n) => `Scheda ${n}`,
  moveUp: "Sposta su",
  moveDown: "Sposta giù",
  removeTab: "Rimuovi la scheda",
  addTab: "Aggiungi una scheda",
  removeTabQuestion: "Rimuovere la scheda e il suo contenuto?",
  cancel: "Annulla",
  remove: "Rimuovi",
  setInCode: "Impostate nel codice",
  unset: "Predefinito",
  bind: (field) => `Collega ${field} a un dato`,
  dataSource: (field) => `Origine di ${field}`,
  dataEntry: (field) => `Dato di ${field}`,
  paramFrom: (param) => `${param} da`,
  dataGroups: {
    record: "Campi del record",
    context: "Pagina",
    aggregate: "Aggregati",
    count: "Conteggi",
    api: "Letture",
  },
  literalValue: "Valore scritto",
  noData: "Nessun dato",
  customBinding: "Collegamento personalizzato",
  editJson: "Modifica come JSON",

  shortcutDelete: "Elimina la selezione",
  shortcutBackspace: "Elimina la selezione (Backspace)",
  shortcutUndo: "Annulla",
  shortcutRedo: "Ripeti",
  shortcutDuplicate: "Duplica la selezione",
  shortcutMove: (way) => `Sposta la selezione di una cella ${WAYS_IT[way]}`,
  shortcutResize: (way) => `Ridimensiona la selezione (${WAYS_IT[way]})`,
  shortcutDeselect: "Deseleziona",
};

const article = (kind: JsonKind) =>
  kind === "array" || kind === "object" || kind === "undefined" ? "an" : "a";

/** The editor's words in English. */
export const ENGLISH_LABELS: EditorLabels = {
  locale: "en",
  // The manifest's own words are English.
  components: {},
  props: {},
  options: {},
  spacing: "Spacing and arrangement",
  gap: "Gap",
  padding: "Inner padding",
  arrangement: "Arrangement",
  asGrid: "Grid",
  asFlow: "In a row",
  fillHeight: "Fill the height",
  autoHeight: "Height from content",
  layoutKeys: { x: "x", y: "y", w: "w", h: "h" },
  undo: "Undo",
  redo: "Redo",
  add: "Add",
  layers: "Layers",
  properties: "Properties",
  turnSideways: "Turn the phone sideways to move and resize",
  stackedNote:
    "At phone width the page stacks, as the exported screen will. Switch to Tablet or Desktop to move and resize.",

  clearSelection: "Clear selection",
  duplicate: "Duplicate",
  delete: "Delete",
  floating: "Over the grid",
  tab: (label) => `${label} tab`,
  emptyContainer: "Drop components here",
  libraryWidget: "Library widget",

  search: "Search components",
  noMatch: "No components match",
  addEntry: (name) => `Add ${name}`,
  groups: {},

  moveInto: "Move into…",
  moveIntoTarget: (name) => `Move into ${name}`,
  page: "Page",

  selectSomething: "Select a component to edit it.",
  dataTab: "Data",
  lookTab: "Appearance",
  actionsTab: "Actions",
  nothingHere: "Nothing to set here.",
  content: "Content",
  text: "Text",
  notJson: "Not valid JSON",
  expected: (kind) => `Expected ${article(kind)} ${kind}`,
  everyItem: (kind) => `Every item must be ${article(kind)} ${kind}`,
  layout: "Layout",
  notNumber: "Not a number",
  field: "Field",
  fieldName: "Field name",
  required: "Required",
  tabs: "Tabs",
  tabNumber: (n) => `Tab ${n}`,
  moveUp: "Move up",
  moveDown: "Move down",
  removeTab: "Remove tab",
  addTab: "Add tab",
  removeTabQuestion: "Remove the tab and its content?",
  cancel: "Cancel",
  remove: "Remove",
  setInCode: "Set in code",
  unset: "Default",
  bind: (field) => `Bind ${field} to data`,
  dataSource: (field) => `${field} source`,
  dataEntry: (field) => `${field} data`,
  paramFrom: (param) => `${param} from`,
  dataGroups: {
    record: "Record fields",
    context: "Page",
    aggregate: "Aggregates",
    count: "Counts",
    api: "Reads",
  },
  literalValue: "Written value",
  noData: "No data",
  customBinding: "Custom binding",
  editJson: "Edit as JSON",

  shortcutDelete: "Delete the selection",
  shortcutBackspace: "Delete the selection (Backspace)",
  shortcutUndo: "Undo",
  shortcutRedo: "Redo",
  shortcutDuplicate: "Duplicate the selection",
  shortcutMove: (way) => `Move the selection one cell ${way}`,
  shortcutResize: (way) => `Resize the selection (${way})`,
  shortcutDeselect: "Clear the selection",
};

/**
 * An app's words over its language's: Italian unless they say `locale: "en"`.
 * The names (`components`, `props`, `options`, `groups`) are added to the
 * language's, so an app gives only its own.
 */
export const mergeLabels = (given?: Partial<EditorLabels>): EditorLabels => {
  const base = given?.locale === "en" ? ENGLISH_LABELS : ITALIAN_LABELS;
  return {
    ...base,
    ...given,
    groups: { ...base.groups, ...given?.groups },
    components: { ...base.components, ...given?.components },
    props: { ...base.props, ...given?.props },
    options: { ...base.options, ...given?.options },
    dataGroups: { ...base.dataGroups, ...given?.dataGroups },
  };
};

/** The words the editor's parts read; `LayoutEditor` provides them. */
export const EditorLabelsContext = createContext<EditorLabels>(ITALIAN_LABELS);

export const useLabels = (): EditorLabels => useContext(EditorLabelsContext);
