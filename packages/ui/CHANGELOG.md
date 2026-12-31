# @its/glowup-ui

## 0.17.0

### Minor Changes

- 532c013: An audit of every component: two security fixes, the props that were missing beside their siblings, and defects in keyboard, screen reader and touch behaviour. No prop was removed or renamed. `testID`, `style` and `accessibilityLabel` are now also on the components that lacked them.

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

## 0.16.1

### Patch Changes

- 4d9fdee: `Paper elevation={5}` is `surfaceContainerHighest`, as every other elevated surface has been since 0.13.0. `Paper` kept its own table of levels, where level 5 was still `surfaceDim`: darker than the page in dark mode, so the highest level looked like the lowest. It now reads the tone and the shadow from the same table as `Drawer` and `HoverCard`; the shadows are unchanged. A fractional `elevation` is rounded to the nearest level (it used to fall back to level 0 with no shadow).
- 94cd82f: README: `getGlowStyles(theme, isActive, error?)` takes the field's error message as its third argument, not a `variant`; `StatusBadge` lists all five values of `type` (`info` and `neutral` were missing) and its `toneFrom` prop. Documentation only, no code change.

## 0.16.0

### Minor Changes

- af2e3e6: `Drawer` takes `density`: `"dense"` fits a long menu, with a row every 36 px instead of 56 (a 32 px pill with 2 px of space above and below, so a hovered item does not touch the selected one), 20 px icons, tighter section titles and a 56 px rail when `collapsed`. Collapsible sections and groups work as before. Like `Button`, `Input` and `DataGrid`, it follows the `ThemeProvider`'s `density` when left out: an app that sets `density="dense"` on its `ThemeProvider` gets the compact drawer too; pass `density="normal"` on the `Drawer` to keep the old one.

## 0.15.0

### Minor Changes

- 3e73f25: `Select` takes `required`, which marks its label with `*` as the other fields do.

### Patch Changes

- 3316906: Fixes found by measuring the CRM on the web:

  - **The focus ring shows for the keyboard only.** On the web a clicked `DrawerItem`, `NavigationRail` destination, `IconButton`, `Tree` row, `Slider` or `DataGrid` section header kept a blue ring until the next click elsewhere: they now draw it only when the browser would (`:focus-visible`, reached with Tab). On iOS and Android nothing changes.
  - **A `DrawerItem`'s ring is drawn inside the pill**: in a collapsible `DrawerSection` the section clipped it at the sides.
  - **A `Drawer` sheet lines up its title, body and buttons.** With `showCloseButton` or `actions` the title started 16px from the edge, the content 24px and the `actions` buttons 28px (a `Button`'s own 4px margin on top of the row's padding): all three now start at 24px.
  - **A collapsed `Drawer` centres its icons on the web.** The browser's scrollbar took 10px from the 72px rail and the icons sat 5px left of centre, under a centred logo; collapsed, the list scrolls without drawing a bar.
  - **An outlined `Button` is the size of a filled one.** Its 1px outline was added to the padding, so it stood 2px taller (50 against 48, 38 against 36 dense) beside a filled button.
  - **Every text uses the palette's font.** With a brand palette (Databeasy's Roboto) a few came out in the system font: `Avatar` initials, a `Badge` count, an `Input`'s `prefix` and `suffix`, a `StatusBadge` label and a `Table` header. Sizes and weights are unchanged, and so is the default palette.

- 3e73f25: `RadioButton`: in a narrow parent, such as a table cell, the label wraps instead of running past it.
- 3e73f25: `TableRow` (and so `Table` and `DataGrid` rows): on the web a press inside a portal a cell opened, such as a dialog, no longer presses the row.

## 0.14.0

### Minor Changes

- 9a0925b: New component **`PrevNext`**: a label between a "previous" and a "next" arrow, the day, week or month a screen steps back and forth (the CRM hand-built it five times). A string `label` is drawn in `labelVariant` (default `labelLarge`), any other node as given; each side is disabled on its own (`previousDisabled`, `nextDisabled`) and named for screen readers (`previousLabel`, `nextLabel`, default "Previous" / "Next"); `size` (`small` | `medium`) sizes the two `IconButton`s, `fullWidth` puts them at the edges with the label centred. On iOS and Android the arrows reach the 48 dp touch target through their hit area, without growing the row; the label is a polite live region (Android, web) and a new string label is announced on iOS. `IconButton` gains `hitSlop`, passed to its `Pressable`.

## 0.13.0

### Minor Changes

- 28f3855: Accessibility and keyboard fixes, each reproduced in a failing test first:

  - **Text fields say which field they are on Android.** TalkBack reads a filled edit box as its text and drops its description, so a filled `Input` was "mario@rossi.it, Edit box" with no "Email"; an empty one was "Username, , Edit box". `Input`, `InputArea`, `PasswordField` and `NumberField` now tie the field to its label (`accessibilityLabelledBy`) on Android: "mario@rossi.it, Edit box for Email". The value is no longer copied into `accessibilityValue` on any platform: the edit box exposes its own text.
  - **The keyboard's return key submits a `Form` on iOS and Android**, as Enter does on the web: in an `Input` inside a `Form`, unless the form or every submit button in it is disabled. An app that passes its own `inputProps.onSubmitEditing` (to move to the next field, say) keeps it, and the form is left alone.
  - **Escape closes a popover, not the dialog under it.** A date picker, an `Autocomplete` list, a `Tooltip` or a `HoverCard` inside a `Dialog` closed on the Escape keydown and the dialog closed on the keyup of the same press. One Escape now closes one thing.
  - **`FormField`'s function child is typed.** `FormFieldChildProps` was `any`, which switched off prop checking for the whole element (`<Input lable="Email" {...field} />` compiled). It now follows `valuePropName`, `trigger` and `control`. Code that read a prop the field does not hand over now fails to compile.
  - **`Pagination`**: the current page is no longer disabled (it was announced as unavailable and skipped by Tab); pressing it does nothing, and on the web it is `aria-current="page"`. The pager is a `navigation` landmark named "Pagination", not a `menubar`.
  - **`SpeedDial`**: the trigger is "Open actions" / "Close actions" and each action is named by its label (they were "plus FAB", "pencil FAB"); the label card beside an action is not read a second time; closed actions are hidden from screen readers and out of the web tab order.
  - **`Snackbar` and `Banner` are announced on iOS**, which has no live regions (VoiceOver never heard them). A `Banner` is announced when it appears or its message changes, not when the screen opens with it. On the web `Banner` is `role="status"`, not an alert that interrupts.

- 31ad7b2: Accessible names for an interface not in English: `Pagination` `labels` (`pagination`, `previous`, `next`, `first`, `last`, `page` with `{{page}}`, `selectPage`, `searchPage`), `SpeedDial` `openLabel` / `closeLabel`, `Snackbar` `closeLabel` and `ToastProvider` `closeLabel`. On the web a disabled `Select` option and a disabled `Menu` item now carry `aria-disabled` (react-native-web dropped it), and `Select` and `Menu` draw up to 100 entries at once, virtualising only longer lists, so every option can be found without scrolling.
- f80f5c6: `ConfirmDialog` is removed, with its `ConfirmDialogProps` type and no alias: `AlertDialog` now does its job.
  Migrate: `confirmText` -> `actionText` (default `OK`, was `Confirm`), `onConfirm` -> `onAction`, and `cancelText`
  has no default any more (pass it to keep the Cancel button). `title`, `message`, `destructive`, `icon` and
  `slotStyles` keep their names. `dismissable` (default `true`) becomes `disableBackdropClick={false}` plus
  `disableEscapeKeyDown={false}`: an `AlertDialog` ignores the backdrop and Escape unless you turn that on.
  `AlertDialog` gained `icon`, a hero glyph above the title that replaces the `severity` icon.
- df85d35: Fixes for bugs that broke an app:

  - **Escape on the web closes only the top dialog, once.** `Dialog` and the swipeable `Drawer` listened for Escape themselves on top of react-native-web's `Modal`, which already handles it for the topmost modal: one press called `onClose` twice and closed every dialog of a stack.
  - **A date or time picker seeded open (`defaultOpen`) no longer throws in a statically exported page.** Its docked popover was portalled during the server render, where there is no `document`; it now appears once the page runs in the browser.
  - **`Alert()`**: on iOS and Android it calls the system alert directly, so one raised before the `AlertProvider` mounts is no longer lost (on the web it waits and shows when the provider mounts). On the web a second alert waits behind the first instead of replacing it, and Escape answers with the `cancel` button's `onPress`.
  - **Enter on the web** no longer submits a `Form` that is `disabled`, or whose submit buttons are all `disabled`.
  - **`ProgressButton`** takes `type="submit"`, so it can submit a `Form`.
  - **`NumberField`** has no hidden range: without `min` and `max` it used to clamp to 0..100 in silence (a price of 250 came back as 100, and no negative number could be typed). It takes decimals typed with a point or a comma, and a fractional `step` adds up without floating-point noise (0.1 + 0.2 is 0.3). Set `min={0}` and `max={100}` to keep the old limits.
  - **`Table`** keys a row by its `id` when it has one, so a row's local state (a field being typed in, a toggle) follows the record through a sort or a filter instead of staying at the position.
  - **`Select`** ticks the selected option when its value is `0`, `""` or `false`.
  - **`PinInput`** fires `onComplete` only when every cell holds a character: typing a later cell first no longer completes the code with blanks.

- 1e7adb9: `Autocomplete` gains a server search and a chosen option kept apart from the text. `onSearch(text)` is called after the user stops typing for `debounceMs` (default 300) once `minChars` is reached, and with `""` on clear; with it the options are no longer filtered again by label. `selected` / `onSelectedChange` carry the chosen option (and `null` when the text moves away from it or the field is cleared). `allowCustomValue={false}` makes leaving the field put back the chosen label, or empty it. Defaults are unchanged.
- 2ba3f21: `Button` and `IconButton` take `badge`, a count drawn with `Badge`: after the label on a `Button`, on the top-right corner of an `IconButton`. It is hidden at 0, capped like `Badge` (99+), and exposed to assistive tech as the button's value. A "filters" button with the number of active filters is `<Button iconName="filter-outline" badge={count}>Filters</Button>`.
- 88e4848: Add `CaptionValue`: a caption and its value, stacked or in a row (`direction`, `reverse`), with a `fallback` for an empty value (`0` counts as a value), `omitCaption`, `captionColor` / `valueColor`, `gap` and `numberOfLines`. Text is drawn in the theme's type and any other node as given.
- 2de68fb: Additions found by building a report screen with the library. Nothing changes for code that doesn't use them:

  - **`Card` takes `selected`**: a primary border for the chosen card of a set, drawn without moving the content (the border takes its width from the padding), and the state reaches screen readers (`aria-pressed` on the web, selected on iOS and Android). Left out, the card is as before.
  - **`Select` options no longer need an `id`**: an option without one is keyed by its `value`, so `{ label, value }` is enough.
  - **`Tooltip` takes a node as `content`**, for a rich tooltip whose body is laid out (a small sum, a list). A node never names the anchor for screen readers: give the tooltip a `title` for that.
  - **`gradientStyle(from, to, angle?)`**: a linear gradient as a style, drawn by React Native itself on iOS and Android (no extra package) and by CSS on the web; the start colour is also the background colour, the fallback. The brand gradient is `gradientStyle(theme.colors.primary, theme.colors.tertiary)`: with the `databeasy` palette that is the CRM's blue into green.

- 17e8b6d: The theme carries a palette for data: `theme.charts` (type `ThemeChartTokens`), apart from the UI roles and the same under every brand palette.

  - `categorical`: eight series colours, to use in order and never cycled; the order keeps neighbours apart for colour-blind readers.
  - `sequential`: one hue (blue), light to dark, for a magnitude.
  - `diverging`: `negative` (red), `neutral` (grey) and `positive` (blue).

  Light and dark are each their own steps, validated for colour-blind separation and contrast against the light and dark surfaces of every built-in palette. On light surfaces aqua, yellow and magenta (and orange on a container) sit below 3:1, so a chart that uses them should also show labels or a table view.

  A `Theme` built by hand needs the new `charts` field.

