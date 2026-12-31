# Glowup Component Map (Gate 1 — no reinvention)

Describes `@its/glowup-ui` **0.16.1** (checked 2026-12-31). The package exports 127 components
(compound parts and providers included) and the `Alert` function, so the index below has 128 names.
The list of record is `packages/ui/src/index.ts` in the Glowup repository: a name that is not exported there does not exist. **Before writing a custom
`View`+`Pressable` block, find the requirement here.** If it's listed, use the component. A custom
build is a Gate-1 FAIL unless you first name the missing primitive and why existing ones can't
compose to cover it. Props and defaults: `glowup-spec.md`.

## "I need to…" → use

| Requirement | Use | Do NOT build |
|---|---|---|
| A tappable action | `Button` (`variant`: `filled`/`tonal`/`outlined`/`text`; `color` role) | custom `Pressable` + styled label |
| An icon-only action | `IconButton` (needs `accessibilityLabel`; `badge` for a count) | `Button` with only an icon |
| An action that shows its own progress | `ProgressButton` | `Button` + separate bar |
| A main action plus related ones | `SplitButton` | `Button` glued to a `Menu` anchor |
| A tappable content block | `Card onClick` (+ `Card.Title`/`Card.Content`/`Card.Cover`/`Card.Actions`) | `TouchableOpacity` wrapping a `View` |
| Primary action floating over content | `FAB` (`variant="extended"` for a label) | absolutely-positioned custom button |
| A fan of quick actions | `SpeedDial` | stack of custom FABs |
| Pick one or more of a few visible options | `ToggleButtonGroup` · `ButtonGroup` (`connected`) · `ChipGroup` (filters) | row of custom toggled buttons |
| A tag / status pill | `Chip` (interactive) · `StatusBadge` (status) · `Badge` (count or dot) | custom rounded `View` with text |
| A count on an icon | `IconButton badge` (or `IconButton` beside a `Badge`) | custom dot `View` |
| Inline navigation text | `Link` | `Text` with `onPress` |
| Copy a value / save a file | `Clipboard` · `Download` | custom copy or export button |
| Single-line text entry | `Input` (`variant` outlined/filled, affixes, `type="number"`) | bare `TextInput` + border styles |
| Multi-line text entry | `InputArea` (`rows`, or `minRows`/`maxRows`) | `Input` stretched by hand |
| Password entry | `PasswordField` (reveal toggle, `showStrength`) | `Input` + eye icon wired by hand |
| One-time code / PIN | `PinInput` | row of single-character `Input`s |
| Number with +/- steppers | `NumberField` | `Input` + manual +/- buttons |
| Choose from a fixed list | `Select` (`multiple`, `showAsChips`, `nullable`) | custom dropdown overlay |
| Free text with suggestions / server search | `Autocomplete` (`onSearch`, `multiple`) | `Input` + custom list |
| Boolean in a form | `Checkbox` · `Switch` | custom square/switch |
| Several independent choices | `CheckboxGroup` | mapped `Checkbox`es + own array state |
| One-of-many in a form | `RadioGroup` (or single `RadioButton`) | custom radio circles |
| A range value | `Slider` | custom draggable track |
| Search box | `SearchBar` (`debounceTime`, `showLoading`) | `Input` + magnifier glued on |
| Date / time picking | `DatePicker` (`selectionMode="range"`) · `TimePicker` · `DateTimePicker` | custom calendar |
| A week of days / an agenda | `WeekStrip` · `DayTimeline` (`list`/`grid`/`month`) · `PrevNext` | custom day row or calendar grid |
| Star / score input | `Rating` | mapped custom icons |
| File picking / upload with progress | `Upload` | custom dropzone |
| Text that edits in place | `Editable` | text swapped for an `Input` by hand |
| A form with validation and submit | `Form` + `FormField` (`rules`) + `Button type="submit"`; `useForm` to drive it | `useState` per field + hand-written validation |
| Label/helper/error around a bare control | `FormControl` · `HelperText` | custom label + red text |
| A person/entity marker | `Avatar` | custom circular image `View` |
| A homogeneous list of rows | `ListItem` in a `ListSection` | mapped `<View>` rows ← common slop |
| A simple data table | `Table` (`columns` + `data`, `rowsPerPage`) | hand-built rows/columns ← common slop |
| A large sortable dataset | `DataGrid` (virtualised, `onSort`, `renderCell`, `rowActions`) | `Table` with thousands of rows |
| A hierarchy | `Tree` (selection, checkboxes, lazy children) | nested mapped rows |
| A single KPI | `Stat` (`delta`, `trend`) | `Card` with a big number |
| A read-only label + value pair | `CaptionValue` | two `Typography`s per field |
| An image with loader and fallback | `Image` (needs `alt`) | bare image + own placeholder |
| Code / a QR code / an embedded page | `CodeBlock` · `QrCode` · `IFrame` (web only) | custom renderers |
| Extra info on hover/long-press | `Tooltip` · `HoverCard` (rich content) | custom absolute bubble |
| Expand/collapse a section | `Accordion` · `Collapse` (bare animation) | custom height-animated `View` |
| A swipeable set of items | `Carousel` | custom `ScrollView` paging |
| Transient message | `useToast()` under `ToastProvider` (or a controlled `Snackbar`) | custom timed toast |
| Persistent inline message | `Banner` (`info`/`warning`/`error`, ≤2 actions) | custom colored strip |
| A centered dialog | `Dialog` (`actions`, `form`, `fullScreen`) | custom overlay + `View` |
| Confirm / cancel, or an alert | `AlertDialog` (`destructive`, `cancelText`) | `Dialog` + two hand-wired buttons |
| Anchored floating panel | `Popover` | custom positioned `View` |
| Bottom drawer of actions/content | `BottomSheet` | custom slide-up `View` |
| A side sheet (filters, details) | `Drawer variant="swipeable" position="right"` | custom sliding panel |
| An action menu off an anchor | `Menu` (`destructive`, `selected`, dividers) | custom list overlay |
| Loading placeholder | `Skeleton` (`preset="list"`) | custom pulsing `View` |
| Spinner / progress ring | `CircularProgress` | custom rotating icon |
| Progress bar | `LinearProgress` (determinate/indeterminate, `label`) | custom width `View` |
| Nothing-here placeholder | `EmptyState` (icon + title + description + action) | custom centered message ← often skipped |
| Top app bar | `AppBar` (`title`, `leading`, `actions`) | custom header row |
| Bottom nav (compact windows) | `NavBar` | custom tab row |
| Side nav (medium/expanded windows) | `NavigationRail` · `Drawer` + `DrawerItem`/`DrawerSection` | custom sidebar |
| A bar of contextual actions | `Toolbar` (`docked`/`floating`) | custom action row |
| Top tabs | `Tabs` + `TabContent` | custom tab switcher |
| Location trail | `Breadcrumbs` | custom `/`-joined text |
| Paged navigation | `Pagination` | custom page buttons |
| Multi-step flow header | `Stepper` (`steps`/`dots`/`progress`) | custom numbered dots |
| A themed surface (elevation/tone) | `Paper` (`elevation` 0–5, `outline`, `glow`) | `View` + manual shadow/bg |
| A rule / labeled separator | `Divider` (h/v, optional label) | `View` with height:1 + bg |
| Any text | `Typography` (`variant`, `color`) | `Text` + raw `fontSize` |
| An icon | `Icon` (glyph name, image or element) | importing an icon font directly |
| Spaced children | `VStack`/`HStack`/`Stack` (`spacing="m"`) · `Spacer` | `View` + margins on each child |
| A responsive grid / a dashboard layout | `Grid` (12 columns, `size={{ xs, md }}`) · `GridLayout` | `flexWrap` + computed widths |
| A token-driven box | `Box` (`background`, `radius`) · `Center` · `AspectRatio` | `View` + literal colors |
| Show/hide by window size | `Visible` · `useBreakpoint()` · `useBreakpointValue()` | reading the window width by hand |
| Themed scroll area | `ScrollArea` | `ScrollView` + custom scrollbar |
| Pressable with the M3 state layer | `TouchableRipple` (escape hatch only) | opacity-on-press |
| Drag and drop | `DragDropProvider` + `Draggable` + `Droppable` | responder code by hand |

