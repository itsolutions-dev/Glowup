# @its/glowup-builder

A layout builder for Expo apps on iOS, Android and the web, built on [`@its/glowup-ui`](https://www.npmjs.com/package/@its/glowup-ui)
and [`@its/glowup-charts`](https://www.npmjs.com/package/@its/glowup-charts) (and `@its/glowup-pivot`, for the pivot grid): one grid document, edited by drag and drop and drawn
by the same components.

> Version 0.x: the API may still change between minor versions.

## Install

```bash
npx expo install @its/glowup-builder @its/glowup-ui @its/glowup-charts @its/glowup-pivot
```

Requires React Native 0.86 and React 19.

## What is in it

The pure core: the `LayoutDocument` (`format: "glowup-layout"`, `version: 2`), its operations, the placement engine, history,
the checker and the importer (`parseLayout`, `migrateDocument`, which reads version 1 and brings it to 2).

- **`LayoutEditor`**: the palette and the layers, the canvas and the properties of a document, with undo, redo and the keyboard,
  laid out for the window: three columns from 1400 dp, side sheets from 600 dp, a phone's arrangement below.
- **`LayoutView`**: the same document drawn live in an app, with the host's data, actions and library widgets.
- **The Glowup components**, registered when the package is imported (`Button`, `Input`, `Paper`, `Form`, `TabbedPanel`, the
  `Chart` of `@its/glowup-charts`, the `PivotGrid` of `@its/glowup-pivot`…), each with the props the inspector edits.
  `PageHeader` takes components in its actions area, and holds its `actions` (`{ label, icon?, variant?, action }[]`) and its `backAction` as data and shows each one only while
  the host can run it, so an action the host does not have is not drawn and the header keeps the others. `PivotGrid` draws the
  `PivotEngine` the host binds to its `engine` (nothing without one), as tall as its cells. A `TabbedPanel` takes a `badge` on each
  tab (a text, a number or a binding, written in the document) and a `trailing` prop (a binding to the host's node, drawn at the end of
  the tab bar).
- **`registerComponent`** for the app's own, and **`BuilderHost`** for what the app resolves: bindings, actions, library widgets.

## The document

A layout is plain JSON. Every node names a component by `type`, keeps its `props`, and sits in cells of a grid:

```json
{
  "format": "glowup-layout",
  "version": 2,
  "name": "Home",
  "grid": { "columns": 12, "rowHeight": 48, "gap": 16 },
  "items": [
    {
      "id": "n1",
      "type": "Button",
      "props": { "variant": "filled", "color": { "role": "primary" } },
      "text": "Save",
      "layout": { "x": 0, "y": 0, "w": 3, "h": 1 }
    }
  ]
}
```

A cell may be `auto`, as tall as its content (`h` is the least it takes), or `fill`, the height left under it: the last one down in its
columns, so several fill a grid while their columns do not overlap (a node placed under a fill takes the fill away). A grid's
`fitRows` (1 to 48) divides the height the page fills into that many rows in a view: `rowHeight` is the least a row gets. A cell's `yieldTo` says where its cells go when a view does not draw it: `"above"` (the default) to the nodes above it, which grow down into them, or `"left"` to the nodes just left of it within its rows, which grow wider. A node with `float: { corner }` sits over its grid at
that corner. `FAB` and `SpeedDial` can only float: the palette and a drop place them floating, a flow container refuses them, the
importer sets a float on one that has none, and `checkDocument` reports one placed in a cell. A text may be bound (`"text": { "$bind": {...} }`), and `rules` colour or hide a node when the host says their `when` holds.

A container places its children in the cells of its own grid (as many columns as it is wide). A flow container (`Stack`, `VStack`,
`HStack`, `Toolbar`, `CardActions`, `ListSection`, `FormControl`) keeps them in order instead, unless the node has `columns`: then it is a
grid like the others (`setArrangement(doc, id, "grid" | "flow")`, «Disposizione» in the inspector; `arrangementOf(node)` tells which).
A new container of any of these starts as a grid (a saved one keeps what it has); `PageHeader` is such a container: its actions area takes components. A container's `gap` and `padding`, and the
grid's `gap` and `padding`, are dp on `SPACING_SCALE` (0, 4, 8, 16, 24, 32); left out, a container takes the page's gap and its
component's own padding, and the page has no padding. New containers start at 8 (the stacks and `Box`: no padding). Inside a container
a row is `grid.rowHeight`, or 48 when `fitRows` divides the page.

`emptyDocument(name)` starts one; `parseLayout(text)` reads a file and keeps all of the above (and brings a version 1 document to 2
with `migrateDocument`); `checkDocument` lists what is wrong with a document (cells that overlap, a child its container does not
accept, a fill with a node under it, a `fitRows` out of range…), empty when it is sound.

## Register a component

The Glowup components are registered already. An app adds its own with `registerComponent`, once, before a layout is drawn or
edited. An entry says what the component is, what it holds, its starting props and size, and which props the inspector edits.

```tsx
import { registerComponent, type PropDescriptor } from "@its/glowup-builder";
import { CustomerCard } from "./CustomerCard";

const props: PropDescriptor[] = [
  {
    name: "title",
    label: "Title",
    control: "text",
    group: "data",
    bindable: true,
  },
  {
    name: "tone",
    label: "Tone",
    control: "select",
    group: "look",
    default: "neutral",
    options: [
      { value: "neutral", label: "Neutral" },
      { value: "success", label: "Success" },
    ],
  },
  { name: "onOpen", label: "On open", control: "action", group: "actions" },
];

registerComponent({
  type: "CustomerCard",
  kind: "leaf",
  defaultProps: { tone: "neutral" },
  defaultSize: { w: 4, h: 3 },
  minSize: { w: 2, h: 2 },
  palette: { group: "Customers", icon: "account-outline" },
  props,
  render: CustomerCard,
  fits: ["list", "detail"],
  mock: () => ({ title: "Mario Rossi" }),
});
```

| Field                                    | Meaning                                                                                                                                                                                                                                                                                    |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `type`, `kind`                           | The name in the document, and what it is: `"grid"` or `"flow"` container, `"text"`, `"leaf"` or `"tabs"`.                                                                                                                                                                                  |
| `accepts`, `direction`, `form`           | A container's accepted child types (left out, any); a flow container's axis, `"column"` or `"row"`; `true` for the one Form container, which binds the fields inside it.                                                                                                                   |
| `defaultProps`, `defaultSize`, `minSize` | The props and the size, in cells, of a node just added, and the least it can be resized to.                                                                                                                                                                                                |
| `defaultText`                            | A `"text"` component's starting label: its text is a child, edited apart from its props.                                                                                                                                                                                                   |
| `controlled`, `field`                    | A field component's value and change props: `controlled` holds the value in state outside a Form (`{ value, onChange, initial }`), `field` is how a Form binds it (`{ valueProp, trigger, initial, control? }`).                                                                           |
| `palette`                                | The group it is listed under, and its icon.                                                                                                                                                                                                                                                |
| `props`                                  | One `PropDescriptor` per prop the inspector edits: `name`, `label`, `control` (`"text"`, `"number"`, `"boolean"`, `"select"`, `"color"`, `"icon"`, `"binding"`, `"action"`, `"json"`), `group` (`"data"`, `"look"`, `"actions"`), `options`, `default`, `appliesWhen`, `bindable`, `type`. |
| `render`                                 | The component drawn; left out, the one of the same name in `@its/glowup-ui`.                                                                                                                                                                                                               |
| `fits`                                   | The surfaces (`"page"`, `"list"`, `"header"`…) the palette offers it on; left out, all of them. It is matched against the `fits` of the `LayoutEditor`.                                                                                                                                    |
| `hasContent(props, host)`                | In a view, whether the node has anything to show given its resolved props: `false` and it is not drawn, and a container whose children are all undrawn is not either. The canvas draws every node and never asks. Left out, always drawn.                                                  |
| `bounded`                                | The node is exactly its rows tall and clipped, and never scrolled by the grid: it is given the height and scrolls on its own (a list, a table).                                                                                                                                            |
| `mock`                                   | Sample props for the canvas, where the real ones need data the editor does not have. A view never uses them.                                                                                                                                                                               |
| `inspector`                              | A component of its own in place of the generic prop list.                                                                                                                                                                                                                                  |

A descriptor's `type` is the prop's type as written (`"ColorRole"`, `"Option[]"`). It tells a `color` prop that takes the name of a
role (`ColorRole`, `ButtonColor`), which then gets `"primary"`, from one that takes a colour, which gets the theme's value; left out,
only options that are all role names tell it. It also says what a bound value must be: a list for `"Option[]"`, any value for `T`.

`unregisterComponent(type)` removes an entry, and a second `registerComponent` with the same `type` replaces the first.

## The host

The document holds no data and no code: a bound prop is `{ "$bind": {...} }`, an action is `{ "$action": { "use": "customer.open" } }`.
What they mean is the app's, told to the builder through a `BuilderHost`.

```tsx
import { useMemo } from "react";
import type { BuilderHost } from "@its/glowup-builder";

// A new host whenever the data it answers from changes, and only then.
const host = useMemo<BuilderHost>(
  () => ({
    // `undefined` is an absent value: a bound prop is left out.
    resolveBinding: (binding) => values[String(binding.field)],
    actionAvailable: (action) => action.use in actions,
    runAction: (action) => actions[action.use]?.(action.params),
    // A saved widget of the app's library, by the `ref` of a `Library` node.
    resolveLibrary: (ref) =>
      library.find((widget) => widget.id === ref)?.node ?? null,
    // The data the inspector offers, and the reads of `api` bindings (below).
    dataCatalog: catalog,
    resolveApi: (source, params) => reads[source](params),
    // Your own control for a binding, in place of the catalog's picker.
    // BindingField: FieldPicker,
    ActionField: ActionPicker,
  }),
  [values, actions, library],
);
```

**A host is read once per object.** `LayoutView` and the canvas keep every node's answers for as long as the host object (and the
theme) stay the same: a host that keeps its identity while its data changes goes on drawing the old values, and one built anew on
every render resolves every node again each time and gives every action a new function. Build it with `useMemo` over the data it
answers from, as above; a value that arrives later (a count, an aggregate) comes with a new host.

A bound text the host cannot give, or an action it cannot run, hides its node; a bound prop it cannot give, or gives in a shape the
prop does not take (an object for a text, a text for a list), is left out, and the node is still drawn. A host that throws is read as
one that does not know: the page is never broken by it. `emptyHost` resolves nothing, for a page with only literals.

### Data without JSON

With a `dataCatalog` the inspector draws a picker for every data prop: the source (record, page, aggregates, counts, reads), then
the entry, offering only the types the prop takes (`acceptedTypes`, or the descriptor's `accepts`), then the entry's parameters.

```ts
const catalog: DataEntry[] = [
  {
    id: "sales",
    label: "Sales by month",
    group: "api",
    type: "list", // "text" | "number" | "boolean" | "date" | "list" | "record"
    binding: { kind: "api", source: "sales", path: "months" },
    params: [{ name: "year", label: "Year", type: "number", fromPage: true }],
  },
];
```

The document stores `{ "$bind": { "kind", "source", "path", "params" } }`, never an address. Every kind but `api` goes to
`resolveBinding`. An `api` one goes to `resolveApi(source, params)`, which returns a promise: a `Skeleton` (or the component's own
loading state) is drawn meanwhile, `path` is read from the answer, a rejection leaves the empty state, and each source with its
parameters is asked once for the life of a view (`apiScope`, a branch or a tenant, asks again when it changes).

**Colours are never values.** A `color` prop holds a role of the theme, `{ "role": "primary", "variant": "container" }` (`variant`
is `"main"` by default, `"container"` or `"onContainer"`), and is turned into the colour of the current theme and scheme when the
node is drawn, so a saved layout follows a change of palette. `colorOf` and `themeRoles` of `@its/glowup-ui` read them. A prop that
takes the name of a role (`ColorRole`, `ButtonColor`) gets the role's name.

## View a layout

```tsx
import { LayoutView } from "@its/glowup-builder";

<LayoutView document={document} host={host} />;
```

`fillHeight` is the height, in dp, the page fills: the node marked `fill` takes what is left of it under the rows above it; left out,
the height the parent gives. `document.grid.fitRows` divides that height into rows. A tab is picked by the reader and a field outside a form keeps its own value.
A node that is not drawn (the host hides it, an action is not available, `hasContent` is `false`) gives its cells back on a grid: a
fixed neighbour grows into the rows it left free beneath it, a hidden `auto` node takes no height and what is under it rises, and a
hidden node with `yieldTo: "left"` gives its columns to the nodes just left of it within its rows (`reclaimHidden`); in a stack the rest close up. A node that throws while it is drawn
(a component given a value it cannot take) is not drawn either, and the rest of the page stays; `onError(node, error)` is told, for
the app's log. On the canvas such a node is a placeholder named by its type, still selected and edited.

## Edit a layout

```tsx
import { Button } from "@its/glowup-ui";
import { useState } from "react";
import {
  LayoutEditor,
  ENGLISH_LABELS,
  emptyDocument,
} from "@its/glowup-builder";

const Editor = () => {
  const [document, setDocument] = useState(() => emptyDocument("Home"));
  return (
    <LayoutEditor
      document={document}
      onChange={setDocument}
      host={host}
      fits="page"
      labels={ENGLISH_LABELS}
      pageSize={{ width, height }}
      toolbarEnd={<Button onClick={() => save(document)}>Save</Button>}
    />
  );
};
```

The app keeps the document and the editor reports each change through `onChange`. A document the editor did not report (an import, a
rename) is taken in as one undo step; a new `key` starts another layout, with a history of its own.

| Prop                          | Meaning                                                                                                                                                                                                                                                                                                   |
| ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `document`, `onChange`        | The layout, and each change of it: an edit (with a container grown to hold what it put there), an undo, a redo. Opening, measuring or drawing a document is none: an `auto` or `fill` container is drawn to its height, never written.                                                                    |
| `host`                        | Resolves the canvas's bindings and library widgets, and draws their fields in the inspector.                                                                                                                                                                                                              |
| `fits`                        | The surface edited: the palette offers the components that fit it.                                                                                                                                                                                                                                        |
| `labels`                      | Any of the editor's words (`EditorLabels`), over the Italian ones; `ENGLISH_LABELS` is the English set. `components` (by type), `props` and `options` (by the manifest's label) and `groups` are added to the language's: an app gives only its own widgets' names.                                       |
| `pageSize`                    | `{ width?, height }`, in dp: the area the app draws the document in (the height it passes `LayoutView` as `fillHeight`). The canvas's page is that wide and tall, so rows and fills come out as the view's; left out, as tall as the canvas. A node resized down to the page's last row is set to `fill`. |
| `extraPalette`                | The app's own groups (`PaletteGroup[]`, each item a prepared node), listed before the components: its library of widgets.                                                                                                                                                                                 |
| `selectionActions`            | `(node) => SelectionAction[]`: the app's actions on the selected node, on the canvas and in the properties' header.                                                                                                                                                                                       |
| `toolbarStart`, `toolbarEnd`  | The app's buttons at the start of the toolbar, before the layout's name, and at its end, after undo and redo.                                                                                                                                                                                             |
| `phonePreview`, `canvasWidth` | The page at a phone's width, stacked: nodes are selected, not moved; and the page's width in dp, when not a phone's.                                                                                                                                                                                      |
| `keyboardShortcuts`           | Binds Delete, Ctrl+Z, the arrows and the rest on the web (`editorShortcutList` lists them). False while a dialog covers the editor.                                                                                                                                                                       |

On a phone the editor stacks the page and offers selection only: moving and resizing need the width of a tablet.

## Limits, on purpose

- **The editor draws the real components, inert.** A component that needs data the editor does not have takes a `mock`.
- **The document keeps no colour value and no code.** A colour is a role; data and actions are named and resolved by the host.
- **No collaboration and no server**: the app saves the document wherever it keeps it.