- 1e80d3e: `BottomSheet` and `Drawer` `closeText` (the close button and the scrim) and `Drawer` `backText`; `Breadcrumbs` `separatorText`, text between the items instead of the glyph. A `Select` is named by its label and then its value ("Contact type, Email"), so it is found by its label. A `Dialog` whose backdrop does not close it draws an inert scrim that never takes focus.
- 1eaa18f: **Breaking:** the first batch of the component API rename. Only the components listed here change; the rest keep `onPress`, `mode`, `onValueChange` and `multiSelect` until their own batch.

  Renames, on `Button`, `ProgressButton`, `IconButton`, `Chip`, `ChipGroup`, `FAB`, `Card`, `Avatar`, `Typography`, `Input`, `Select`, `Switch`, `SearchBar`, `PinInput`, `Autocomplete`:

  - `onPress` -> `onClick` (`Button`, `ProgressButton`, `IconButton`, `Chip`, `FAB`, `Card`, `Avatar`, `Typography`)
  - `mode` -> `variant` (`Button`, `ProgressButton`, `IconButton`, `Chip`, `ChipGroup`); `ButtonMode` -> `ButtonVariant`, `IconButtonMode` -> `IconButtonVariant`
  - `tone` -> `color` (`Button`); `ButtonTone` -> `ButtonColor`
  - `onValueChange` -> `onChange` (`ChipGroup`, `Switch`); `multiSelect` -> `multiple` (`ChipGroup`, `Select`)
  - `onChangeText` -> `onChange` (`Input`, `SearchBar`, `PinInput`, `Autocomplete`)
  - `onSelect` -> `onChange` (`Select`). `Autocomplete.onSelect` is gone: `onSelectedChange` fires on every pick, and with `null` when the choice is cleared. `Autocomplete.debounceMs` -> `debounce`.
  - `Button.iconPosition` is `"start" | "end"` (was `"left" | "right"`); `Card.Title` `left`/`right` -> `startIcon`/`endIcon`; `SearchBar.leadingIcon` -> `icon`; `Input.numberOfLines` -> `rows`.
  - `Toggle` -> `Switch` (`SwitchProps`), `Spinner` (the number stepper) -> `NumberField` (`NumberFieldProps`).
  - `AnimatedFAB` is removed: use `<FAB variant="animated">`. `FAB.size` is `"small" | "medium" | "large"` (`"regular"` is `"medium"`), and `size="extended"` is `variant="extended"`.
  - `DatePickerInput`, `DateRangePicker`, `Calendar`, `ClockPicker` and `ClockDial` are no longer exported. Use `DatePicker` (`inputEnabled`, `selectionMode="range"`) and `TimePicker`; `variant="static"` on `DatePicker`, `TimePicker` and `DateTimePicker` draws the calendar or the clock inline, with no field or dialog, and reports every selection through `onChange`.

  Added:

  - `Typography`: `variant` takes `h1`-`h6`, `subtitle1`, `subtitle2`, `body1`, `body2`, `button`, `caption`, `overline` (the M3 role names still work), plus `color`, `fontSize`, `nowrap` and `align`.
  - `Button`, `IconButton`, `Chip` and `Badge` take `color` roles (`primary`, `secondary`, `tertiary`, `error`, `success`, `warning`, `info`, `neutral`). `IconButton` takes `title`, a tooltip (its wrapper is not a second accessibility element, so a screen reader still reaches the button; `Tooltip` takes `anchorAccessible` for the same). `Chip` takes `size="large"` and `border` (`rounded`, `squared`, `circular`). `Badge` takes `position`.
  - `FAB`: `variant` (`icon`, `extended`, `animated`) and `size`.
  - `Input`, `Select` and `Autocomplete`: `variant="filled"` is now a tinted box with its border only while focused or in error, like `PinInput`'s cells, and says nothing about the label. Where the label sits is `labelPlacement` alone, `"outside"` by default for both variants (before, `filled` put it inside); `Select` takes `labelPlacement` too.
  - `Input`: `labelPlacement`, `fullWidth`, `rows`. `Select`: `fullWidth`, `nullable`, `emptyMessage`, `disabledOptions`. `Autocomplete`: `variant`, `labelPlacement`, `fullWidth`, `defaultOptions`, `multiple`. `PinInput`: `variant`. `SearchBar`: `debounceTime`, `showLoading`. `Switch`: `label`, `labelPlacement`, `size`.
  - New `CheckboxGroup`: options, an array `value`, `onChange` and `direction`.
  - `Avatar`: `size` also takes `"small" | "medium" | "large"`, and its `name` shows as a tooltip. `Rating`: `interval` (`0.5` or `1`), `icon`, `required`, and a hover preview.

  New `ViewportProvider` (`width`): everything under it that asks for the window width (`useBreakpoint`, `Grid`'s columns, the date pickers' choice of dialog or popover) sees that width instead, so a phone frame inside a desktop page can show the phone behaviour.

  Date and time pickers: on the web the default variant opens docked to the field on a mouse and as a centred dialog (as native does) on a touch device or in a window narrower than 600 px; `presentation` (`"auto"`, `"popover"`, `"dialog"`) overrides it. The docked popover is placed once, for the tallest of its steps, and no longer jumps across the page when picking a day moves a date-and-time picker on to the time. `fieldVariant` (`"outlined"`, `"filled"`) gives the picker's field the look of `Input`'s `variant`. The calendar header is one control, the visible month and the year, and in a range the days between the first day and the one under the pointer are shaded as a preview. A date-only popover no longer shows a scrollbar. No Cancel or Next button (dismiss by tapping outside, back or Escape); in `datetime` a day tap moves on to the time by itself; the pencil toggle is gone; "Today" is an outlined button between the month arrows. `labels` loses `cancel`, `next`, `switchToKeyboard`, `switchToCalendar` and `switchToClock`.

- ca05fa2: **Breaking:** the second batch of the component API rename. Only the components listed here change; the rest keep their current props.

  Renamed components (the old names are gone, `*Props` types follow):

  - `Modal` -> `Dialog` (`DialogProps`), `TopAppBar` -> `AppBar` (see below), `NavigationBar` -> `NavBar`, `NavigationDrawer` -> `Drawer`.
  - `SideSheet` is removed: use `<Drawer position="right" variant="swipeable">`.
  - `Center` is removed: use `<Box variant="centered-flex">`.

  Renamed props:

  - `Dialog`: `size` -> `width`. `dismissable` is replaced by `disableBackdropClick` and `disableEscapeKeyDown`; `onDismiss` is gone, `onClose` is the one callback.
  - `NavBar`: `onItemPress` -> `onClick`. `Drawer`: `onDismiss` -> `onClose`; `DrawerItem` and `DrawerSection` `onPress` -> `onClick`.
  - `BottomSheet`, `Menu`: `onDismiss` -> `onClose`. `Menu` items: `onPress` -> `onClick` (also on `SplitButton`'s items, which are menu items).
  - `Snackbar`: `type` -> `severity` (`SnackbarType` -> `SnackbarSeverity`); `useToast()` actions are `{ label, onClick }`.
  - `Accordion`: `startExpanded` -> `expanded`, `onPress` -> `onClick`. `Pagination`: `page` -> `activePage`, `onPageChange` -> `onChange`. `Stepper`: `onStepPress` -> `onClick`.
  - `Stat`: `invertTrendColors` is replaced by `trendColor`. `CaptionValue`: `label` -> `caption`, and an empty value shows "N/A" instead of an em dash.
  - `ListItem`: `children` -> `primaryText`, `secondary` -> `secondaryText`, `leading` -> `icon`, `trailing` -> `action`, `onPress` -> `onClick`, `itemTextStyle` -> `primaryTextStyle`, `itemSecondaryTextStyle` -> `secondaryTextStyle`. `TableRow` and `TableHeaderCell`: `onPress` -> `onClick`.
  - `Box`: `row`, `flex`, the `p*` and `m*` shorthands and `bg` are gone: use `padding`, `margin` (px), `background` and `variant`. `Stack`, `HStack` and `VStack`: `gap` -> `spacing`.

  Changed behaviour:

  - `Table` is data driven: `columns` (`{ id, label, alignment, fallback, width }`) and `data` draw the whole table, with `tableTitle`, `width`, `height` (the header stays put while the body scrolls), `rowsPerPage` (a `Pagination` under it; without it, one scrolling page), `hover`, `selected`, `emptyMessage` and `onClick(row, index)`. `TableHead`, `TableRow`, `TableCell` and `TableHeaderCell` stay as building blocks, and `Table` still takes them as `children` when there are no `columns`.
  - `Accordion` `expanded` is the initial state and follows the prop when it changes. `Stat`'s trend defaults are `success` for up and `error` for down, and `Pagination`'s default shape is now a rounded square (`variant="circular"` is the old circle).
  - `Dialog`'s close button is an icon in the header (`closeIcon`) instead of a "Close" text button under the body, which stays only for a dialog with neither `actions` nor `closeIcon`. `Snackbar` `variant="contained"` uses the `main` colours of its severity.
  - `Grid` takes a `container` and items with `size`, and the default `spacing` is `"s"`. `Drawer` positions are physical, not mirrored in right-to-left languages.
  - `AppBar` is one component: the `TopAppBar` props (`variant` `"small"`, `"center"`, `"medium"`, `"large"`, `leading`, `actions`, `subtitle`, `elevated`, `safeArea`) and, as before, react-navigation's header contract (`navigation`, `options`, `route`, `back`).

  Added:

  - `Dialog`: `width` (`"xs"`, `"sm"`, `"md"`, `"lg"`), `height`, `form` with `onSubmit`, `closeIcon`, `disableBackdropClick`, `disableEscapeKeyDown`, `slotStyles`. `ConfirmDialog`: `slotStyles`. New `Form` (`onSubmit`; a real `<form>` on the web) and `Button` `type` (`"button"`, `"submit"`).
  - `Popover` and `Menu`: `anchorPosition` (`{ vertical, horizontal }`). `Menu`: `dividers`, `selected` (the `id`s drawn as selected) and `onClick(item)`.
  - `Snackbar`: `severity` `"success"` (green) and `"info"` (blue), `variant` (`"contained"`, `"outlined"`), `position`, `action`, and `onClose` for a snackbar that stays until it is closed (`onDismiss` is the timeout).
  - `Drawer`: `variant` (`"static"`, `"swipeable"`), `position` (`"left"`, `"right"`, `"top"`, `"bottom"`) and `elevation`. `AppBar`: `paper`.
  - `Tabs`: `variant` (`"standard"`, `"rounded"`), `showBorders`, `size`, `fullWidth`, `height`, `width`, `color`. `Stepper`: `direction` (`"row"`, `"column"`). `Pagination`: `pageSelect` (a searchable page list), `color`, `variant`, `size`, `disabled`.
  - `ListItem`: `disabled` and `testID`. `Stat`: `direction` (`"column"`, `"row"`) and `trendColor`. `CaptionValue`: `width`, `height`, `flex`, `padding`, `enableCopy`, `onCopy`, `showTooltip`, and `captionColor`/`valueColor` take a colour string as well as a theme token.
  - `CircularProgress`: `label`, `labelPosition`, `trackColor`. `LinearProgress`: `label`, `labelPosition` (also inside the bar), `width`.
  - `Box`: `padding`, `margin`, `background` and `variant` (`"standard"`, `"flex"`, `"column-flex"`, `"centered-flex"`, `"full-page-flex"`, ...), `style`. `Stack`: `dividers`, `spacing`, `style`. `Grid`: `columns`, `autoSize`, `spacing`, `size`, `wrap`.
  - New `IFrame` (an `iframe` on the web, a notice on iOS and Android) and `Blink` (pulses its children; honours reduced motion).

  Fixed:

  - On the web a standard `IconButton` (no background) turned into a solid disc, glyph hidden, while hovered or pressed: `getStateColor` mixed the state layer into the `transparent` keyword and got it back opaque. The state layer now keeps its own 8% / 12% opacity.
  - `CircularProgress` no longer makes React warn on the web about a non-boolean `collapsable` attribute on its ring (`Animated` marks the SVG circle `collapsable={false}` and react-native-svg wrote it on the DOM `<circle>`).

- ccf2327: Add `density="dense"` to `Input`, `Select` and `Button`, for desktop forms and tables: a 40 px field (was 56 / 52), a 36 px button (was 48), 14 px text and less space below a field. `Input`'s `minHeight` still overrides the height. `normal` is unchanged.
- 6cbdb05: Fixes found by building the CRM's customer detail with call outcome using the library alone (checked on the web at 1440 and 390 px and on the Android emulator):

  - **Fields stay above the on-screen keyboard in a `Dialog`, `BottomSheet` or side sheet.** A `Modal` is a window of its own, which Android does not resize for the keyboard: in a full-screen dialog the notes field was half hidden and the Confirm button sat behind the keyboard, out of reach. The window now gives up the room the keyboard takes.
  - **`NavBar` clears the gesture bar.** It pads the bottom safe-area inset, as `AppBar` pads the top one (on Android 15, which draws apps edge to edge, its labels sat under the gesture bar). `safeArea={false}` turns it off.
  - **A date can be typed as digits only** (`05112026`, `051126`): they are read in the locale's field order. They were rejected as "Not a valid date".
  - **`Select`'s error line is the other fields'**: the alert glyph and gutter, and announced by TalkBack as it appears (it was a bare red text, never read out).
  - **`ToggleButtonGroup` stays inside its container**: narrower than its labels, its segments shrink and the labels end in an ellipsis; four segments ran off a phone's screen. With `fullWidth` they share the width evenly.

- 2100ad3: `DataGrid` columns take `renderCell(value, row, index)` to draw a cell (a badge, an amount, a button) and `align` (`"left" | "center" | "right"`) for the header and the cells; `rowStyle` may be a function of the row; `emptyState` draws any node when there is no data, ahead of `emptyMessage`. `TableCell` and `TableHeaderCell` take `align` too, and `TableAlign` is exported.
- c433536: `DataGrid`: `sections` draws the rows in groups under header rows that fold and unfold them; `rowActions` draws each row's actions as icon buttons in a last column, shown always or, with `revealRowActions="hover"`, on hover and focus (web); `renderRow` draws a whole row instead of its cells; a column's `width` may be a percentage of the grid (`"30%"`), and `minWidth` sets the narrowest a flexible or percentage column gets. `TableCell` and `TableHeaderCell` take a percentage `width` and `minWidth`, `TableRow` an `onHoverChange`; `gridMinWidth` is exported. Once its box is measured the grid is laid out at the box's width (never under its columns' minimum), so a long header or cell text no longer widens it into a sideways scroll; a text header is drawn on one line with an ellipsis, a node header outside the header's `Text`.
- f80f5c6: `DataGrid` takes the props `Table` has, and stays a separate component: `tableTitle`, `width`, `height` (fixed header, the virtualised rows scroll), `rowsPerPage` (a `Pagination` under the grid, back to page 1 when `rowsPerPage` or the row count changes), `hover`, `selected` (a row index or indexes in `data`) and `onClick(row, index)` (pressable rows with the button role). Columns also accept `alignment` and `fallback`, and `label` and `emptyMessage` accept any node.

  Fixed: a column reorder is no longer lost when `columns` is a new array with the same ids (an inline array); the order is kept by id, and cells draw from the latest column definitions. The odd-row stripe is drawn on the cells, so a hovered or selected row shows its own colour.