## Full index (by family)

**Theme & providers:** ThemeProvider, AlertProvider (+ `Alert()`), ToastProvider (+ `useToast()`), LinkProvider, ViewportProvider
**Foundations:** Typography, Divider, Paper, Card (CardTitle, CardContent, CardCover, CardActions), Icon, TouchableRipple
**Layout:** Box, Center, Stack (HStack, VStack), Spacer, Grid, GridLayout (GridCells, GridResizeHandles), AspectRatio, AbsoluteCenter, Break, ScrollArea, Visible, Portal (PortalHost)
**Actions:** Button, ProgressButton, IconButton, SplitButton, Link, Clipboard, Download, FAB, SpeedDial, ToggleButton, ToggleButtonGroup, ButtonGroup, Chip, ChipGroup
**Inputs:** Input, InputArea, PasswordField, PinInput, NumberField, Select, Autocomplete, Checkbox, CheckboxGroup, RadioButton, RadioGroup, Switch, Slider, SearchBar, Rating, Editable, Upload
**Forms:** Form, FormField, FormControl, HelperText (+ `useForm`, `useFormField`, `useWatch`, `useFormState`)
**Date & time:** DatePicker, TimePicker, DateTimePicker, WeekStrip, DayTimeline, PrevNext
**Data display:** Avatar, Badge, StatusBadge, Blink, Stat, CaptionValue, ListItem, ListSection, ListSubheader, Table (TableHead, TableRow, TableHeaderCell, TableCell, CellText), DataGrid, Tree, Tooltip, HoverCard, Accordion, Collapse, Carousel, Image, IFrame, CodeBlock (HighlightedCode), QrCode
**Feedback & overlays:** Snackbar, Banner, Dialog, AlertDialog, Popover, BottomSheet, Menu, Skeleton, CircularProgress, LinearProgress, EmptyState
**Navigation:** AppBar, NavBar, NavigationRail, Drawer (DrawerItem, DrawerSection), Toolbar, Tabs, TabContent, Breadcrumbs, Pagination, Stepper
**Drag and drop:** DragDropProvider, Draggable, Droppable

