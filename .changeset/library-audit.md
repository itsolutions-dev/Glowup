---
"@its/glowup-ui": minor
---

An audit of every component: two security fixes, the props that were missing beside their siblings, and defects in keyboard, screen reader and touch behaviour. No prop was removed or renamed. `testID`, `style` and `accessibilityLabel` are now also on the components that lacked them.

**Security**

- `CodeBlock` / `highlight()`: a long unclosed string, comment, number or expansion took quadratic time and froze the screen for seconds. Every rule is now linear.
- `Download`: a file name taken from the address could contain an encoded `/` or `\` (`..%2F..%2Fx`) and reach a `save` writer as a path. Separators become `_`; a bare `%` in the address no longer throws.
- `Form`: a field named `__proto__` or `constructor` no longer reads or changes an object's prototype.

**New props**

- `NumberField`: `error`, `helperText`, `required`, `onFocus`, `onBlur`, `style`, `testID`; it is empty while `value` is not a number.
- `Select`: `helperText`, `accessibilityLabel`, `onBlur` (when the list closes). `Autocomplete`: `onBlur`, `density`, `reserveHelperText`. `PinInput` and the date pickers: `onBlur`. `RadioGroup`: `required`, `helperText`.
- `disabled` on `Accordion`, `ButtonGroup`, `ChipGroup` and `Card`; `feedback` on `ButtonGroup`, `ChipGroup`, `SplitButton` and `ProgressButton`.
- `Banner`: `type="success"`, `closeLabel`. `Carousel`: `labels`. `Stepper`: `stepLabel`. `CodeBlock`: `copyLabel`, `copiedLabel`. `Table`, `DataGrid`, `TableHeaderCell`: `labels` (`TableLabels`). `Pagination` `labels`: `noPageFound`, `narrowPages`. `TableRow`: `accessibilityActions`, `onAccessibilityAction`.

**What may look or behave differently**

- A `Chip`'s label and icons take the colour that sits on its fill (a filled `primary` chip had an unreadable label), and its `style` is applied last.
- `ButtonGroup`, `ChipGroup`, `SplitButton` and `ProgressButton` now report to `onInteractionFeedback`, unless `feedback={false}`; `RadioGroup` no longer does when the selected option is pressed again.
- `Autocomplete` on the web: the arrow keys and Enter work (react-native-web kept the keys from it), Enter keeps free text until an arrow key has picked a suggestion, the list is a `listbox`, and the field follows a dense `Density`.
- `SpeedDial` in a `top-*` position keeps its button at the edge and opens downwards. `BottomSheet` leaves room for the system bar and shrinks above the keyboard.
- `Alert()` on the web is an `alertdialog` that starts on its buttons; a click outside no longer dismisses a question that has no cancel button.
- A `Link` to a path of the app goes to the `LinkProvider`'s `navigate`. Disabled `NavBar`, `NavigationRail` and `DrawerItem` items are no longer links.
- A `Table` given children draws its `tableTitle` and applies `width` and `height`. `DataGrid` row actions revealed on hover are always shown on a touch screen.
- Accessible names say more: an `Avatar` its status, `NavBar` and `Drawer` items their badge, a `Select` its several values. Tests that look for the old exact name need the new one.
- Only the outermost `ThemeProvider` draws the web scrollbars.
- `Carousel`, `Skeleton`, `Snackbar`, `SpeedDial` and `LinearProgress` respect reduced motion.

**Fixed**

- Overlays: dragging a `BottomSheet` or a `Drawer` while it closed left an invisible layer over the app; pressing the content of a `Popover` closed it on iOS and Android; one Escape closed two stacked overlays; a click in a dialog pressed the card or row it was written in; `Snackbar` and `SpeedDial` actions answered twice while leaving. Dialogs, sheets and drawers are named by their title on the web.
- Date and time pickers: typed digits survive until the field is complete, limits apply to each hour, minute and AM/PM, the last day of a range includes its whole day, and the clock can be used from the keyboard and with a screen reader.
- `Form`: a reset or an unmount drops a submission still waiting for an async rule; `Set`, `Map` and `File` values are compared properly; `reset(values)` keeps the fields' own initial values. Escape in an `Editable` no longer closes the dialog around it.
- `DataGrid`, `Table`, `Tree`, `GridLayout`, `DragDrop`: a `rowsPerPage` that is not a number, sections filled after an empty start, a row present in several sections, selected ids of branches not loaded yet, repeated ids, layout ids containing `|`, and dragging from the keyboard on the web.
- `DayTimeline`: a tap on the resize handle no longer moves the event, short events do not cover each other, and an event past the end of the grid is drawn whole.
- `LinearProgress`, `CircularProgress`, `Slider`, `Rating`: a value that is not a number is drawn as the lowest one instead of breaking the layout.
- `Image` and `Avatar` show their fallback for a missing or failed source.
- `AppBar` accepts `headerLeft` and `headerTitle` as functions; Eva icons take the colour of their style.