- 521d4a7: `DayTimeline` events take `completed` (a dot before the title, and `labels.completed` for screen readers) and `editable: false`, which keeps one event of a movable timeline from being dragged or resized while a tap still opens it.
- 82b9693: **`DayTimeline`** gets two more layouts beside the phone list, for a desktop calendar (the CRM's agenda, today on `react-big-calendar`). `layout="grid"` draws one column per day of `days` on a grid of hours (`startHour`–`endHour`, `hourHeight`), events placed by time and overlapping ones side by side; `layout="month"` draws the weeks of `month` (`weekDays`, `firstDayOfWeek`), the first `maxPerDay` events of each day and "+N" opening all of them in a popover. With `onEventChange` the events are draggable — to another time or day in the grid, snapped to `step`, to another day at the same time in the month, keeping their length — and `resizable` adds a handle at the foot of each grid event that drags its end (screen readers lengthen or shorten it by a step). `onSlotPress` reports a press on an empty slot (its time) or day, `onDayPress` one on a day's heading or number. `labels` gains `more` and `resize`. The list is unchanged and stays the default.
- caac638: New component **`DayTimeline`**: a day's events as a list, as in a phone agenda (the CRM's mobile agenda, under `WeekStrip`). Each row shows the start time and a card with an `overline` (the kind of event), the title and "start – end · note"; events are shown by start time whatever order they come in. `color` tints the card, readable in both schemes, with a bar on its start edge; `canceled` greys it out and strikes it through. `onEventPress` makes each card a button; `loading` shows a list skeleton, and with no events it shows `emptyState` ("Nothing scheduled" by default). `labels` renames the words screen readers hear.
- 7c71db3: Add `useDebouncedValue`, `useDebouncedCallback` (with `cancel` and `flush`) and `useBreakpoint` (Material 3 window size classes, with thresholds the app can override; also `sizeClassFor` and `SIZE_CLASSES`). `useReduceMotion` is now exported.
- ab51ecf: `ThemeProvider` takes a `density` (`"normal"` | `"dense"`) that becomes the default of `Input`, `Select`, `Button` and `DataGrid`, so a desktop app sets it once instead of on every control. A control's own `density` still wins, and a nested provider without one inherits. Also exported: the `Density` type and `useDensity` for components of your own.
- caac638: **`Dialog`** takes **`overline`**, a small line above the title (what the dialog is about: a record, a step); **`leadingActions`**, actions on the start of the actions row apart from `actions` at its end ("Delete" on the left, "Cancel" and "Save" on the right); and **`dividers`**, a line above and below the body. A full-screen dialog ignores all three. The actions row gets the testID `${testID}-actions`. Nothing changes for existing dialogs.
- d862677: Drag and drop, with no new dependency: `DragDropProvider`, `Draggable`, `Droppable` and `useDragDrop`, on iOS, Android and the web, by touch and by mouse. A touch lifts an item after resting on it for 250 ms (a swipe still scrolls), a mouse after moving 4 px (a click still clicks); a pressable child such as a `Card` keeps its tap. The item stays in place, dimmed, while a preview follows the pointer through the `Portal`, and a line marks where it would land. `onDragEnd({ active, over })` reports the drop, with `over.index` counted without the dragged item, so reordering a list and moving between lists read the same way. Zones nest (the innermost one that `accept`s the item wins, and a zone never takes the draggable it sits in), `orientation` sets the axis, Escape cancels on the web, and a touch lift reports a `longPress` to `onInteractionFeedback`. `useDragScroll()`, spread on the `ScrollView` or `ScrollArea` holding the zones, locks it while an item is held, scrolls it by itself near its top and bottom edges and keeps the zones measured as it scrolls; zones that move during a drag are measured again. For zones that place by position (a grid), `over.rect` gives the dragged item's preview relative to the zone and `over.zone` the zone's size, `indicator={false}` turns the insertion line off, and `useDragState(select)` reads the drag in progress, re-rendering only when the selected value changes.
- 8aa936b: The navigation drawer gets nesting, a collapsible section, a header and an icons-only mode. `DrawerItem` with `children` becomes a group: pressing it opens and closes its sub-items, indented one level (`defaultExpanded`, `onToggle`; `onPress` is optional on a group). `DrawerSection` takes `collapsible`, `defaultExpanded` and `onToggle`. `NavigationDrawer` takes `header` (pinned above the items) and `collapsed` (72 wide, icons only: labels, badges, titles and sub-items hidden; an item with no icon shows its first letter).
- f80f5c6: Hover, press and focus feedback no longer changes a control's box: `Button`, `Chip`, `IconButton`, `ToggleButton`, `FAB`, `Card`, `Avatar`, `Accordion`, `Stepper`, `Table` headers, `Tree` rows and the `Switch` hover drew a border that moved the page. The border is now constant and the ring is a shadow (`getFocusRing`); `Tabs` rely on their state layer. `getGlowStyles` keeps a 1px border active or not.
- bb305ef: `GridCells` and `GridResizeHandles`, the empty cells, landing place and resize handles an editable `GridLayout` draws, are exported for an editor that places its own boxes; `GridCells` takes placements with or without an id.
- 3b7c9e7: `GridLayout` arranges its items with `editable`: drag an item to move it, select it and pull its handles (four edges, four corners) to resize it, drop a `Draggable` from elsewhere (a palette) to add one. Nothing is compacted or pushed: a move or a resize onto another item is refused, and a palette drop lands on the first free row at or below where it was let go. `onLayoutChange(layout)` reports a move or a resize, `onDrop(item, placement)` a palette drop (`dropSize(item)` says how big it lands, or `null` to refuse it), `selected` / `onSelect` hold the selection (uncontrolled when left out), and `spareRows` (default 4) keeps empty rows below the lowest item. While dragging, the empty cells and the landing place are drawn, in the error colour where it is refused. The items take no taps of their own and the grid never stacks while editable. It uses the app's `DragDropProvider` when there is one, so a palette can share it, and brings its own otherwise. New exports for code that edits layouts: `gridItemsOverlap`, `gridItemFits`, `gridFreeRow`, `gridCellAt`, `gridPitch`, `resizeGridItem` and the `GridHandle` / `GridPlacement` types. `Droppable` takes `onDrop`, called before the provider's `onDragEnd` (now optional), and `useHasDragDrop()` says whether a provider is above.
- c6d9e64: `GridLayout` places its children on a grid of cells from layout data (`layout: { id, x, y, w, h }[]`, matched to the children by `key`): `columns` (default `12`), `rowHeight` (`48` dp), `gap` (`16` dp), and `stackBelow` (`"medium"`), the window size class below which the children stack full width in reading order at their content's height. Empty cells stay empty; an item is as tall as its rows and taller content scrolls inside it; out-of-range entries are clamped into the grid. Placement uses percentages plus dp margins, so the grid needs no measured width and prerenders. `clampGridItem`, `gridLayoutHeight` and `gridReadingOrder` are exported for code that edits layouts.
- 8fd7c17: Split the multi-line field out of `Input`. New `InputArea` (and `InputAreaProps`): `Input`'s box, label, variants, helper and error, form-field contract and accessibility, for text that wraps. `rows` gives a fixed height of exactly that many lines (text scrolls inside) and wins over the rest; `minRows` and `maxRows` make it start at `minRows` and grow with its text up to `maxRows`, then scroll (`minRows` alone: unbounded; `maxRows` alone: starts at one line; `maxRows` below `minRows` is raised to it); with none of the three it stays 4 lines.

  Breaking (pre-1.0): `Input` is single-line only. `multiline` and `rows` are removed from `Input` and `PasswordField`, with no alias. Migrate `<Input multiline rows={n} />` to `<InputArea rows={n} />`. `Editable type="textarea"` now draws an `InputArea`.

