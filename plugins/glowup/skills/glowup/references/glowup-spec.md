# Glowup Component Library — Condensed Specification

`@its/glowup-ui` **0.16.1** (checked 2026-12-31): a Material Design 3 (Material You) library for
Expo React Native + react-native-web. This file condenses the library's own `components.md` and
its generated component inventory: for each component, what it is for, the props that matter and
their defaults. It is not the full prop list. When this file and the source disagree, **the source
wins** (`packages/ui/src/index.ts` for what exists, each component's `.tsx` for its props).

**Reading the entries.** `*` marks a required prop; a value in parentheses is the default.
`†` marks what comes with the release after 0.16.1: use it only if the project's installed version is newer.
An *icon* is a MaterialCommunityIcons glyph name (kebab-case, `"bell-outline"`). `ColorRole` is
`primary`, `secondary`, `tertiary`, `error`, `success`, `warning`, `info` or `neutral`.
Event props are web-style in most components (`onClick`, `onChange`); the exceptions are named
where they occur (`onPress` on `Link`, `ToggleButton`, `RadioButton`, `SplitButton`;
`onValueChange` on `Checkbox`, `RadioGroup`, `Slider`, `ToggleButtonGroup`, `ButtonGroup`).
Almost every component also takes `style` and `testID`.

**Shared field props.** `Input`, `InputArea`, `PasswordField`, `Select`, `Autocomplete` and the
date pickers share: `label`, `placeholder`, `error` (a string: message + error styling),
`helperText` (hidden while there is an error), `required` (asterisk), `disabled`, `variant`
`"outlined"` (default) or `"filled"` (`fieldVariant` on the pickers), `labelPlacement` `"outside"`
(default) or `"inside"`, `fullWidth` (`true`), `density` `"normal"` or `"dense"` (40 px instead of
56), `reserveHelperText` (`false`).

---

## 1. Theme and providers

Tokens, roles and palettes are in `tokens.md`.

### ThemeProvider
Wraps the app. `initialPalette` (`palettes.baseline`), `initialMode` `"light"` | `"dark"` |
`"system"` (`"system"`), or controlled `mode` + `onModeChange`; `density` (default density of
`Input`, `Select`, `Button`, `DataGrid`); `onInteractionFeedback` (haptics hook: `"press"`,
`"toggle"`, `"selection"`, `"longPress"`); `themeScrollbars` (`true`, web).

`useTheme()` → `{ theme, toggleTheme, mode, setMode, palette, setPalette }`. The scheme showing is
`theme.isDark`; `mode` is the one chosen. `theme` holds `colors`, `typography`, `spacing`, `shape`,
`charts`, `isDark`.

Helpers: `getStateColor(base, on, state)` (`"hover"` 8%, `"focus"` 10%, `"press"` 12%),
`getGlowStyles(theme, isActive, error?)` (border + halo for a control that always has a 1px
border), `getFocusRing(theme, error?)` (a ring that never changes layout, for borderless
controls), `gradientStyle(from, to, angle = 90)`, `toneFrom(source, mode)` /
`toneFromColor` / `toneFromString` (a readable tinted `{ background, foreground }` pair),
`createPalette(seed, { id?, name?, chroma? })`, `useDensity()`, `useReduceMotion()`,
`useInteractionFeedback()`.

### AlertProvider
Cross-platform alert: mount it once, then call `Alert(title, message, buttons)` (native alert on
iOS/Android, a `Dialog` on web). `AlertProviderWrapper` is deprecated (a pass-through).

### ToastProvider
Imperative queued toasts. Props: `position` (`"bottom-center"`), `maxVisible` (`1`), `duration`
(4000). `useToast()` → `show(options)`, `success`, `error`, `warning`, `info`, `hide()`.
Options: `message`, `severity`, `variant`, `position`, `duration`, `icon`, `action`
`{ label, onClick }`, `onClose` (keeps it up until closed), `id` (same id replaces).

### LinkProvider
`navigate*` `(href) => void`: plugs the app's router into every `href` of `NavBar`,
`NavigationRail` and `DrawerItem`. The library imports no router.

### ViewportProvider
`width`: makes `useBreakpoint`, `Grid` and `Visible` see that width instead of the window's
(preview of a phone layout). Resizes nothing.

---

## 2. Foundations

### Typography
Themed text. `children*`, `variant` (`body1`): an alias (`h1`–`h6`, `subtitle1`, `subtitle2`,
`body1`, `body2`, `button`, `caption`, `overline`) or an M3 role name (`titleMedium`, …);
`color` (`onSurface`): a theme colour token or any colour string; `align`, `nowrap` (`false`),
`fontSize` (overrides the variant — avoid), `onClick`. Other `Text` props are forwarded.

### Divider
`orientation` `"horizontal"` (default) | `"vertical"`, `inset` (0), `thickness` (1),
`contentSpacing` (16), `children` (a centred label, horizontal only).

### Paper
Tonal surface. `children*`, `elevation` 0–5 (1; maps to surface tone + shadow), `outline`
(`false`; 1px `outlineVariant` border), `glow` (`false`).

### Card
Content surface for one entity. `children*`, `variant` `"filled"` (default) | `"elevated"` |
`"outlined"` | `"glow"`, `onClick` (makes it a button), `selected` (primary border),
`accessibilityLabel`, `disabled`†. Compound parts, also exported as `CardTitle`, `CardContent`, `CardCover`,
`CardActions`:
- `Card.Title`: `title*`, `subtitle`, `startIcon`, `endIcon`, `titleNumberOfLines` (1),
  `subtitleNumberOfLines` (2)
- `Card.Content`: `children*`
- `Card.Cover`: `source*`, `alt*`, `ratio` (16/9)
- `Card.Actions`: `children*`, `align` `"end"` (default) | `"start"` | `"space-between"`

### Icon
Source-agnostic icon. `source*` (glyph name, image source, render function or element), `size`
(24), `color` (`onSurface`), `flipForRTL` (`false`).

### TouchableRipple
A pressable that paints the M3 state layer. `children*`, `underlayColor` (`surface`),
`rippleColor` (`onSurface`), `borderless` (`false`), `borderRadius`. `useStateLayer(base, on)`
gives the same colours to a component that owns its pressable.

---

## 3. Layout

`SpacingValue` = a `theme.spacing` key (`"xs"`…`"xl"`) or a number; `RadiusValue` = a
`theme.shape` key or a number; `ColorValue` = a theme colour token or any colour string.
Window size classes (M3): `compact` 0, `medium` 600, `expanded` 840, `large` 1200,
`extraLarge` 1600.

### Box
A view that reads shape and colour off the theme. `variant` (`"standard"`): `"flex"` (row),
`"column-flex"`, `"centered-flex"`, `"centered-column-flex"`, `"full-page-flex"`,
`"full-page-column-flex"`, `"full-size-flex"`, `"full-size-column"`,
`"full-size-centered-flex"`, `"full-size-centered-column-flex"`. `padding`, `margin`, `gap`
(numbers of px, every edge), `background` (`ColorValue`), `radius` (`RadiusValue`),
`borderWidth`, `borderColor`, `align`, `justify`, `width`, `height`, `wrap`.

### Center
A `Box` that centres on both axes. `direction` `"row"` (default) | `"column"`; other `Box` props.

### Stack / HStack / VStack
Evenly spaced children. `direction` `"vertical"` (default) | `"horizontal"` (locked by `HStack`
/ `VStack`), `spacing` (`"s"`): a token, px or numeric string; `dividers` (`true` or a node),
`reverse`; other `Box` props except `variant` and `gap`.

### Spacer
`size` (`SpacingValue`; omit to absorb leftover space), `axis` `"vertical"` (default) |
`"horizontal"`.

### Grid
12-column responsive grid. `container` (`false`), `columns` (12), `size`: columns, `"grow"`,
`"auto"` or per breakpoint `{ xs, sm, md, lg, xl }` (from 0 / 600 / 840 / 1200 / 1600);
`spacing` (`"s"`) or `{ row, column }`; `wrap` (`true`); `autoSize` (`false`; `true` =
`{ xs: 12, sm: 6, md: 4 }`).

### GridLayout
Places children on a cell grid from data (dashboards). `layout*`: `{ id, x, y, w, h }[]`, `id`
= the child's `key`; `columns` (12), `rowHeight` (48), `gap` (16), `stackBelow` (`"medium"`).
Editing: `editable` (`false`), `onLayoutChange`, `selected`, `onSelect`, `dropSize`, `onDrop`,
`spareRows` (4). Helpers: `clampGridItem`, `gridLayoutHeight`, `gridReadingOrder`.
`GridCells` and `GridResizeHandles` are its building blocks, rarely used directly.

### AspectRatio
`ratio` (1; width ÷ height), `width` (`"100%"`); other `Box` props except `height`.

### AbsoluteCenter
Centres a child over its parent, out of flow. `axis` `"both"` (default) | `"horizontal"` |
`"vertical"`.

### Break
Lets a child out of its container's padding. `inline`, `block`, `inlineStart`, `inlineEnd`,
`blockStart`, `blockEnd` (each a `SpacingValue`).

### ScrollArea
Scrollable area with themed scrollbars. `orientation` `"vertical"` (default) | `"horizontal"` |
`"both"`, `type` `"auto"` (default) | `"always"` | `"scroll"` | `"hover"`, `scrollbarSize` (10),
`scrollHideDelay` (600), `height`, `maxHeight`, `width`, `contentContainerStyle`, `onScroll`.

### Visible
Shows children by condition and window size class. `when` (`true`), `above`, `below`, `only`,
`fallback`, `keepMounted` (`false`).
`useBreakpoint()` → `{ width, sizeClass, atLeast(size) }`;
`useBreakpointValue(values, fallback)` picks a value by size class.

### Portal
Renders an overlay at the host. Mount `Portal.Host` (also exported as `PortalHost`) once near the
root; without a host `Portal` renders inline. `usePortalHost()` tells whether one is mounted.
`Tooltip`, `HoverCard`, `Autocomplete`'s list and the drag preview use it; the other overlays use a native modal.

---

## 4. Buttons and actions

### Button
`children`, `onClick`, `variant` `"filled"` (default) | `"tonal"` | `"outlined"` | `"text"`,
`color` (`"primary"`; a `ColorRole`, `"error"` is the destructive treatment), `iconName`,
`iconPosition` `"start"` (default) | `"end"`, `fullWidth` (`false`), `disabled`, `loading`
(inline spinner), `busy` (blocks presses, keeps the label), `badge` (a count after the label),
`density`, `type` `"button"` (default) | `"submit"` (submits the enclosing `Form`, shows
`loading` while it submits), `labelStyle`, `accessibilityLabel`, `feedback` (`true`).

### ProgressButton
A `Button` that carries the progress of its task. `status` `"idle"` (default) | `"loading"` |
`"success"` | `"error"` (controlled), `progress` 0–1 (undefined = indeterminate), `children`
(idle label), `loadingLabel`, `successLabel` (`"Done"`), `errorLabel` (`"Try again"`),
`indicator` `"fill"` (default) | `"bar"`, `successDuration` (2000) then `onSuccessEnd`,
`variant`, `onClick`, `iconName`, `disabled`, `fullWidth`, `feedback` (`true`)†.

### IconButton
Square icon-only action. `icon*`, `accessibilityLabel*`, `onClick`, `variant` `"standard"`
(default) | `"filled"` | `"tonal"` | `"outlined"`, `size` `"small"` | `"medium"` (default) |
`"large"` (32 / 40 / 48), `color` (`ColorRole`; omit for the neutral look), `selected` (toggle
state), `badge` (a count on the corner), `title` (tooltip), `loading`, `disabled`, `hitSlop`.

### SplitButton
A primary action joined to a menu. `children*` (label), `onPress*`, `items*` (`MenuItem[]`),
`mode` `"filled"` (default) | `"tonal"` | `"outlined"`, `iconName`, `disabled`, `feedback` (`true`)†.

### Link
Inline navigational text. `children*` (string), `href` or `onPress`, `variant` (`bodyMedium`),
`underline` `"hover"` (default) | `"always"` | `"none"`, `showExternalIcon`, `color`,
`allowedSchemes` (http, https, mailto, tel), `disabled`. Under a `LinkProvider` a relative
`href` goes to the app's router†.

### Clipboard
A copy trigger. `value*`, `copy` (writer; web has a default, native needs one), `onCopy`,
`timeout` (1500), `size` (`"large"`), `label` (`"Copy"`), `copiedLabel` (`"Copied"`), `children`
(own trigger: a node or `({ copied, copy }) => node`). Hook: `useClipboard(options)`.

### Download
A button that saves a file. `data` (string, object or blob) or `url`, `filename`, `mimeType`,
`save` (native writer), `onDownload`, `onError`, `variant` (`"filled"`), `color`, `icon`
(`"download"`), `children` (label or render function). Hook: `useDownload()`.

### FAB
`icon*`, `onClick*`, `label`, `variant` `"icon"` (default) | `"extended"` | `"animated"`, `size`
`"small"` | `"medium"` (default) | `"large"` (40 / 56 / 96), `placement` `"floating"` (default)
| `"inline"`, `position` (`"bottom-right"`), `disabled`. With `"animated"`: `extended` (`true`),
`animateFrom` (`"right"`), `iconMode` (`"static"`), `duration` (150). Respects safe-area insets.

### SpeedDial
FAB that expands a stack of labelled actions. `actions*` `{ id, label, icon, onPress }[]`,
`mainIcon*`, `position` (`"bottom-right"`), `openOnHover` (`false`), `defaultOpen` (`false`).

### ToggleButton / ToggleButtonGroup
Segmented buttons. Group: `options*` `{ label?, icon?, value, tooltip? }[]`, `value*` (an array
with `multiSelect`), `onValueChange*`, `multiSelect` (`false`), `fullWidth` (`false`),
`showSelectedCheck` (`false`), `disabled`, `accessibilityLabel`.
Single `ToggleButton`: `active*`, `onPress*`, `label`, `icon`, `tooltip`, `disabled`.

### ButtonGroup
M3 Expressive button group. `options*` `{ value, label?, icon?, disabled? }[]`, `value*`,
`onValueChange*`, `type` `"standard"` (default) | `"connected"`, `multiSelect` (`false`), `mode`
`"tonal"` (default) | `"outlined"`, `size` `"xs"` | `"s"` (default) | `"m"` (32 / 40 / 56), `disabled`†, `feedback` (`true`)†.

### Chip
`label*`, `onClick`, `onClose` (trailing X), `icon`, `selected` (`false`), `variant` `"filled"`
(default) | `"tonal"` | `"outlined"`, `color` (`ColorRole`), `size` `"small"` | `"medium"`
(default) | `"large"` (24 / 32 / 40 px), `border` `"rounded"` (default) | `"squared"` |
`"circular"`, `toneFrom` (tint from a colour or any text), `disabled`, `accessibilityLabel`†.

### ChipGroup
Filter chips with the selection handled. `options*`, `value*`, `onChange*`, `multiple` (`false`),
`required` (`false`; single select cannot be cleared), `variant` (`"outlined"`), `wrap` (`true`),
`disabled`†, `feedback` (`true`)†.

---

## 5. Inputs

### Input
Single-line field (shared field props apply). `value*`, `onChange*` `(text) => void`, `type`
`"text"` (default) | `"number"` (decimal keypad + sanitising), `precision`, `decimalSeparator`
(`"."`), `prefix`, `suffix`, `leadingIcon`, `trailingIcon`, `onTrailingIconPress`, `endAdornment`
(a real control at the end), `secureTextEntry`, `maxLength`, `allUpperCase` (`false`),
`readonly`, `inputProps` (hints for the underlying text input: `autoComplete`, `autoFocus`,
`onSubmitEditing`…), `inputRef`, `onFocus`, `onBlur`, `minHeight`.

### InputArea
Multi-line field. As `Input` plus `rows` (fixed height; 4 lines when none of the three is set),
`minRows` / `maxRows` (grow with the text).

### PasswordField
An `Input` for a password. `showToggle` (`true`), `defaultVisible` (`false`), `visible` +
`onVisibleChange`, `showStrength` (`false`), `strengthLabels`, `toggleLabels`, `autoComplete`
`"current-password"` (default) | `"new-password"`. `passwordStrength(value)` → 0–4.

### PinInput
One-time code. `value*`, `onChange*`, `length` (6), `onComplete`, `type` `"numeric"` (default) |
`"alphanumeric"`, `variant` (`"outlined"`), `mask` (`false`), `cellSize` (48), `autoFocus`,
`label`, `error`, `helperText`, `required`, `disabled`, `onBlur`†
(focus left the whole row).

### NumberField
Numeric field with +/- steppers. `value*` (number), `onChange*`, `label`, `step` (1), `min`,
`max` (no limit when unset), `disabled`; `error` (string)†, `helperText`†, `required`†, `onFocus`†,
`onBlur`†.

### Select
Dropdown. `options*`: `{ label, value, id?, icon? }[]` or plain strings; `value` (`null` for
none; an array with `multiple`), `onChange`, `multiple` (`false`), `showAsChips` (`false`),
`nullable` (`false`; clear button), `disabledOptions`, `emptyMessage` (`"No options"`),
`placeholder` (`"Select an option"`), shared field props (`helperText`†), `onBlur`† (the list
closed), `accessibilityLabel`† (when drawn without a label).

### Autocomplete
Text field with suggestions; free text allowed. `value*` (the text), `onChange*`, `options*`
`{ id, label, value, description?, icon? }[]`, `selected` + `onSelectedChange` (the chosen
option; arrays with `multiple`), `multiple` (`false`), `allowCustomValue` (`true`), `onSearch`
+ `debounce` (300) for server search, `filter`, `defaultOptions`, `minChars` (1),
`maxSuggestions` (8), `loading`, `emptyMessage`, `clearable` (`true`), `leadingIcon`,
`onBlur`†, `density`†, `reserveHelperText`†. Enter keeps the typed text until an arrow key has picked a
suggestion; with `allowCustomValue={false}` it takes the first one.

### Checkbox
`checked*`, `onValueChange*`, `label`, `labelPosition` `"right"` (default) | `"left"`,
`indeterminate`, `disabled`, `error` (boolean), `accessibilityLabel`† (when drawn without a label).

### CheckboxGroup
`options*` `{ label, value, disabled? }[]`, `value*` (array), `onChange*`, `label`, `direction`
`"column"` (default) | `"row"`, `error` (string), `helperText`, `required`, `disabled`.

### RadioButton / RadioGroup
Group: `options*` `{ id, label, value, disabled? }[]`, `value*`, `onValueChange*`, `label`,
`direction` (`"column"`), `error` (string), `disabled`, `helperText`†, `required`†. Single: `selected*`, `onPress*`, `label`,
`labelPosition`, `disabled`, `error`, `accessibilityLabel`†.

### Switch
`value*`, `onChange*`, `label`, `labelPlacement` `"end"` (default) | `"start"` | `"top"` |
`"bottom"`, `size` `"small"` | `"medium"` (default) | `"large"`, `accessibilityLabel` (when drawn
without a label, e.g. in a `ListItem` `action`), `disabled`.

### Slider
`value*`, `onValueChange*`, `onSlidingComplete`, `min` (0), `max` (100), `step`, `label`,
`showValueLabel`, `marks`, `interaction` `"both"` (default) | `"drag"` | `"click"`, `disabled`,
`accessibilityLabel`†.

### SearchBar
`value*`, `onChange*`, `onSubmit`, `onClear`, `placeholder` (`"Search"`), `icon` (`"magnify"`),
`debounceTime` (0), `showLoading` (`false`), `autoFocus`, `disabled`.

### Rating
`value*` (halves allowed), `onChange` (interactive when set), `max` (5), `size` (24), `interval`
`1` (default) | `0.5`, `icon` (`"star"`), `required` (`false`), `disabled`,
`accessibilityLabel` (`"Rating"`)†.

### Editable
Text that edits in place. `value` + `onChange` or `defaultValue`, `onSubmit`, `onCancel`, `type`
`"text"` (default) | `"textarea"` | `"number"` | `"select"` (`options`), `submitMode` `"both"`
(default) | `"blur"` | `"enter"` | `"none"`, `showControls` (`false`), `validate`, `placeholder`
(`"Edit"`), `label` (accessible name), `size` (`"medium"`), `renderDisplay`, `readOnly`,
`disabled`, `fullWidth` (`false`).

### Upload
File selection and upload. `value` + `onChange` or `defaultValue`, `accept`, `multiple`
(`false`), `maxSize`, `maxFiles`, `variant` `"dropzone"` (default) | `"button"`, `onUpload`
`(file, { onProgress, signal })`, `onReject`, `onPick` (the native picker adapter — without it
native draws no way to add files), `label`, `prompt`, `helperText`, `error`, `disabled`.
Helpers: `formatBytes`, `acceptMatches`, `validateFiles`.

---

## 6. Forms

### Form
Groups fields and a submit button; keeps values, errors and flags in a store outside React
state, so typing re-renders one field. `onSubmit` `(values)`, `onSubmitFailed` `(errors, values)`,
`initialValues`, `onValuesChange`, `validateOn` `"change"` (default) | `"blur"` | `"submit"`,
`disabled`, `form` (instance from `useForm()`). A `Button type="submit"` inside submits; on web
Enter in a field does too. Without any `FormField` it is a plain wrapper.

```tsx
<Form initialValues={{ email: "" }} onSubmit={save}>
  <FormField name="email" label="Email" rules={[{ required: true }, { type: "email" }]}>
    {(field) => <Input {...field} />}
  </FormField>
  <Button type="submit">Salva</Button>
</Form>
```

### FormField
Connects one control to a field of the surrounding `Form`. `name*` (`"email"`,
`"address.city"`, `"items[0].qty"`), `children*` (an element or `(field) => control`), `rules`,
`label`, `helperText`, `valuePropName` (`"value"`; `"checked"` for a `Checkbox`), `trigger`
(`"onChange"`; `"onValueChange"` for a `Checkbox` or a `Slider`), `control` (`false`; wraps a
control that draws no label or error of its own in a `FormControl`), `dependencies`,
`normalize`, `initialValue`, `validateOn`, `disabled`.
A rule: `required`, `type` `"email"` | `"url"` | `"number"`, `min`, `max`, `minLength`,
`maxLength`, `pattern`, `validator` `(value, values, { signal })` (sync or async; return the
message to fail), `message`.

### useForm, useWatch, useFormState, useFormField
`useForm(initialValues?)` → an instance: `getValues`, `getValue`, `setValue`, `setValues`,
`reset`, `validate`, `submit`, `setError`, `getErrors`, `isDirty`, `isTouched`, `isSubmitting`,
`subscribe`. `useWatch(name?)` reads values; `useFormState()` →
`{ isDirty, isSubmitting, isValidating, submitCount, errors }`; `useFormField(name, options?)`
drives a control `FormField` cannot wrap.

### FormControl
Label, control and supporting text for a control without its own. `children*`, `label`,
`helperText`, `error` (string), `required` (`false`), `disabled` (`false`). `useFormControl()`.

### HelperText
Supporting text under a control. `children*`, `type` `"info"` (default) | `"error"`, `visible`
(`true`), `disabled`, `padding` `"normal"` (default) | `"none"`.

---

## 7. Date and time

### DatePicker / TimePicker / DateTimePicker
One in-house M3 picker on every platform (dialog on native, docked popover on web); labels come
from `Intl`. `DatePicker` and `TimePicker` are `DateTimePicker` with `mode` locked.
`value*` (a date or `null`; a range or an array per `selectionMode`), `onChange*`, `mode`
`"date"` (default) | `"datetime"` | `"time"`, `selectionMode` `"single"` (default) | `"range"` |
`"multiple"`, `variant` `"default"` | `"static"` (inline, no field), `presentation` `"auto"`
(default) | `"popover"` | `"dialog"` (web), `fieldVariant`, `validRange`
`{ startDate?, endDate?, disabledDates? }`, `isDateDisabled`, `inputEnabled` (`true`),
`showToday` (`true`), `showOkButton` (`true`), `use24HourClock`, `minuteInterval` (1),
`clearable` + `onClear`, `locale`, `firstDayOfWeek`, `labels` (chrome strings, English by
default — pass translations), `relativeLabels`, `label`, `placeholder`, `error`, `helperText`,
`required`, `disabled`, `onBlur`†.

### WeekStrip
A week as a row of days, one chosen. `value*`, `onChange*`, `weekDays` (the work week),
`arrows` (`true` on web), `firstDayOfWeek`, `locale`, `gradient` (`false`), `labels`.

### DayTimeline
A day's or a period's events. `events*`, `layout` `"list"` (default) | `"grid"` | `"month"`,
`days`, `month`, `startHour` (8), `endHour` (20), `hourHeight` (48), `step` (30), `maxPerDay`
(3), `onEventPress`, `onSlotPress`, `onDayPress`, `onEventChange` (makes events draggable),
`resizable` (`false`), `loading` (`false`), `emptyState`.

### PrevNext
A label between a previous and a next arrow. `label*`, `onPrevious*`, `onNext*`,
`previousDisabled`, `nextDisabled`, `fullWidth` (`false`), `size` (`"medium"`), `labelVariant`
(`"labelLarge"`).

---

## 8. Data display

### Avatar
`source` (image), else `name` (initials), else `icon` (`"account"`); `size`: px or `"small"` |
`"medium"` (default) | `"large"` (32 / 40 / 56), `variant` `"circular"` (default) | `"rounded"`
| `"square"`, `status` `"online"` | `"offline"` | `"busy"` | `"away"`, `onClick`, `accessibilityLabel`†.

### Badge
Count or dot. `count` (omit for a dot), `max` (99), `showZero` (`false`), `size` `"large"`
(default) | `"small"`, `color` (`"error"`), `position` (pins it to a corner of its parent),
`visible` (`true`).

### StatusBadge
Labelled status pill. `label*`, `type` `"success"` (default) | `"error"` | `"warning"` | `"info"`
| `"neutral"`, `icon`, `toneFrom`.

### Blink
Fades its children in and out (a live indicator). `interval` (600), `active` (`true`),
`minOpacity` (0.2).

### Stat
A labelled metric. `label*`, `value*` (pre-formatted string), `delta`, `trend` `"up"` | `"down"`
| `"flat"`, `trendColor`, `valueColor`, `direction` `"column"` (default) | `"row"`, `helpText`,
`icon`.

### CaptionValue
A read-only caption + value pair. `caption`, `value`, `direction` `"column"` (default) | `"row"`,
`fallback` (`"N/A"`), `reverse` (`false`), `numberOfLines` (1), `gap` (4), `enableCopy`
(`false`), `showTooltip` (`false`), `captionColor`, `valueColor`.

### ListItem
A list row. `primaryText*`, `secondaryText`, `icon` (leading: a glyph name or a node such as an
`Avatar`), `action` (trailing: a value, a `Switch`, an `IconButton`), `onClick` (the whole row
becomes a button), `variant` `"contained"` (default) | `"outlined"` | `"standard"`,
`indicatorColor`, `dimmed` (`false`), `disabled` (`false`), `trailingWidth`, `accessibilityLabel`† (with `onClick`).

### ListSection / ListSubheader
`ListSection`: `children*`, `title`, `gap`, `showDividers` (`false`), `divider` (`false`).
`ListSubheader`: `children*`, a standalone group label.

### Table
A simple data table, drawn all at once. `columns` `{ id, label, alignment?, fallback?, width? }[]`
+ `data` (rows as `{ [column id]: cell }`), `tableTitle`, `rowsPerPage` (client-side paging with
a `Pagination`), `hover`, `selected` (row indexes in `data`), `onClick` `(row, index)`,
`emptyMessage` (`"No data"`), `width`, `height`. Without `columns` it is the container of the
primitives `TableHead`, `TableRow`, `TableHeaderCell`, `TableCell` (`align`, `width`, `flex`);
`CellText` draws a cell's text in the table's type. `labels`† translates the words the table says itself.

### DataGrid
Virtualised sortable grid for large datasets. `columns*`
`{ id, label, width?, sortable?, align?, fallback?, renderCell? }[]`, `data`, `sortColumn`,
`sortDirection`, `onSort` `(columnId, direction)` (the caller sorts), `onColumnReorder`,
`onEndReached` (infinite scroll; `onEndReachedThreshold` 0.5), `rowsPerPage` (client-side
paging; not with `onEndReached`), `loading` (`false`), `density`, `hover` (`false`), `selected`,
`onClick` `(row, index)`, `rowActions` `(row, index) => { icon, label, onPress }[]`,
`revealRowActions` `"always"` (default) | `"hover"`, `renderRow`, `sections`
`{ key, title, data }[]`, `emptyMessage`, `emptyState`, `tableTitle`, `width`, `height`, `labels`† (sort, reorder and pager words).
No filter props and no server-side pagination: see `components.md`, "Verified gaps".

### Tree
A hierarchy that opens and closes. `data*`: `{ id, label, icon?, children?, disabled?,
hasChildren?, badge? }[]`; `expanded` / `defaultExpanded` / `onExpandedChange`; `selected` /
`defaultSelected` / `onSelectedChange`; `selectionMode` `"none"` (default) | `"single"` |
`"multiple"`, `checkboxes` (`false`), `loadChildren` (lazy), `renderLabel`, `indent` (24),
`size` (`"medium"`), `showLines` (`false`).

### Tooltip
`content*`, `children*` (anchor), `position` `"top"` (default) | `"bottom"` | `"left"` |
`"right"`, `variant` `"plain"` (default) | `"rich"` (`title`, `action`), `enterDelay` (500),
`hideDelay` (1500), `disabled`. Hover/focus on web, long press on native.

### HoverCard
A card with more about its trigger. `content*`, `children*` (trigger), `placement` (`"bottom"`),
`openDelay` (300), `closeDelay` (150), `open` + `onOpenChange`, `width` (280), `disabled`.
Supplementary: never the only way to reach something.

### Accordion
`title*`, `children*`, `expanded` (`false`), `onClick` `(expanded)`, `icon`, `variant`
`"outlined"` (default) | `"contained"`, `disabled`†.

### Collapse
Animates children between a collapsed and their measured height. `open*`, `children*`,
`duration` (200), `collapsedHeight` (0), `animateOpacity` (`true`), `keepMounted` (`false`).

### Carousel
`children*` (each child a page), `showDots` (`true`), `showArrows` (`false`),
`autoPlayInterval` (0 = off), `height`, `onIndexChange`, `labels`† `{ previous?, next?, goTo? }`.

### Image
`source*`, `alt*`, `fallbackSource`, `fallbackIcon`, `width`, `height`, `ratio`, `radius` (0),
`resizeMode` (`"cover"`), `showLoader` (`true`).

### IFrame
An embedded page: a real frame on web, `fallback` on iOS and Android. `src*`, `title*`, `width`
(`"100%"`), `height` (300), `sandbox`, `allow`, `loading` (`"lazy"`).

### CodeBlock
Snippet with syntax colours and a copy button. `code*`, `language` (`"tsx"`; also `jsx`, `ts`,
`js`, `json`, `bash`, `text`), `title`, `showLineNumbers` (`false`), `copyable` (`true`), `wrap`
(`false`), `maxHeight`, `highlightLines`, `copyLabel` (`"Copy code"`)†,
`copiedLabel` (`"Copied"`)†. `HighlightedCode` is the coloured text alone.

### QrCode
`value*`, `size` (160), `level` `"L"` | `"M"` (default) | `"Q"` | `"H"`, `quietZone` (4), `logo`,
`color`, `backgroundColor`, `onError`.

---

## 9. Feedback and overlays

### Snackbar
Controlled transient message (prefer `useToast()`). `visible*`, `message*`, `onDismiss`,
`duration` (4000; 0 = stay), `action` `{ label, onClick }`, `onClose` (close button, stays until
closed), `severity` `"success"` | `"info"` | `"warning"` | `"error"` (omit for neutral), `variant`
`"contained"` (default) | `"outlined"`, `position` (`"bottom-center"`), `icon`.

### Banner
Inline prominent message. `visible*`, `message*`, `type` `"default"` (default) | `"info"` | `"success"`† |
`"warning"` | `"error"`, `icon`, `actions` `{ label, onPress }[]` (at most 2), `dismissable`
(`false`) + `onDismiss`, `closeLabel` (`"Dismiss banner"`)†.

### Dialog
Centred dialog. `visible*`, `children*`, `title`, `overline`, `icon`, `onClose` (close icon,
backdrop, Escape, Android back), `actions`, `leadingActions`, `width` `"xs"` | `"sm"` | `"md"`
(default) | `"lg"` (360 / 480 / 560 / 800), `height`, `scrollable` (`false`), `dividers`
(`false`), `fullScreen` (`false`), `form` (`false`) + `onSubmit` (wraps body and actions in a
`Form`), `disableBackdropClick` (`false`), `disableEscapeKeyDown` (`false`), `closeIcon`,
`closeText` (`"Close"`), `slotStyles`.

### AlertDialog
A dialog that waits for an answer; also the plain confirmation. `visible*`, `title`, `message`,
`children`, `severity` `"info"` | `"success"` | `"warning"` | `"error"`, `icon`, `actionText`
(`"OK"`), `onAction`, `cancelText` (no default: without it there is no cancel button),
`onCancel`, `destructive` (`false`), `loading` (`false`), `disableBackdropClick` (`true`),
`disableEscapeKeyDown` (`true`).

### Popover
Anchored floating panel. `anchor*`, `children*`, `visible*`, `onDismiss*`, `matchAnchorWidth`
(`false`), `anchorPosition` (`{ vertical: "bottom", horizontal: "left" }`).

### BottomSheet
`visible*`, `onClose*`, `children*`, `title`, `showCloseButton` (`false`), `actions` (a fixed
bottom row), `showHandle` (`true`), `dismissOnScrimTap` (`true`), `maxHeightRatio` (0.85).

### Menu
Anchored action menu. `anchor*`, `items*`, `visible*`, `onClose*`, `closeOnSelect` (`true`),
`anchorPosition`, `dividers` (`false`), `selected` (ids drawn as selected), `onClick` `(item)`.
`MenuItem`: `{ id, label, icon?, trailing?, disabled?, destructive?, dividerAbove?, onClick? }`.

### Skeleton
Loading placeholder. `variant` `"rect"` (default) | `"circle"` | `"text"`, `width`, `height`,
`borderRadius`, `animate` (`true`), `duration` (1200); `preset="list"` with `count` (6),
`itemHeight` (64), `gap`.

### CircularProgress
Spinner, or a determinate ring with `progress` 0–1. `size` (48), `strokeWidth` (4), `color`
(`primary`), `trackColor`, `label`, `labelPosition`, `decorative` (`false`).

### LinearProgress
`progress` 0–1 (0), `indeterminate` (`false`), `height` (4), `width` (`"100%"`), `color`
(`primary`), `trackColor` (`surfaceContainerHighest`), `label`, `labelPosition` (`"right"`;
also `"inside"`, `"top-left"`…), `decorative` (`false`),
`accessibilityLabel`†.

### EmptyState
`title*`, `icon` (`"inbox-outline"`), `description`, `action` `{ label, onPress, iconName? }`.

---

## 10. Navigation

The library ships navigation widgets but no navigator; the app's router decides what a press means.

### AppBar
M3 top app bar. `title`, `subtitle`, `variant` `"small"` (default) | `"center"` | `"medium"` |
`"large"`, `leading` (back or menu `IconButton`), `actions` (up to three `IconButton`s),
`elevated` (`false`), `safeArea` (`true`), `divider`, `paper`. Used as a navigator's header it
also accepts that contract (`navigation`, `route`, `options`, `back`, `isPinned`).

### NavBar
Bottom navigation for compact windows, three to five destinations. `items*`
`{ id, label, icon, badgeCount?, disabled?, href? }[]`, `activeId*`, `onClick` `(id)`,
`showLabels` `"always"` (default) | `"selected"`, `safeArea` (`true`), `accessibilityLabel`†.

### NavigationRail
Side navigation for medium and expanded windows; same items as `NavBar`. `items*`, `activeId*`,
`onItemPress` `(id)`, `showLabels` `"always"` (default) | `"selected"` | `"none"`, `alignment`
`"top"` (default) | `"center"`, `header`, `footer`, `accessibilityLabel`†.

### Drawer / DrawerItem / DrawerSection
M3 navigation drawer, also the side sheet. `children*`, `variant` `"static"` (default; a
permanent panel) | `"swipeable"` (slides over on a scrim), `position` `"left"` (default) |
`"right"` | `"top"` | `"bottom"`, `visible` (`false`), `onClose`, `title`, `header`, `footer`,
`actions`, `showCloseButton` (`false`), `onBack`, `collapsed` (`false`; icons only), `width`
(360), `height` (360), `elevation`, `density`.
`DrawerItem`: `label*`, `icon`, `selected` (`false`), `badge`, `onClick`, `href`, `disabled`,
`children` (sub-items), `defaultExpanded`. `DrawerSection`: `children*`, `title`, `showDivider`
(`false`), `collapsible` (`false`), `defaultExpanded` (`true`).

### Toolbar
M3 Expressive toolbar; lays out actions, does not position itself. `children*`, `variant`
`"docked"` (default) | `"floating"`, `color` `"standard"` (default) | `"vibrant"`, `orientation`
(`"horizontal"`), `fab`, `safeArea` (`true`).

### Tabs / TabContent
`tabs*`: strings or `{ label, icon?, key?, disabled? }[]`; `activeTab` (0) or `activeKey`;
`onChange*` `(index, key?)`; `variant` `"standard"` (default) | `"rounded"`, `size` `"sm"` |
`"md"` (default) | `"lg"`, `fullWidth` (`true`), `showBorders` (`false`), `color` (`"primary"`).
`TabContent`: `activeTab*`, `children*` (renders the child at that index).

### Breadcrumbs
`items*` `{ id, label, icon?, onPress? }[]`, `separator` (`"chevron-right"`), `separatorText`,
`maxItems`, `accessibilityLabel` (`"Breadcrumbs"`)†.

### Pagination
`activePage*` (1-based), `totalPages*`, `onChange*`, `siblingCount` (1), `showFirstLast`
(`false`), `pageSelect` (`false`), `variant` `"rounded"` (default) | `"circular"`, `size`
(`"md"`), `color` (`"primary"`), `disabled`.

### Stepper
`steps*`: strings, `{ label, icon? }[]` or a number; `activeStep*`; `variant` `"steps"`
(default) | `"dots"` | `"progress"`; `direction` `"row"` (default) | `"column"`; `onClick`
`(stepIndex)`; with dots/progress: `onBack`, `onNext`, `onCancel`, `backLabel` (`"Back"`),
`nextLabel` (`"Next"`), `submitStep` (`false`),
`stepLabel` `(step, count, label?)`† (what a screen reader calls a step).

---

## 11. Drag and drop

### DragDropProvider / Draggable / Droppable
Touch and mouse drag and drop on all three platforms. Provider: `onDragEnd`
`({ active, over })`, `onDragStart`, `onDragCancel`. `Draggable`: `id*`, `data`, `preview`,
`onPress`, `disabled`. `Droppable`: `id*`, `data`, `accept`, `orientation` (`"vertical"`),
`indicator` (`true`), `onDrop`, `disabled`. Hooks: `useDragDrop()`, `useDragState(select)`,
`useDragScroll()` (spread on the scroll view around the zones). Not yet: a keyboard way to move
an item, a separate drag handle, horizontal auto-scroll.

---

## 12. Other exported hooks and helpers

`useDebouncedValue(value, delayMs)`, `useDebouncedCallback(fn, delayMs)`, `sizeClassFor(width)`,
`highlight(code, language)` (the tokenizer behind `CodeBlock`), and the date helpers the pickers
use (`formatDateInput`, `parseDateInput`, `getMonthNames`, `getWeekdayNames`,
`getFirstDayOfWeek`, `getDeviceLocale`, `isLocale12Hour`).