`AlertProviderWrapper` is still exported but deprecated (a pass-through of `AlertProvider`).

## Removed names → what to use now

Old code and old versions of this skill use names that are **no longer exported**:

| Removed | Use |
|---|---|
| Modal | `Dialog` |
| ConfirmDialog | `AlertDialog` (`confirmText`→`actionText`, `onConfirm`→`onAction`; pass `cancelText`, it has no default) |
| Toggle | `Switch` (`onValueChange`→`onChange`) |
| Spinner (the number stepper) | `NumberField` |
| NumericInput | `Input type="number"` with `precision`, `prefix`, `suffix` |
| IconBadge | `IconButton` with `badge`, or an `IconButton` beside a `Badge` |
| NavigationBar | `NavBar` (`onItemPress`→`onClick`) |
| TopAppBar · NavigationDrawer · SideSheet | `AppBar` · `Drawer` · `Drawer variant="swipeable" position="right"` |
| AnimatedFAB | `FAB variant="animated"` |

Renamed props that old code still carries: `onPress`→`onClick` (`Button`, `Card`, `Chip`,
`IconButton`, `FAB`, `Avatar`, `ListItem`); `mode`→`variant` (`Button`, `Chip`, `IconButton`);
`onChangeText`→`onChange` (`Input`, `SearchBar`, `PinInput`, `Autocomplete`); `Select`
`onSelect`→`onChange`, `multiSelect`→`multiple`; `Snackbar` `type`→`severity`; `Pagination`
`page`/`onPageChange`→`activePage`/`onChange`; `ListItem` `leading`/`trailing`→`icon`/`action`.

## Verified gaps (0.16.1)

Things the library does **not** have. In `map` mode say so instead of inventing a component;
in `build` mode this is where the Gate-1 escape hatch legitimately applies.

- **No audio or video player.** Nothing plays media. A player is a custom component built from
  `IconButton`, `Slider`, `LinearProgress` and `Typography`; playback is the app's own dependency.
- **No single app-shell component.** The frame of an app is composed: `AppBar` on top,
  `NavigationRail` or a static `Drawer` at the side on medium/expanded windows, `NavBar` at the
  bottom on compact ones, switched with `Visible`. The library ships no navigator either.
- **`DataGrid` has no filtering and no server-side pagination.** There are no filter props:
  filter the rows before passing `data` (a filter bar is `SearchBar` + `ChipGroup`).
  `rowsPerPage` only slices the `data` it was given, client-side; for server data use
  `onEndReached` (infinite scroll) or fetch each page yourself and drive a separate `Pagination`.
  Sorting is reported through `onSort`; the caller sorts.
- **`IFrame` is web only**: on iOS and Android it draws its `fallback`.
- **`Upload`, `Clipboard` and `Download` need an adapter on native** (`onPick`, `copy`, `save`):
  the library depends on no native module.

## Composition over new components

Most "missing" needs are compositions of the above, not new components:
- A settings screen = `ListSection`s of `ListItem`s with an `action` (`Switch`/`Chip`/`IconButton`).
- A filter bar = `SearchBar` + `ChipGroup` (or `ToggleButtonGroup`).
- A detail header = `Paper` + `Typography` (title) + `StatusBadge` + `Button`s.
- A detail body = `Grid` of `CaptionValue`s under `Typography` section titles.
- A KPI row = `Grid` of `Stat`s. A dashboard = `GridLayout` of `Paper`s.
- An entity summary tile = `Card` + `Card.Title` + `Card.Content` + `Card.Actions`.
Reach for a new component only when composition genuinely can't express it.