- 190be9a: `Input` takes `decimalSeparator` (`"."` or `","`) for `type="number"`: a user can type and see `12,50` while `value` and `onChangeText` stay in the plain form (`"12.50"`). Before, a comma was silently dropped (`12,50` became `1250`); with the default `"."` that is unchanged. Also `allUpperCase` (capitals as typed, and the keyboard asked for them) and `reserveHelperText`, which keeps the line under the field so a message appearing does not move the next field.
- f80f5c6: `ListItem` with `onClick` is now one pressable row: hover and press are drawn over the whole row, and the `action` zone (the gap around it included) presses it. The `action` is a sibling of the row's button, never inside it (no button in a button on the web). A bare icon, chip or text in `action` presses the row; a control in it (an `IconButton`, a `Switch`) runs its own handler and never `onClick`. The row's accessible name is its texts, not the action's. Without `onClick` nothing changes.
- c3b8567: `ListItem` takes any node as `children` and `secondary` (only text is wrapped in the theme's type), and gains `indicatorColor` (a bar on the left edge), `dimmed` (faded, still pressable) and `trailingWidth` (a fixed, right-aligned trailing slot, so a column of rows lines up).
- f80f5c6: `ListItem` takes `variant`: `"standard"` (transparent, no border, like a sidebar's rows), `"outlined"` or `"contained"`. `"contained"` is the default and is the fill the row always had.
  The row now has a constant 1px border (transparent unless outlined) in every variant and state: hover and press recolour it instead of widening it from none to 1.5, so the layout no longer shifts, and the row is 2px taller than before.
- f80f5c6: `ListSection` takes `gap` (`"xs"` to `"xl"`, or a number: the space between items) and `showDividers` (a rule between consecutive items, `n - 1` for `n`). `divider` is unchanged: the one rule after the last item.
  With `ListItem variant="standard"` they make a plain list, like a sidebar's.
- f91d066: Navigation items can be links. `DrawerItem`, and `NavBar` and `NavigationRail` items (`NavBarItem`), take an `href`:

  - **On the web the item is a real anchor**: its URL shows on hover, the context menu offers "Open in new tab", and a Ctrl, Cmd or Shift click or a middle click is left to the browser (a new tab or window). A plain click runs the item's handler (`onClick`, `onItemPress`) and then the app's router, without loading the page; with neither, the browser follows the link. The current item is `aria-current="page"`, and a bar with links is a `navigation` landmark of links instead of a tab list.
  - **On iOS and Android** a press runs the handler and then the router.
  - **`LinkProvider`** plugs the router in without the library importing one: `<LinkProvider navigate={(href) => router.push(href)}>` for expo-router. It takes the router's function rather than its `Link` component, because `Link asChild` re-dresses its child (it merges a pressable's state styles into a plain object and passes an `onClick` that react-native-web's `Pressable` overrides).
  - `NavBar`'s `onClick` and `NavigationRail`'s `onItemPress` are optional, for a bar whose items all have an `href` under a `LinkProvider`.
  - A group `DrawerItem` (with `children`) still opens and closes rather than navigating, unless the drawer is `collapsed`; its sub-items can be links at any depth.

- cbdefc5: New components, and a few additions to existing ones.

  Added:

  - `Center` (a `Box` that centres its children; `direction="column"` for a column), `AbsoluteCenter` (lifts a child out of the flow and centres it in the parent, `axis` both, horizontal or vertical) and `Break` (negative margins that let a child out of its container's padding, per edge or per axis). `Center` returns: it is the thin `Box` wrapper, not the old component.
  - `Visible`: renders its children only when `when` holds and the window is `above`, `below` or `only` the given size classes, with a `fallback` and `keepMounted`; `useBreakpointValue(values, fallback)` picks a value by size class.
  - `ScrollArea`: a scrollable area whose scrollbars are drawn from the theme, on web and native (a draggable thumb, a track that pages), with `orientation`, `type` (`auto`, `always`, `scroll`, `hover`), `scrollbarSize`, `slotStyles`.
  - `Editable`: text that edits in place. It reads as text; a click, tap, Enter or Space opens the library's own field (`type` `"text"`, `"textarea"`, `"number"` or `"select"`), Enter or blur keeps the change and Escape drops it. `submitMode`, `showControls`, `validate`, `placeholder`, `selectAllOnFocus`, `startWithEditView` or a controlled `editing`, `renderDisplay`.
  - `PasswordField`, an `Input` for passwords with a labelled show/hide button, password-manager hints and an optional strength meter (`showStrength`; `passwordStrength(value)` is exported). `Input` gains `endAdornment`, `inputProps` and `inputRef`.
  - `AlertDialog`, a `Dialog` with `role="alertdialog"` for something that needs an answer: `severity`, one action and an optional cancel, `destructive`, `loading`, and no way out but its buttons by default. `Dialog` gains `role`, `describedBy` and `initialFocus`.
  - `HoverCard`: content shown when hovering (web) or long-pressing (native) an element, with `openDelay`, `closeDelay`, `placement` or `anchorPosition`, and a controlled `open`.
  - `Clipboard` and `useClipboard`: a copy button (or your own trigger) with a `copy` adapter for native, the web default being the clipboard API. `CaptionValue` copies through it and takes the same `copy` adapter.
  - `CodeBlock`, `HighlightedCode` and `highlight()`: syntax-coloured code (tsx, jsx, ts, js, json, bash) with line numbers, highlighted lines and a copy button.
  - `Download` and `useDownload`: a button that saves a file from a string, an object (as JSON), a `Blob` or a URL, with a `save` adapter for native.
  - `Upload`: pick or drop files with `accept`, `maxSize` and `maxFiles` validation, and with `onUpload` per-file progress, retry and cancel; `onPick` is the native adapter. `formatBytes`, `acceptMatches` and `validateFiles` are exported.
  - `QrCode`: any text as a QR code, drawn with the library's own encoder (ISO 18004, versions 1 to 40, levels L to H, numeric, alphanumeric and byte modes), with `size`, `level`, `quietZone`, `color`, `backgroundColor` and a centre `logo`. No native module and no dependency of its own: it draws with `react-native-svg`, which the library already needs.
  - `Tree`: a hierarchy that opens and closes, with single or multiple selection, checkboxes with mixed parents, lazy `loadChildren`, `renderLabel`, the ARIA tree keyboard model on the web and accessibility actions on native.
  - A form engine in `Form`: `FormField`, `useForm`, `useFormField`, `useWatch`, `useFormState` and a `FormInstance`. Values, errors and the dirty, touched and submitting flags live in a store outside React state and each field subscribes to its own slice, so typing in one field re-renders that field alone. Rules (`required`, `min`, `max`, `minLength`, `maxLength`, `pattern`, `type`, sync or async `validator` with a cancelled stale run), nested names (`"address.city"`, `"items[0].qty"`), `dependencies`, `validateOn`. `Form` gains `initialValues`, `onSubmit(values)`, `onSubmitFailed`, `onValuesChange`, `validateOn`, `disabled` and `form`; a submit `Button` shows `loading` while its form submits. A `Form` without fields works as before.

  Fixed:

  - `SearchBar` in a narrow container (a 230 px sidebar) pushed its clear button out of the bar, over the page: the input could not shrink below its own width.
  - A secure `Input` no longer puts the typed text in `accessibilityValue`.

- 03f9d32: - `Modal` takes `size` (`"xs"` 360, `"sm"` 480, `"md"` 560, `"lg"` 800, the maximum width on a wide window); the default is `"md"`, the width it always had.
  - `BottomSheet` takes `actions` (a row fixed at the bottom, below a divider) and `showCloseButton`, and its content now scrolls on its own, so a tall sheet keeps its actions in view.
  - `Tabs` tabs can be objects with a `key` and `disabled`, selected with `activeKey`; `onChange` gets the position and, when there is one, the key as a second argument. `activeTab` is now optional and still works. `TabItem` is exported.
  - `Snackbar` and `useToast()` gain `"warning"` and `"info"` (with `toast.warning()` and `toast.info()`), and `"success"` now uses the theme's success colours instead of the secondary container.
- f80f5c6: `DatePicker`, `TimePicker` and `DateTimePicker` take `showOkButton` (default `true`). Set to `false`, a time closes and
  sets after its minute (a date-time after the day, the hour and the minute) and a range after its second end. A set of days
  and typed entry keep their OK, and a `static` picker has none. The web popover is also planned a few pixels taller than its
  content, so a hovered OK no longer makes it scroll. `Editable` takes `fullWidth`: off (the default), the open field now has
  exactly the width of the text it replaced, so opening it no longer moves the layout.
- 07c26cf: Second-tier fixes, each reproduced in a failing test first:

  - **No `SafeAreaProvider` needed.** `AppBar`, `Toolbar`, `FAB`, `SpeedDial` and a swipeable `Drawer` threw "No safe area value available" in an app without one. Without a provider the insets are now zero.
  - **Outside a `ThemeProvider` a component is light**, the theme a provider gives with no OS preference. It was dark, so the same screen looked different with and without a provider.
  - **Elevation 5 is `surfaceContainerHighest`** (with the deepest shadow). It was `surfaceDim`, darker than the page in dark mode, so the highest level looked like the lowest.
  - **Light `surfaceContainerHighest` is `#E6E0E9`**, the Material 3 baseline value. It was `#EDE7F0`, lighter than `surfaceContainerHigh`, so the container scale went backwards at its top. Only the baseline palette changes.
  - **`Table` / `DataGrid`**: a sortable column header carries `aria-sort` (ascending, descending or none); its sort button is "Sort by <column>" and the reorder arrows are "Move <column> left/right" (they had no role or name). On the web a clickable row stays a `row`, so buttons in its cells are no longer nested in a button; Enter still presses it.
  - **`Pagination` keeps the same width on every page** (`2 × siblingCount + 5` slots), so the arrows no longer move out from under the pointer.
  - **`Snackbar` with `duration={0}` and no `onClose` or action** shows a close button that calls `onDismiss`. Nothing could dismiss it before (a toast with `duration: 0` stayed up for good).
  - **`Carousel` snaps back onto its page** after a rotation or a resize, instead of resting between two pages.
  - **A closed `Collapse` with `collapsedHeight`** leaves its visible teaser readable by screen readers; only a fully closed one is hidden.
  - **`Image` with neither `height` nor `ratio`** takes the picture's own proportions (a 4:3 placeholder until it loads). It drew nothing.
  - **`Grid`** leaves the container's padding and border out of the row its items share; items overflowed a padded container.
  - **A group `DrawerItem` in a collapsed `Drawer`** is a plain item: it no longer flips and announces a hidden open state.
  - **`Link`** draws the external-link icon for `http` and `https` addresses only, not for `mailto:` and `tel:`.
  - **`StatusBadge`** is read as its label: "error: Non pagato" is now "Non pagato".
  - **A disabled `FormControl`** no longer lets its control be pressed (it only dimmed it).
  - **`Avatar`'s status dots** use the theme's `success`, `warning`, `error` and `outline` roles instead of fixed hexes; `Popover` and `BottomSheet` take their shadow and scrim from the theme.

- f80f5c6: **Breaking:** `Select multiple` uses the same shape as every other value control. `value` is the array of selected option values (default `[]`) and `onChange(values)` fires with the new array on every toggle, add or remove. `selectedValues` and `toggleOptions` are removed, with no alias.

  Migration: `selectedValues={x} toggleOptions={setX}` becomes `value={x} onChange={setX}`. Single select is unchanged; `showAsChips`, `nullable`, `disabledOptions`, `emptyMessage` and `fullWidth` keep working. `value` and `onChange` are now optional in the types.

- a0b26e3: Three additions asked for by the CRM's forms and reports:

  - **`Select` takes plain strings as options:** `options={["Rome", "Milan"]}`, each string its own label and value, mixed freely with `{ label, value }` objects. And **`reserveHelperText`**, as on `Input`: the line under the field is kept even with no error, so an error appearing does not push the next field down.
  - **`StatusBadge` `type` takes `"info"` and `"neutral"`**, coloured from the theme's status roles (`infoContainer`, `neutralContainer`) with their own icons.
  - **`Stat` takes `valueColor`:** the colour of the number, a theme colour token (`"error"` for an overdue count) or any colour string, like `trendColor`.

- caac638: **`Skeleton`** takes **`preset="list"`**: `count` rounded rows (the theme's large radius) `itemHeight` tall and `gap` apart, the placeholder of a list loading its first page (the CRM's mobile agenda, contacts and priorities). Screen readers hear "Loading" once for the whole list. `testID` is new too. A `Skeleton` without `preset` is unchanged.
- f80f5c6: `Slider` takes `interaction` (`"both"` default, `"drag"`, `"click"`) to choose between dragging the thumb and jumping to the pressed point. The first touch now reads the track's position from the event (no stale offset), a drag is not taken over by a ScrollView, and the web slider is focusable with arrow, Page Up/Down, Home and End keys and `aria-valuenow`; native gets increment / decrement actions. The thumb's shadow uses the theme's `shadow` colour.
- 31ad7b2: `SpeedDial` `openOnHover`: on the web a mouse over the trigger opens the actions and leaving them closes them; a touch or a click still toggles.
- a5d86b7: Add the status colour roles `success`, `warning`, `info` and `neutral` (colour, on-colour, container, on-container) to `theme.colors`, in light and dark. They are fixed hues, the same in every palette. `Button`'s `tone="success"` and `StatusBadge` read them from the theme. A hand-written `ThemePalette` must now include them (spread them from `palettes.baseline`, or build it with `createPalette`).
- caac638: **`Stepper`** takes **`variant="dots"`** and **`variant="progress"`**: a row of dots or a bar between Back and Next, for a form or a set of pages on a phone (the CRM's pages stepper). The buttons are drawn when `onBack` / `onNext` are passed (`backLabel`, `nextLabel`); Back calls `onCancel` on the first step and is disabled there without it; Next is disabled on the last step, unless `submitStep` makes it a filled `type="submit"` button for the enclosing `Form` (outside a `Form` it calls `onNext`). Many dots wrap onto more rows instead of pushing the buttons off the screen. Screen readers hear "Step 2 of 4". `steps` also takes a count. The default `variant="steps"` is unchanged.
- f80f5c6: `Switch`: the thumb no longer overflows the track when on. It is sized and placed from the track's inside (the border was counted twice), with the same inset on every side, for the three sizes and custom `width` / `height`.
- 2aa312d: Screen-reader fixes from a TalkBack pass on Android, each heard on the emulator before and after:

  - **Icons are no longer read.** An icon is a character of the icon font, and a pressable row is named by the text inside it, so TalkBack read a box or a stray character before the words ("□, Roadmap 2027.pdf, Edited yesterday"): in `ListItem`, `Card`, `DataGrid` and `Table` rows, `Breadcrumbs`, `StatusBadge` and every other component that draws one. Icons are now hidden from screen readers on every platform; the control around them carries the name. An icon-only `Button` must therefore be given `accessibilityLabel` (it used to be "named" by the icon's character, which was no name either).
  - **`Switch` takes `accessibilityLabel`** (new, optional): the name for a switch drawn without `label`, as in a `ListItem`'s `action` beside the words that describe it. Without it such a switch was only "on, Switch". It replaces `label` when both are given.
  - **An `Avatar` without `onClick` is an image, not a disabled control**: TalkBack said "Marta Rossi Avatar. Image. disabled".
  - **A `StatusBadge` says its label once**: inside a pressable row its text repeated the badge's name ("Due, Due").

- 5ea0e28: `testID` on `Paper`, `Card` (its pressable area), `Chip` (its body; the close button is `${testID}-close`), `Switch`,
  `Select` (its field; each option is `${testID}-option-${value}`), `SpeedDial` (its trigger) and on each
  `SpeedDialAction`.
- 5ea0e28: `ThemeProvider` takes `initialMode` (`"light"`, `"dark"` or `"system"`, the default): an app starts on the reader's
  stored scheme from the first render, with no frame of the other one. `mode` + `onModeChange` make it controlled.
  `useTheme()` adds `mode` (the scheme chosen, `"system"` included) and `setMode`; `toggleTheme` is unchanged.
- 8fd7c17: `ThemeProvider` draws the browser's own scrollbars from the theme on the web: a thin thumb in the `outline` colour on a transparent track, no arrows, and `color-scheme` set to the theme's mode. A textarea (`InputArea`), a `Select` or `Menu` list, a `DataGrid`'s horizontal bar no longer show a white default scrollbar in a dark page. One `<style>` in the document head, rewritten when the theme changes; `ScrollArea` is unaffected. New prop `themeScrollbars` (default `true`): pass `false` to keep the browser's scrollbars. No effect on iOS and Android.
- f80f5c6: `ToastProvider` takes `maxVisible` (default `1`, as before): up to that many toasts show together, stacked with a gap (top positions downward, bottom ones upward, the newest nearest the edge), each on its own timer, the rest waiting and appearing in order as slots free.
  Fixes `useToast()`: it returned a new object on every enqueue, so an effect depending on it looped and every consumer re-rendered. It is now one object for the provider's life (`toast.queue` is read when accessed and is not reactive). Showing a toast with the `id` of a queued one replaces it in its place and restarts its timer.
- 31ad7b2: `ToastProvider` `duration`: the auto-hide delay of every toast that sets none (4000 ms unless set).
- 513d86a: **Toasts show above an open `Dialog`, `BottomSheet` or swipeable `Drawer`.** On iOS and Android these are separate native windows, so a toast raised while one was open was drawn under it, out of sight (and on the web it sat under the dialog's scrim). The topmost open overlay now draws the toasts in its own window; with none open they are at the app's root as before. A toast already on screen when an overlay opens moves into it and restarts its timer. With VoiceOver, a toast over a dialog is announced but its action button is reachable only once the dialog closes. `BottomSheet` also takes a `testID`.
- caac638: **`ToggleButtonGroup`** options take a value of any type, compared with `===`: `null` / `true` / `false` make an all / yes / no filter (the CRM's tri-state filter). Each option also takes a **`tooltip`**, shown on hover and keyboard focus on the web, which on every platform names an icon-only segment for screen readers (before, it was read as "close toggle button"). **`Tooltip`** takes a `style` for its wrapper. Nothing changes for existing callers.
- a5d86b7: Add `toneFromColor`, `toneFromString` and `toneFrom`: a readable background/foreground pair tinted from a colour or from text (the same text always gives the same colour), in light and dark. `Chip` and `StatusBadge` take a `toneFrom` prop that uses them.
- f80f5c6: **Breaking:** `Typography` without a `variant` is now `body1` (`bodyLarge`), not `h1` (`displayLarge`, 57 px). A bare `<Typography>` used to draw display-sized text with no heading semantics; pass `variant="h1"` where that size was meant.
- 2d20efa: Web screen readers hear the state of every control, and a pressable `Card` no longer swallows its actions:

  - **State reaches the page on the web.** react-native-web reads `aria-*` props and ignores the `accessibilityState` and `accessibilityValue` objects, so a web screen reader never heard that a checkbox was checked, a tab selected, a select open or a rating at 3 of 5. Every control now also sets the aria attribute its role takes: `aria-checked` (checkbox, radio, switch), `aria-selected` (tab, option, row), `aria-pressed` (a toggle button, an `IconButton` with `selected`), `aria-current="page"` (the selected link, the last breadcrumb), `aria-expanded`, `aria-disabled`, `aria-busy`, and `aria-valuemin/max/now/text` on a range. iOS and Android are unchanged.
  - **`Select`'s trigger is a `combobox` on the web** (it was a `listbox`, which is the list it opens).
  - **`Menu` with `selected` is a group of `menuitemradio`s on the web**, which is what can carry a checked state.
  - **`Breadcrumbs`** is a `navigation` landmark named "Breadcrumbs" (it was a `menubar`), and its last item is `aria-current="page"`.
  - **A pressable `Card` with `Card.Actions`** is an action area plus an actions row, as in Material 3: the action buttons are no longer nested inside the card's button (invalid on the web; on iOS the card was one element and VoiceOver could not reach them). Pressing an action runs that action only; the rest of the card still opens it, with the same hover and press look. A card without actions is unchanged.

- b37cf19: New component **`WeekStrip`**: a week as a row of days, as in a phone agenda (the CRM's mobile agenda). Press a day to pick it; swipe the row sideways to move a week, keeping the weekday (on the web, where a mouse cannot swipe, an arrow on each side does the same; `arrows` turns them on or off anywhere) (a sideways drag cancels the press on the day under the finger, an upright one still scrolls the page). Monday to Friday by default (`weekDays` takes any days, shown from the locale's first day of the week); the weekday names follow `locale`. `gradient` fills the chosen day with the brand gradient. Screen readers move a week through each day's actions ("Next week", "Previous week", renamed with `labels`, which also names the arrows).

### Patch Changes

- 39c9c97: On Android, the focus ring of `Input` and `SearchBar` no longer adds `elevation: 4` to the field's container. In the native check the app asked to hide the keyboard 4 ms after it had shown it, and a plain `TextInput` in the same place kept it. Web and iOS are unchanged.
- 5e86f07: `Banner` draws its `warning` and `info` types from the new `warning` and `info` colour roles instead of borrowing the palette's tertiary and secondary containers, so a warning is amber in every palette (it was green in the brand ones).
- 6d9853a: BottomSheet honours the system's reduced-motion setting: it opens and closes in place, as the side panels already do.
- da560a1: A calendar whose value lies outside `validRange` opens on the range's nearest month. The month list starts at the range, so a value before it showed the value's month in the header over the range's first month's days.
- 9abfd42: `BottomSheet` and `Snackbar` reopened while closing stay mounted (the interrupted close no
  longer unmounts them for a frame), and the web `DateTimePicker` no longer re-renders on every
  scroll event while open.
- eb64429: A `Card` without `onClick` is a plain frame. It was a disabled pressable, so on the web it carried `aria-disabled="true"`, which the buttons inside it inherited: screen readers read them as unavailable and test runners refused to click them.
- 0ede135: On iOS and Android, a `Collapse` that starts closed now opens to its content. Fabric sends no `onLayout` to the content of a box laid out at height 0, so the content was measured as 0 when it mounted and the box opened to nothing: a `DrawerItem` group showed no sub-items, and `Accordion` and `Tree` used the same `Collapse`. The closed box is now one physical pixel tall (`StyleSheet.hairlineWidth`), empty and transparent. The web is unchanged.
- 2dbbcd9: `Collapse` (and so `Accordion`'s body) honours the system's reduced-motion setting: it opens and closes in place, as the Accordion's chevron already did.
- 70ee95d: **`DataGrid` no longer redraws every row when the screen around it re-renders.** Each row is drawn again only when something it shows changes (its data, index, stripe, selection, the columns, `onClick`, `rowStyle`): a keystroke in a search box before its debounce, or a counter elsewhere on the screen, redrew every row the grid had drawn (0.14 s a keystroke with 2,000 contacts in the production web build). For this, keep `columns` stable with `useMemo` and `onClick` with `useCallback`. A sort still redraws the rows that moved. The `onClick` doc now says what a pressable row is on each platform.
- 5ea0e28: `DataGrid` mounted with no rows (a fetch in flight) starts a new list when the rows arrive. It kept the render
  window of its empty first render: about ten rows were drawn and `onEndReached` was never called.
- a830808: `DataGrid` (and `Table` header) fixes found by building a contacts list with the library:

  - **A row grows to fit a taller cell.** Rows had a fixed height (56, or 40 when dense), so a cell of two lines (a name with a chip under it) spilled out of its row. The height is now a minimum: one-line rows are as before.
  - **The columns span the grid.** A column without a `width` was a fixed 150 px, so a grid narrower than its box left an empty band on the right. Columns without a `width` now share the free width, never narrower than 150, as `Table`'s columns do; the grid still scrolls sideways when its columns don't fit. Grids whose columns all have a `width` are unchanged.
  - **The header lines up with the rows.** On the web the list's vertical scrollbar took width from the rows and not from the header above them, so the column borders drifted apart. The grid's inner scrollbar is now hidden, as `Table`'s already was.
  - **A sortable column shows it before it is sorted** (in `DataGrid` and `Table`): an up-and-down icon in the text colour, instead of a faint half-transparent arrow.

- b9213a1: The date fields' typing hint is spelled in the locale's letters as well as its order ("GG/MM/AAAA" in Italian, "TT.MM.JJJJ" in German; English's letters where the runtime has no `Intl.DisplayNames`), and a field you can type in shows the app's `placeholder` when one is given.
- d5c3783: Divider is a separator to a screen reader (`role="separator"` with its orientation), so a Menu's `dividerAbove` is announced and found by role.
- b7d3597: **A field's own `accessibilityLabel` names it on Android again.** `inputProps.accessibilityLabel` on `Input`, `InputArea` and `PasswordField` replaces the name drawn from `label`, but on Android the field was also tied to its label view (`accessibilityLabelledBy`), which TalkBack reads first: a field labelled "Email" with `accessibilityLabel: "Customer email"` was announced as "Email". With an `accessibilityLabel` of its own the field is no longer tied to the label. Found by running the library's tests as Android, which they now do on every run, beside iOS and a new set of web tests.
- a07df7a: Three checks no longer slow down on long crafted text: the `email` form rule, `PasswordField`'s strength meter and `PdfViewer`'s base64 source each answer in linear time (a 100,000-character input took 5 to 7 seconds). What they accept is unchanged.
- 32db2ec: On the web a `Link` with an allowed `href` is an `<a href>` the browser follows (a web address in a new tab), so `tel:` and `mailto:` links, a middle or modified click and screen readers work as on any link; with `onPress` a plain click calls it instead.
- 57f8311: Lists, keyboard and names, each reproduced in a failing test first:

  - **`Select` and `Menu` draw about a screen of options, not all of them.** They rendered every option the moment they opened (a `ScrollView` with a map); a list of a few hundred customers or cities was slow on a phone. They are virtualized now (`FlatList`). `Autocomplete` already showed at most `maxSuggestions` (8 by default).
  - **No more "VirtualizedLists should never be nested inside plain ScrollViews"** from the endless calendar of the date pickers (and from `Select` and `Menu`) inside a page that scrolls. Those lists scroll in a box of their own, so they window correctly; on Android they now also keep the finger (`nestedScrollEnabled`) instead of handing it to the page.
  - **`Autocomplete`'s suggestions no longer open behind the on-screen keyboard.** The room below the field is what the keyboard leaves: with too little the list opens above the field, otherwise it opens below and no taller than the room there.
  - **A `DataGrid` sort no longer draws the custom cells of every row that moved.** A `renderCell` declaring one or two parameters (`(value)`, `(value, row)`) cannot read the index, so a row that only moved keeps what it drew; one declaring three, or using rest parameters, is called again as before. A changed selection no longer redraws the row's cells either. A row whose `id` is `0` is keyed by its id, not by its position.
  - **`FAB` without `label` and an icon-only `Button` without `accessibilityLabel` warn once in development**: icons are not read, so they have no name for screen readers ("plus FAB", "Button"). Production builds say nothing.

- ea49b78: Blink, Skeleton, CircularProgress and LinearProgress loop without holding an interaction handle, so a FlatList on screen with one of them keeps rendering past its first batch.
- d6fbd58: Fix control heights on iOS and Android, found by running the playground on a simulator and an emulator. `Select` no longer sets `height: "100%"` on its field, which resolved to a tall box on native and made `density` have no effect. A single-line `Input` no longer gets the 8 px of vertical padding meant for multiline text on iOS: the field is 56 high, as `minHeight` says, instead of 66. Web is unchanged.
- 31ad7b2: Overlays opened inside a `Dialog`, a `BottomSheet` or a side sheet (`Drawer`, `SideSheet`) are drawn above it: each of those windows is now a `PortalHost`, so an `Autocomplete` list, a `Tooltip` or a `HoverCard` portals into it instead of under it (or inline, under the fields that follow). The web date and time pickers' docked popover is a `Modal` above the window it opened from, and Escape closes the popover without closing the dialog under it.
- 0a9a198: `Popover` (and so `Select` and `Menu`) closes on Escape on the web from the keydown and swallows the
  keyup: an Escape pressed while it was still fading in no longer closes the `Dialog` or `Drawer` under it.
- e7a761f: `Select`: on iOS and Android the arrow sat on the field's right border, past its padding, because the value's block took the whole row. The block now shares the row with the arrow, keeps 8 dp from it, and a long value ends in "…" instead of pushing the arrow out.
- 51b873f: Fixes found by building a sign-in with 2FA screen with the library:

  - **`PasswordField` with `showStrength` no longer crashes inside a `Form`**: a `FormField` hands `undefined` to a field its form's `initialValues` leave out, and the strength meter read its `length`. It now counts as empty.
  - **No browser focus ring inside the fields on the web**: `Input`, `PasswordField` and the other fields built on the same frame, and `PinInput`, meant to hide the browser's outline (they draw their own focus ring) but used `outlineWidth: 0`, which Chrome ignores for keyboard focus: a Tab into a field drew a black frame inside the field's own. They now use `outlineStyle: "none"`, like `SearchBar` and `NumberField`.
  - **`PinInput` fits a narrow row**: six 48 px cells need 328 px, more than a phone leaves inside a padded card, so the row overflowed and pushed the page sideways. The cells now narrow to fit (never wider than `cellSize`); where they fit, nothing changes.

- e7a761f: `Slider` on phones:

  - With `showValueLabel`, the value bubble above the thumb was held to the thumb's 20 dp width on iOS and Android, so a two-digit value wrapped and was cut ("4" over half a "0"). The bubble now sits in a wider box centred on the thumb and takes its own width.
  - On Android a thumb being dragged inside a scrolling page stopped following the finger as soon as it drifted up or down: the page took the gesture. A thumb drag (`interaction` `"both"` or `"drag"`) now keeps the page's native scroll out until the finger lifts; a `"click"` slider still lets the page scroll.

- e7a761f: `StatusBadge` follows the alignment of the row or column it is in. It set `alignSelf: "flex-start"` so it would not stretch in a column, which also beat a row's `align="center"`: next to a taller button the badge sat at the top. The pill now sits in a slot without `alignSelf`; it still keeps its own width in a column (on the left, as before) and is centred in a tall row.
- 0a6ae20: A portalled `Tooltip` that does not fit on its side of the anchor opens on the opposite side: a toolbar at the top of the window (a full-screen dialog's) shows its tips below it instead of cut off above.
- de28329: Fixes found while syncing the design system:

  - On the web, `LinearProgress`'s indeterminate bar and `CircularProgress`'s spinner (and so `Button`'s and `ProgressButton`'s loading states) played their animation once and stopped: a looped timing on the native driver runs a single iteration under react-native-web. They now loop on the JS driver on the web and keep the native driver on iOS and Android.
  - `SpeedDial` no longer turns its whole button 45° when open, which drew the rounded-square trigger as a diamond: the trigger now shows a close icon while the actions are open.
  - A vertical `Stepper` (`direction="column"`) keeps each label beside its circle; it sat centred on the circle and the line below it.
  - `Tooltip` (and so a named `Avatar` and `CaptionValue`'s `showTooltip`) follows its parent's alignment instead of pinning itself to the start, and is never wider than its parent, so a value cut to one line stays cut.

## 0.12.0

### Minor Changes

- 80cdfa0: Trim unused API surface and duplicated internals.

  Breaking (no caller in the repo used these):

  - `DataGrid` drops `onColumnReorder` and its reorder buttons; `TableHeaderCell` drops `onMoveLeft` / `onMoveRight`. Reorder `columns` yourself and pass them in.
  - `ListItem` drops `itemHoveredStyle`, `itemPressedStyle` and `itemSecondaryTextStyle`; `itemContainerStyle` and `itemTextStyle` stay.
  - `TouchableRipple` drops `activeStyle`.
  - `Input` drops the lowercase `readonly` alias: pass React Native's `readOnly`. `Input` now accepts every other `TextInput` prop and passes it through, and `onFocus` / `onBlur` receive the event.
  - `useToast()` no longer returns `queue`, so the toast API object is stable and stops re-rendering every consumer on each toast.

  Internal: `Checkbox` and `RadioButton` share one control shell, `Button` / `IconButton` / `Chip` / `TouchableRipple` use `useStateLayer`, `Popover` measures its anchor once per open (plus one frame later), and `Box` no longer memoizes a plain style object.

## 0.11.1

### Patch Changes

- 1e84fc8: `ListItem` without `onPress` no longer marks its row as disabled. It rendered a disabled
  `Pressable`, which screen readers announce as disabled (`aria-disabled` on the web), and that
  state reached the controls in its slots too: a `Toggle` in `trailing` read as disabled although
  it worked. The row is now a plain view; with `onPress` it stays a button, with the same hover and
  press styles.

## 0.11.0

### Minor Changes

- 068f98a: `ThemeProvider` takes `onInteractionFeedback(kind)`, called when the user presses, toggles or
  selects through a library control, so an app can answer with a haptic
  (`@its/glowup-device/haptics`'s `hapticFeedback` plugs in as it is; the library itself plays
  nothing and depends on no haptics module).

  - `Button`, `IconButton`, `FAB` and action `Chip`s report `press`; `Toggle`, `Checkbox`, a
    `selected` `IconButton`, a `"checkbox"` `Chip` and a multi-select `ToggleButtonGroup` report
    `toggle`; `RadioButton` / `RadioGroup`, a `"radio"` `Chip`, a single-choice
    `ToggleButtonGroup` and a `Slider` crossing a step (with `step` only) report `selection`.
  - It runs before the control's own handler and only when the press does something; a handler
    that throws never cancels the press. Each of these controls takes `feedback={false}` to opt
    out, and a nested `ThemeProvider` without the prop inherits the outer handler.
  - `useInteractionFeedback()` gives the same function to an app's own components.

### Patch Changes

- 536159d: `ThemeProvider` hydrates cleanly over server-rendered HTML for a reader on a dark OS. The
  colour scheme is read with `useSyncExternalStore` and a server snapshot ("no preference",
  what a prerender sees) instead of `useColorScheme`, so the first client render matches the
  light prerender instead of React discarding the page (minified error #418); the dark scheme
  applies right after hydration. Native is unaffected.

## 0.10.1

### Patch Changes

- 5c9fb80: `Grid` with `minChildWidth` no longer breaks the hydration of a statically exported web page.
  Before its first layout pass it falls back to the window width, which is 0 in the Node
  prerender; it now reads that width through a server snapshot, so the prerendered rows and
  the first client render agree instead of React discarding the page (minified error #418).
  The README gains a "Static web export" section: register the icon font with `useFonts` in the
  root layout, and keep the window size and the current time out of the first render.

## 0.10.0

### Minor Changes

- 05d0278: New `databeasy` and `inxpire` palettes: hand-authored brand colour sets, listed in `palettes` right after `baseline`. They also bring the brand's type scale (Roboto for Databeasy, Geist for inXpire) and icon set (Material for Databeasy, Eva for inXpire). To support that, `ThemePalette` gains two optional fields: `typography` (per-variant style overrides merged over the default scale) and `iconSet` (`"material"` or `"eva"`). The library only names the fonts; load `Roboto_*` / `Geist_*` in your app with `expo-font`.

  The display `name` of the baseline and the Material hues is now more descriptive ("Cherry", "Ultramarine", "Slate", ...); their ids are unchanged.

## 0.9.0

### Minor Changes

- a7db188: **Breaking — removed components.** Six exports that were either app code or a thin
  wrapper over another component are gone:

  | Removed                | Use instead                                                                         |
  | ---------------------- | ----------------------------------------------------------------------------------- |
  | `TimeSelect`           | `TimePicker` / `ClockPicker` (it was already deprecated and unused internally)      |
  | `NumericInput`         | `<Input type="number" precision={…} prefix={…} suffix={…} />`                       |
  | `IconBadge`            | `IconButton` next to a `Badge`                                                      |
  | `LanguageSelector`     | app code: it hard-coded four languages and their flags                              |
  | `DrawerPreferenceItem` | `ListItem` with the control in `trailing`                                           |
  | `StatusBar`            | `expo-status-bar` directly: `<StatusBar style={theme.isDark ? "light" : "dark"} />` |

  **Peer dependencies are now honest.** `expo-localization`, `expo-status-bar` and
  `react-native-svg` were declared optional, but the barrel imported all three statically, so
  an app without them failed to bundle. `expo-localization` is dropped (the device locale now
  comes from `Intl`, which every other date helper already used), `expo-status-bar` is dropped
  with `StatusBar`, and `react-native-svg` is now a required peer. `date-fns` is no longer a
  dependency: only `isToday`/`isYesterday`/`isTomorrow` were used.

  **Supply chain.** Releases are published from GitHub Actions through npm trusted publishing
  with provenance, and the manifest now carries `repository`, `homepage` and `bugs`.

  **Fixes.**

  - `Calendar` (web) no longer takes the keyboard from the whole page: it listened on
    `document` in the capture phase, so while any calendar was on screen no input could
    receive a space, and Enter on a dialog button picked a day instead. It now handles keys
    only while focus is inside it; the date pickers move focus into it on open (new
    `autoFocus` prop), so their keyboard navigation works as before.
  - `ThemeProvider` memoises `theme` and the context value. It built a new theme on every
    render, which invalidated every component's memoised styles.
  - `Collapse` animates closing (the children were removed before the animation ran), and
    `Accordion` is built on it instead of the app-wide `LayoutAnimation`.
  - `Input type="number"`: `precision` applies after extra decimal points are merged
    (`"1.2.34"` at precision 2 was `"1.234"`).
  - `Link` opens only `http`, `https`, `mailto` and `tel` URLs by default; anything else —
    `javascript:`, `intent:`, another app's deep link — is ignored. New `allowedSchemes` to
    permit your own app's scheme.
  - `Tooltip` (web) opens on hover and on keyboard focus of the control it wraps. It listened
    through a `Pressable`, which react-native-web does not notify when its child is itself
    pressable (a `Button`, an `IconButton` — the usual anchor): hover never opened it, and focus
    did only on the wrapper, an extra tab stop. The tip now has `role="tooltip"`.
  - `Calendar` (web) takes focus back when you return to the days from the month or year view,
    so the arrow keys keep working after picking a year.
  - `Carousel` no longer calls `onIndexChange` (or scrolls) from inside a state updater,
    which ran twice under StrictMode. `Popover` cancels its pending animation frame.
    `BottomSheet` no longer replays its entrance when the window is resized.

  **Breaking — `Toggle` knobs.** `trackBorderWidth`, `animationDuration`,
  `thumbOffSizeRatio` and `thumbOnSizeRatio` are removed (nothing set them; the switch keeps
  its geometry). `width` and `height` stay.

  **Smaller changes.**

  - `AlertProvider` wires up `Alert()` itself; `AlertProviderWrapper` is now a deprecated
    pass-through (keep it or drop it — both work).
  - `StatusBadge` takes its colours from the theme (error container, and fixed success and
    warning hues) instead of hard-coded hex pairs, so it follows the palette and the scheme.
  - Every component's props type is exported (`ButtonProps`, `InputProps`, `ModalProps`…).
  - `getSafePosition` (a Popover internal) is no longer exported.
  - The nineteen Material palettes are built on first use instead of at import (about
    1,400 tone searches the app paid for on startup even when it used one palette).

  **Breaking — theme aliases.** `theme.colors.accent`, `.text`, `.onAccent` and
  `.onSurfaceContainer` are removed; use `primary`, `onSurface`, `onPrimary` and `onSurface`.

  **New components** (Material 3 and M3 Expressive, no new dependencies):

  - `NavigationRail` — the side-mounted counterpart of `NavigationBar`, same item shape.
  - `NavigationDrawer` with `DrawerItem` and `DrawerSection` — `variant="standard"` (inline)
    or `"modal"` (slides in over a scrim; Escape and Android back close it).
  - `TopAppBar` — navigator-agnostic top app bar: `small`, `center`, `medium`, `large`,
    `leading`/`actions` slots, `elevated`. `AppBar` is now a thin react-navigation adapter
    over it, with the same props.
  - `ButtonGroup` — standard or connected M3 Expressive button group, single or multi select.
  - `SplitButton` — a primary action plus a `Menu` of related ones.
  - `Toolbar` — docked or floating (standard/vibrant, horizontal/vertical, optional FAB).
  - `SideSheet` — modal or standard side sheet, with back, close and an action row.
  - `ChipGroup` — filter chips with single (optionally `required`) or multi selection.
  - `Table`, `TableHead`, `TableRow`, `TableHeaderCell`, `TableCell` — the primitives
    `DataGrid` is built from, now public, with table/row/columnheader/cell roles.

  **Additions to existing components:** `Modal` `fullScreen`; `CircularProgress` `progress`
  (determinate ring over a track), `decorative`, `accessibilityLabel`; `Tooltip`
  `variant="rich"` with `title` and `action`; `Typography` forwards every `Text` prop
  (`numberOfLines`, `selectable`, `testID`…); `Chip` `accessibilityRole`. Props types are
  exported for `AppBar`, `CircularProgress`, `Tooltip` and `Typography`.

## 0.8.0

### Minor Changes

- 209a3a9: `ProgressButton`: a button that carries the progress of the task it started
  inside its own surface — idle → loading → success | error. `status` is
  controlled; `progress` (0–1) drives a fill that sweeps across the surface or,
  with `indicator="bar"`, a 4dp line along its bottom edge, and leaving it unset
  gives an indeterminate sweep. While loading the button is busy, not disabled:
  it keeps its colours, stays focusable, reports `aria-busy` and names its
  percentage. Success and error switch tone with a Material reveal (skipped under
  reduced motion) and are announced once through an `aria-live="polite"` region
  on web and `announceForAccessibility` on native. It takes every `Button` mode.

  It is built on `Button` and `LinearProgress`, which gain what it needed, all
  additive:

  - `Button`: `tone="success"` (a fixed green kept off the seed, like error),
    `busy` (blocks presses and reports busy without swapping the label for a
    spinner), `underlay` (a layer behind the label, clipped to the shape),
    `labelStyle`, `accessibilityHint` and `testID`. `loading` and `busy` now set
    `aria-busy` on web, where `accessibilityState.busy` never reached the DOM.
  - `LinearProgress`: the determinate bar grows with `transform: scaleX` on the
    native driver instead of tweening `width`; `height` accepts a percentage;
    `decorative` hides it from assistive technology.

  Palettes: `palettes` now holds the Material 3 baseline plus the nineteen named
  Material hues (`red` … `blueGrey`), each derived from its 500 seed. `grey` is
  monochrome and `brown` / `blueGrey` muted, so a near-neutral seed does not come
  out in full colour. `cobalt`, `forest` and `rose` stay readable as deprecated,
  non-enumerable aliases of `blue`, `green` and `pink`. **`amber` changes colour**:
  it was seeded from `#FF9800`, which is Material's Orange, and is now the real
  Amber `#FFC107`; an app that picked `palettes.amber` for its old look wants
  `palettes.orange`.

### Patch Changes

- 2065b23: `Alert` on web honours the button `style` like the native dialog: `"cancel"` renders as a text button, `"destructive"` in the error tone.
- 2065b23: `AspectRatio`: the `width` prop is honoured. It was overridden by a hardcoded `width: "100%"`, which is now only the default.
- 2065b23: Autocomplete: the browser focus ring no longer draws inside the field on web. `outlineWidth: 0` does not suppress Chrome's `outline-style: auto` ring; it now uses `outlineStyle: "none"`, as Input and SearchBar already did.
- 2065b23: Menu: item labels no longer truncate when the menu is wider than its minimum. The label's `flex: 1` gave it a zero basis, so the menu sized itself as if the labels were empty.
- 2065b23: `Popover` (and `Menu`) on web no longer ellipsises the widest row when the measured card width rounds down by a fraction of a pixel.
- 2065b23: `SpeedDial`: the trigger now sits in the corner `position` names. The collapsed action rows kept their layout width, so the trigger was centred under the widest label, and on the `*-left` positions FAB's own `left` offset was applied a second time. Left positions also mirror the action rows so labels sit on the open side.
- 2065b23: `Spinner`: a disabled spinner now fades like the other disabled fields, instead of looking like one sitting at its bounds.

## 0.7.0

### Minor Changes

- 4fbf66b: Colour sets: `ThemeProvider` now resolves its tokens from a palette rather than
  from `theme.json` directly. Six Material 3 schemes ship as `palettes`, an
  `initialPalette` prop picks the one an app starts on, and `useTheme()` exposes
  `palette`/`setPalette` to swap it at runtime. `createPalette(seed)` derives a
  complete light/dark token set from one source colour the way Material 3 does —
  tonal palettes for primary, secondary, tertiary and the neutrals, with error
  left on the fixed Material red. Nothing changes for an app that does not pass
  `initialPalette`: the default is the baseline scheme the library already had.

## 0.6.0

### Minor Changes

- 48c6ab0: `Modal`'s `visible` prop is required.

  It was the only overlay in the kit where it was optional — `Snackbar`, `Banner`,
  `ConfirmDialog`, `Popover`, `BottomSheet` and `Menu` all require it — and it had
  no default, so `visible` was `undefined` and the dialog never appeared. `<Modal>`
  type-checked and rendered nothing.

  This is a type-level tightening, so it can fail a build that previously
  compiled. Nothing that worked stops working: any call site it flags is one
  whose modal was permanently invisible, and the fix is to pass the state that
  should have been driving it.

## 0.5.1

### Patch Changes

- 3fccd18: Fix Divider's sizing, and stop the language selector falling back to Italian.

  - A labelled `Divider` no longer carries `contentSpacing` on its own container.
    The margin belonged to the label alone; on the container it made the rule
    `contentSpacing * 2` wider than the box it was asked to fill and pushed it
    off-centre by `contentSpacing`, so in a 360px-wide parent the right-hand
    segment ran out past the edge.
  - A `Divider` with no label is now one unbroken line. It used to render the
    label's spacing anyway, opening a `contentSpacing * 2` hole in the middle of
    itself — visible in `<Divider />`, in `ListSection`'s `divider` prop and in
    the date-time picker surface, and the reason `Menu` passes
    `contentSpacing={0}`.
  - A vertical `Divider` sizes itself: `alignSelf: "stretch"` for the height, and
    no `flex: 1`, which in the row a vertical rule lives in made the hairline grow
    across the whole row instead of separating it. It no longer needs a wrapper
    to be visible.
  - `LanguageSelector` falls back to the first configured language rather than
    hardcoded `"it"` when `currentLang` is not one it knows.

## 0.5.0

### Minor Changes

- 4994093: **Breaking: the navigators are gone. The library is navigation-agnostic.**

  `DrawerNavigation`, `StackNavigation` and the drawer body `CustomDrawerContent` no longer
  ship with `@its/glowup-ui`, along with the types they needed: `DrawerNavigationProps`,
  `StackNavigationProps`, `Route`, `UserProps` and `UserStatus`.

  With them go all three navigation peer dependencies — `@react-navigation/drawer`,
  `@react-navigation/native-stack` and `@react-navigation/native`. (The last one was declared
  but never actually imported by any component.) Installing the library no longer drags a
  navigator, `react-native-screens` or `react-native-reanimated` into a consumer's dependency
  graph unless the consumer wants them.

  What stays: every navigation **widget**, because none of them depends on a navigator —
  `AppBar`, `NavigationBar`, `Tabs`/`TabContent`, `Breadcrumbs`, `Pagination`, `Stepper` and
  `DrawerPreferenceItem`. `AppBar`'s props are still navigator-shaped (`navigation`, `route`,
  `options`, `back`, `isPinned`) and structurally typed, so it still drops straight into a
  React Navigation `header` renderer.

  ### Migration

  The navigators were thin wrappers around React Navigation — a routes array, the themed
  `AppBar` as `header`, and a drawer body — so they belong to the app that owns its routing.
  Copy them into your app: this repo's playground now keeps its own copies at
  `apps/playground/navigation/` (`DrawerNavigation.tsx`, `DrawerContent.tsx`,
  `StackNavigation.tsx`, `Route.ts`, `User.ts`, ~380 lines total, unchanged except that they
  import the library by package name).

  ```diff
  -import { DrawerNavigation } from "@its/glowup-ui";
  +import DrawerNavigation from "./navigation/DrawerNavigation";
  ```

  Everything those files need from the library is part of its public API (`AppBar`, `Avatar`,
  `LanguageSelector`, `Toggle`, `Typography`, `DrawerPreferenceItem`, `useTheme`, `Theme`,
  `MaterialCommunityIconsGlyphs`), so the copy compiles as-is.

## 0.4.1

### Patch Changes

- acf4691: Stop publishing source maps. The tarball goes from 706 files / 2.54 MB unpacked to 406 files
  / 1.47 MB (0.46 MB → 0.26 MB compressed) — the maps were 300 files and 1.05 MB of it.

  `sourceMaps: false` on bob's commonjs and module targets removes the `.js.map` files and the
  `//# sourceMappingURL` comments that referenced them. bob's typescript target passes
  `--declarationMap` unconditionally, so the `.d.ts.map` files are still generated; they are
  excluded from the package (`!**/*.map` in `files`) and a post-build step deletes them along
  with the comments in the shipped `.d.ts` files, so nothing in the tarball points at a map
  that consumers do not receive.

  Note for anyone who relied on them: `src` is still published, so types and runtime code are
  unchanged — only stepping into the original sources through a source map is gone.

## 0.4.0

### Minor Changes

- 1a5cfa2: Make the theme's public types self-contained, declare the `react-dom` peer, and give the
  package its own tests and README.

  **Theme types no longer depend on a JSON import.** `Theme` used to be derived from
  `typeof themeConfig`, which made the emitted `ThemeProvider.d.ts` import `./theme.json` — a
  file the declaration build does not emit, so a consumer's `tsc` could not resolve the theme
  type at all (and would have needed `resolveJsonModule` even if it could). The tokens are now
  spelled out as `ThemeColorTokens`, `ThemeSpacingTokens`, `ThemeShapeTokens` and
  `TypographyVariant`, all exported; `theme.json` stays the runtime source of truth and a
  type-level guard fails the build if the two ever drift apart. `Theme` itself is structurally
  unchanged, so consumer code needs no edits.

  **`react-dom` is now declared as an optional peer dependency.** `DateTimePicker.web.tsx`
  imports `createPortal` from it, and the dependency was previously undeclared.

  Also: the package ships with its own jest-expo test suite instead of relying on the demo
  app's, `npm run validate-package` runs publint + are-the-types-wrong over the built artefact,
  and the README now carries the full component reference (it used to live only in the
  monorepo's root README, so npm consumers never saw it).

## 0.3.0

### Minor Changes

- 97efc5b: Add `AnimatedFAB`, put the two genuinely inline overlays behind `Portal`, and finish the
  playground catalogue.

  **`AnimatedFAB`** — the last react-native-paper component the kit was missing. Animates between
  an icon-only circle and a labelled pill; drive `extended` from a scroll offset for the M3
  shrink-on-scroll behaviour. `animateFrom` picks the edge the label grows from, `iconMode` decides
  whether the icon stays put or travels with the pill, and `placement="inline"` drops the absolute
  positioning so it can sit in a toolbar. The label is measured by an off-layout probe rather than
  the visible copy: measuring the visible one inside a container whose width animates and clips
  would report a width that changes every frame and feed back into the animation.

  **Overlays through `Portal`** — `Tooltip` and `Autocomplete`'s suggestion list now render through
  a mounted `Portal.Host`, so they escape an `overflow: hidden` parent and any sibling stacking
  context; `Tooltip` is also clamped to the window and `Autocomplete`'s list flips above the field
  when there is no room below. With no host mounted both stay exactly where they were, anchored in
  place, so this is opt-in and backwards compatible.

  Only those two moved, and that is the point. `Modal`, `ConfirmDialog`, `Popover`, `Menu`, `Select`
  and `BottomSheet` already go through a native `Modal` — a separate window on native, a
  `createPortal` into `document.body` on web — which is stronger isolation than an in-tree Portal,
  so migrating them would have been a regression. Portal earns its place in exactly the two cases a
  `Modal` cannot serve: a tooltip must never take touches, and the Autocomplete list must not steal
  focus from the field being typed into.

  Also skips `AnimatedFAB`'s dead mount animation — the value is initialised from `extended`, so
  animating to it on the first pass only scheduled a wasted frame.

  **Playground** — every component the library exports is now in the catalogue (84, up from 61 — 23 added),
  with the props panel wired for each: `Icon`, `TouchableRipple`, `HelperText`, `ListSection`,
  `ListSubheader`, the four `Card` parts, `AnimatedFAB`, `RadioButton`, `ToggleButton`,
  `AspectRatio`, `Center`, `Spacer`, `TabContent`, `Portal`, `LanguageSelector`,
  `DrawerPreferenceItem`, `ClockDial`, `DatePicker`, `TimePicker` and `TimeSelect`. The `Portal`
  demo shows content escaping a real clipping parent, since that is the only thing worth seeing.

  Props that shipped in the previous release but never reached the panel are there now too: `Modal`
  `dismissable` / `scrollable` / `icon`, `FAB` `placement`, `Tooltip` `enterDelay` / `leaveDelay` /
  `hideDelay`, `ToggleButtonGroup` `multiSelect` / `fullWidth` / `showSelectedCheck` / `disabled`,
  and `Card`'s `elevated` variant, which the panel had been missing since the variant existed.

  `AppBar`, `DrawerNavigation`, `StackNavigation` and `StatusBar` stay out of the catalogue, with
  the reason recorded in the source: the first three need a navigator's `navigation` / `route` /
  `options` or a `NavigationContainer` plus a route array, and `StatusBar` paints nothing of its
  own. Faking a navigator to fill the grid would preview a stub, not the component.

- 61853f8: Rebuild the date and time pickers on the Material 3 spec, modelled on
  `react-native-paper-dates`, and drop the OS pickers.

  `DateTimePicker` no longer renders `react-native-modal-datetime-picker` on iOS/Android: the same
  in-house surface now renders on every platform — a dialog on native, a popover docked to the field
  on web — so the picker follows `theme.json` instead of whatever the OS ships, and behaves the same
  on all three. Both native peer dependencies (`react-native-modal-datetime-picker`,
  `@react-native-community/datetimepicker`) are gone.

  New:

  - **M3 dialog chrome** — supporting text, a headline of the current draft, and a
    calendar↔keyboard toggle.
  - **Analog clock** — `ClockPicker` (hour/minute readouts + AM/PM switch) over `ClockDial`, the M3
    face with drag-to-set and an inner 13–00 ring in 24-hour mode. Drawn with plain Views, so it
    adds no SVG dependency. Replaces the scrolling columns inside the pickers; `TimeSelect` stays
    exported for compact inline use.
  - **Range and multiple selection** — `selectionMode="range" | "multiple"`, with a continuous band
    across the grid for a range. `DateRangePicker` locks the former.
  - **Typed entry** — the field and the dialog accept a date typed in the locale's own field order
    (`22/11/2026` in it-IT, `11/22/2026` in en-US), validated against `validRange` on blur.
    `DatePickerInput` locks it on.
  - **Endless month scrolling** — the calendar virtualizes months in one `FlatList`; `scrollMode="paged"`
    keeps the previous month-at-a-time chevrons.
  - `mode="datetime"` is now a two-step flow (day, then time) with Back/Next.

  Breaking:

  - `variant` (`"auto" | "native" | "inline"`) is removed — there is only one surface now.
  - `minimumDate` / `maximumDate` are replaced by `validRange={{ startDate, endDate, disabledDates }}`
    on `DateTimePicker` and `Calendar`. `isDateDisabled` still takes rules `validRange` cannot express,
    and no longer changes which surface is used.
  - `Calendar` reports through `onChange` / `onRangeChange` / `onDatesChange` depending on
    `selectionMode`.
  - `DateTimePickerProps` is a union discriminated on `selectionMode`; the value and `onChange`
    shapes follow it.

- e3dcb1c: Close the gaps against `react-native-paper`'s component set and fix the places where its
  implementation was better.

  **New components**

  - `Icon` — a source-agnostic icon primitive. Accepts a MaterialCommunityIcons glyph name, a
    bitmap (`require(...)` / `{ uri }`), a render function, or a ready-made element, so a consumer
    can bring their own icon set instead of being pinned to one font. `flipForRTL` mirrors
    directional glyphs.
  - `TouchableRipple` — a `Pressable` that paints the Material 3 state layer (8% hover, 10% focus,
    12% press) over a given surface and falls back to `android_ripple` on Android. Every
    interactive surface in the kit re-derived this triple by hand; the exported `useStateLayer`
    hook gives the same colours to components that already own their `Pressable`.
  - `HelperText` — the supporting text under a form control, with `type="info" | "error"`, an
    animated `visible`, the error glyph, and the field gutter. `Input`, `FormControl`, `PinInput`,
    `Autocomplete` and the date/time picker field now all render this instead of five near-copies
    of the same block, so error text finally looks the same on every field.
  - `Portal` / `Portal.Host` — renders an overlay at the host instead of in place, so it escapes a
    clipping parent, sits above siblings regardless of elevation, and is not dragged by a
    `ScrollView`. With no host mounted the children render inline, so opting in is safe in a tree
    that has not been wrapped.
  - `Card.Title` / `Card.Content` / `Card.Cover` / `Card.Actions` — the card header, body, media
    band and action row as composable parts (also exported as `CardTitle` and friends). `Card` was
    a bare container, so every card header was hand-built.
  - `ListSection` / `ListSubheader` — a labelled group of `ListItem`s, with the label marked as a
    heading so assistive tech can jump between groups.

  **Theme**

  - Added the missing Material 3 colour roles `inverseSurface`, `inverseOnSurface`,
    `inversePrimary`, `surfaceTint` and `scrim` to both schemes. `Tooltip` used `onSurface` /
    `surface` as a stand-in for the inverse pair, and `Modal` hardcoded `rgba(0, 0, 0, 0.5)` for
    its scrim.

  **Fixes**

  - `Modal`: the scrim is now the `scrim` role at 32% instead of a hardcoded black; new
    `dismissable` (tap the scrim, press ESC on web — `onRequestClose` never covered the web ESC
    key), `scrollable` for content taller than the dialog, an `actions` slot, and an `icon` slot.
    Dropped the `flex: 1` on the body, which inside the centred column stretched the body to fill
    the dialog and pushed the actions off short content. Added `maxWidth`/`maxHeight` so a dialog
    stays on screen.
  - `ConfirmDialog`: uses the new `actions` slot instead of a button row inside the body, and
    gained `icon` and `dismissable`.
  - `FAB`: the hover state was `theme.colors.primaryContainer + "CC"` — string concatenation that
    silently produced an invalid colour for any non-6-digit-hex token and had no press state. It
    now uses the M3 state layer. New `placement="inline"` drops the absolute positioning so a FAB
    can sit in a toolbar or a card action row.
  - `Tooltip`: `enterDelay` / `leaveDelay` so sweeping the pointer across a toolbar no longer
    flashes every tooltip in the row; shows on keyboard focus, not just hover; timers are cleared
    on unmount.
  - `ToggleButtonGroup`: per-option `disabled`, group-wide `disabled`, `fullWidth` for equal-width
    segments, `showSelectedCheck` for the M3 segmented-button check mark, and correct roles — a
    single-select group is a `radiogroup` of `radio`s, a multi-select one a set of `checkbox`es,
    where before every segment announced as a plain button.
  - `Card`: `borderRadius` and `padding` now come from the shape and spacing tokens rather than
    literal `12` / `16`.

### Patch Changes

- 9afff72: Hold each component's `Animated.Value` in lazy state (`useState(() => new Animated.Value(…))`)
  instead of `useRef(new Animated.Value(…)).current`, in `Toggle`, `Snackbar`, `Tabs`, `SpeedDial`,
  `CircularProgress` and `LinearProgress`.

  Behaviour is unchanged — the instance is still created once and stays stable — but the value is
  read during render to build the interpolations, which is not what refs are for; the ref form also
  re-ran `new Animated.Value(…)` on every render and threw the result away. This clears
  `react-hooks/refs`, letting `npm run lint` gate CI.

## 0.2.0

### Minor Changes

- 1121ad8: Close the coverage gaps found by auditing the kit against NativeBase, and rewrite the date/time
  picker family.

  **New components.** Layout primitives `Box`, `Stack`/`HStack`/`VStack`, `Center`, `Spacer`, `Grid`
  and `AspectRatio`, all taking spacing/shape/color as theme token names. `FormControl` (with
  `useFormControl`), `PinInput`, `Autocomplete`, `IconButton`, `Link`, `Image`, `Stat`, `Collapse`,
  and `ToastProvider` + `useToast` for imperative, queued toasts.

  **Date/time pickers.** `Calendar`, `TimeSelect`, `DatePicker` and `TimePicker` are now exported,
  and `DateTimePicker` was rebuilt on top of them. Month and weekday names, week start, 12h/24h and
  AM/PM labels are derived from `Intl` instead of the hardcoded Italian arrays the web picker
  shipped; `mode="time"` and `mode="datetime"` get a real styled surface instead of an invisible
  native input; the web popover flips and clamps to the viewport and follows scroll/resize. New
  props: `minimumDate`, `maximumDate`, `isDateDisabled`, `error`, `helperText`, `required`,
  `clearable`/`onClear`, `placeholder`, `minuteInterval`, `locale`, `firstDayOfWeek`, `variant`,
  `labels`, `style`, `testID`. Full keyboard navigation on web (arrows, PageUp/PageDown, Home/End,
  Enter, Escape).

  `value` widens to `Date | null` so a picker can render empty; `onChange` keeps its
  `(date: Date) => void` signature, and clearing goes through `onClear`.

  **Fixes.** `Input`'s focus ring and error border were dead code — a leftover `BISECT-TEST` stub
  replaced the glow styles with a plain grey border, so a field with an `error` message looked
  normal. `Snackbar`'s `icon` is now typed as an icon name instead of `string` cast to `any`.
  `PressableState` gained the `focused` flag react-native-web provides.
