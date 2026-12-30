# Glowup Component Library — Specification

A **Material You (Material Design 3)** component library. Reference spec for rebuilding this
UI kit on a chosen frontend framework. Current implementation: **Expo React Native**
(iOS / Android / Web) using `expo-vector-icons/MaterialCommunityIcons`.

Use this file as input to a chat to decide which frontend framework to target for a new
project. It documents every component, its props, defaults, and the design-token system —
framework-agnostic.

---

## 1. Design System

### 1.1 Principles

- Material Design 3 (Material You) — dynamic color, tonal surfaces, state layers, "glow" focus.
- Theme-reactive: every component reads a `theme` object; light + dark variants.
- Cross-platform: one API renders on native and web. Hover states are web-only; press/ripple on native.
- Accessibility built in: roles, states (`selected`, `checked`, `expanded`, `disabled`), ARIA attrs on web.

### 1.2 Color tokens (per mode: light / dark)

Full M3 role set. Each `xxx` pairs with `onXxx` for content color.

| Token                                            | Light                                         | Dark                                          |
| ------------------------------------------------ | --------------------------------------------- | --------------------------------------------- |
| primary / onPrimary                              | `#6750A4` / `#FFFFFF`                         | `#D0BCFF` / `#381E72`                         |
| primaryContainer / onPrimaryContainer            | `#EADDFF` / `#21005D`                         | `#4F378B` / `#EADDFF`                         |
| secondary / onSecondary                          | `#625B71` / `#FFFFFF`                         | `#CCC2DC` / `#332D41`                         |
| secondaryContainer / onSecondaryContainer        | `#E8DEF8` / `#1D192B`                         | `#4A4458` / `#E8DEF8`                         |
| tertiary / onTertiary                            | `#7D5260` / `#FFFFFF`                         | `#EFB8C8` / `#492532`                         |
| tertiaryContainer / onTertiaryContainer          | `#FFD8E4` / `#31111D`                         | `#633B48` / `#FFD8E4`                         |
| error / onError                                  | `#B3261E` / `#FFFFFF`                         | `#F2B8B5` / `#601410`                         |
| errorContainer / onErrorContainer                | `#F9DEDC` / `#410E0B`                         | `#8C1D18` / `#F9DEDC`                         |
| background / onBackground                        | `#FEF7FF` / `#1D1B20`                         | `#141218` / `#E6E1E5`                         |
| surface / onSurface                              | `#FEF7FF` / `#1D1B20`                         | `#141218` / `#E6E1E5`                         |
| surfaceVariant / onSurfaceVariant                | `#E7E0EC` / `#49454F`                         | `#49454F` / `#CAC4D0`                         |
| outline / outlineVariant                         | `#79747E` / `#CAC4D0`                         | `#938F99` / `#444746`                         |
| surfaceContainerLow / Container / High / Highest | `#F7F2FA` / `#F3EDF7` / `#ECE6F0` / `#EDE7F0` | `#1D1B20` / `#211F26` / `#2B2930` / `#36343B` |
| surfaceDim                                       | `#DED8E1`                                     | `#0F0D13`                                     |
| shadow                                           | `#000000`                                     | `#000000`                                     |

`theme.charts` holds the colours for data, apart from the UI roles and fixed in every palette: `categorical` (eight colours, one index per category with no meaning of its own, in this order and never cycled; past eight, fold the rest into "Other"), `sequential` (one hue, light to dark, for a magnitude) and `diverging` (`negative`, `neutral`, `positive`, for values around a reference).

`colorRoleTokens(theme, role)` → `{ main, onMain, container, onContainer }` for a `ColorRole` (`primary`, `secondary`, `tertiary`, `error`, `success`, `warning`, `info`, `neutral`): the four tokens a control with that `color` paints with, for an app that draws its own accent the same way.

### 1.3 Typography scale (M3)

`fontFamily: System` for all. `variant` prop selects one, by its M3 role name or by its alias.

| Variant        | Alias     | Size | Line | Weight | Tracking |
| -------------- | --------- | ---- | ---- | ------ | -------- |
| displayLarge   | h1        | 57   | 64   | 400    | -0.25    |
| displayMedium  | h2        | 45   | 52   | 400    | 0        |
| displaySmall   | h3        | 36   | 44   | 400    | 0        |
| headlineLarge  | h4        | 32   | 40   | 400    | 0        |
| headlineMedium | —         | 28   | 36   | 400    | 0        |
| headlineSmall  | h5        | 24   | 32   | 400    | 0        |
| titleLarge     | h6        | 22   | 28   | 400    | 0        |
| titleMedium    | subtitle1 | 16   | 24   | 500    | 0.15     |
| titleSmall     | subtitle2 | 14   | 20   | 500    | 0.1      |
| bodyLarge      | body1     | 16   | 24   | 400    | 0.5      |
| bodyMedium     | body2     | 14   | 20   | 400    | 0.25     |
| bodySmall      | caption   | 12   | 16   | 400    | 0.4      |
| labelLarge     | button    | 14   | 20   | 500    | 0.1      |
| labelMedium    | —         | 12   | 16   | 500    | 0.5      |
| labelSmall     | overline  | 11   | 16   | 500    | 0.5      |

### 1.4 Spacing & Shape

- **Spacing**: `xs:4  s:8  m:16  l:24  xl:32`
- **Shape (corner radius)**: `small:8  medium:12  large:16  extraLarge:28`
- **Component tokens** (`theme.components`, defaults in `theme.json`, a palette overrides them per token
  through `components`; a radius may name a `shape` token and follows it, or be pixels; a shadow is a web
  `box-shadow` given per scheme, iOS and Android keep their own):
  - `paper.surface` — the colour role of each elevation level 0–5 (`surface`, `surfaceContainerLow`,
    `surfaceContainer`, `surfaceContainerHigh`, `surfaceContainerHighest`, `surfaceDim`);
    `paper.shadow` — the web shadow of each level (`"none"` at every level by default).
  - `button` — `typography` (`labelMedium`), `paddingVertical` 16, `densePaddingVertical` 10,
    `paddingHorizontal` 16, `radius` (`medium`).
  - `chip.radius` (`medium`), `dialog.radius` (`extraLarge`).
  - `snackbar` — `radius` (`medium`), `paddingVertical` 12, `paddingHorizontal` 16, `shadow`
    (`0 4px 12px rgba(0,0,0,0.2)`).
  - `table` — `headerSurface` (`surfaceContainerLow`), the role of the header row's background;
    `headerTypography` (`null`: the palette's `labelLarge` font at weight 700, the platform's size), the type role
    of a header cell's text; `compactCellFontSize` 14, the size of a compact cell (`TableCell textSize="compact"`,
    used by a `fit` `DataGrid`), `bodyMedium` with its line height scaled.
  - `Paper`'s tokens also draw `Drawer`, `HoverCard` and `DragDrop`'s raised item (`elevationStyle`): the surface
    role of their level (a level whose role is `surfaceDim` is drawn `surfaceContainerHighest`) and its web shadow.

### 1.5 Theme utilities

- `useTheme()` → `{ theme, toggleTheme, mode, setMode, palette, setPalette }`; the scheme showing is `theme.isDark`, `mode` the one chosen (`"light"`, `"dark"`, `"system"`). `ThemeProvider` takes `initialMode` (start on a stored choice) or a controlled `mode` + `onModeChange`.
- `getStateColor(bg, on, state)` → composites a hover/press state-layer color over a base.
- `getGlowStyles(theme, active, variant?)` → the M3 "glow" focus ring for a control that always has a 1px border (a field): same border width idle and active, variant `"error"` for error state.
- `getFocusRing(theme, error?)` → a hover/press/focus ring that never changes layout (shadow on web and iOS, elevation on Android), for controls with no border of their own (buttons, chips, tabs).

### 1.6 Palettes

The token set above is the **baseline** palette. `ThemeProvider` renders one `ThemePalette`
(`{ id, name, seed, light, dark }`) at a time and can switch it at runtime.

- `palettes` — the shipped sets: `baseline` (the hand-authored M3 scheme above), the
  hand-authored brand sets `databeasy` and `inxpire` (written out, not derived), plus the
  nineteen named Material hues, keyed on their 500 swatch: `red`, `pink`, `purple`,
  `deepPurple`, `indigo`, `blue`, `lightBlue`, `cyan`, `teal`, `green`, `lightGreen`, `lime`,
  `yellow`, `amber`, `orange`, `deepOrange`, `brown`, `grey`, `blueGrey`. Material 3 publishes
  no named list of its own — a scheme is generated from any source colour — so these are
  run through the M3 role mapping (TonalSpot) like any custom seed. `grey` uses the
  Monochrome variant and `brown` / `blueGrey` a muted one, since TonalSpot's fixed chroma
  would turn a near-neutral seed into full colour. `cobalt`, `forest` and `rose` remain as
  deprecated, non-enumerable aliases of `blue`, `green` and `pink`.
- A palette may also carry `typography` (per-variant `TextStyle` overrides merged over the
  default scale) and `iconSet: "eva"` (Eva Icons in place of Material wherever the library has
  an equivalent). `databeasy` is Roboto + Material, `inxpire` is Geist + Eva. The library only names
  the font files (`Roboto_500Medium`, `Geist_600SemiBold`, …): the app loads them with
  `expo-font`, e.g. from `@expo-google-fonts/roboto` and `@expo-google-fonts/geist`. On iOS and
  Android, load them **before the first render** (`useFonts`, rendering nothing until it is
  done): Android measures a label once, with the stand-in font if the real one has not
  arrived, and keeps that width, so medium-weight labels come out cut ("Sav", "Dai…").
- A palette may also set `shape` (a `Partial` of the corner radii, merged per token over `theme.json`:
  `databeasy` has `{ large: 18 }`, the radius of `Paper` and cards, and keeps `medium` 12 for fields) and `gradient` (`{ light, dark }`, each `{ from, to, on }`: the two colours and the colour of what is drawn on
  it; exposed as `theme.gradient` for the current scheme, `null` when absent). The gradient is
  a palette property, not a `theme.json` token: draw it with `gradientStyle(theme.gradient.from, theme.gradient.to)`
  and paint on it with `theme.gradient.on`, or let `Button brand` and `Drawer selectedStyle="brand"` do it.
  `databeasy` is `#1D5A9D` to `#61B340` with white content in light, `#5893D4` to `#61B340` with `#0A2540` in dark.
- A palette may also set `components` (`ThemeComponentOverrides`, merged per token over the defaults of §1.4,
  read as `theme.components`). `databeasy` draws elevations 0–2 on `surface` (white cards on the `#F0F2F5` page)
  with web shadows from `0 1px 3px rgba(0,0,0,0.12)` at level 1 up the Material scale, darker in dark;
  buttons on `labelLarge` (14/500) with padding 6/16 (dense 4/16) and radius 25; chips at 25; dialogs at
  `large` (18); a snackbar at radius 4, padding 6/16, with the Material elevation-6 shadow; the table header on
  `surfaceVariant` in `labelMedium` (12/500), compact cells at 13. Its elevation-1 `Drawer` (a sidebar) is white
  with the level-1 shadow.
- `createPalette(seed, { id?, name?, chroma? })` — the same derivation for a brand colour.
  Error stays the fixed Material red whatever the seed.
- `<ThemeProvider initialPalette={palettes.teal}>` picks one on mount;
  `useTheme().setPalette(palette)` switches it live, `useTheme().palette` reads it.
  `Object.values(palettes)` lists each set once — build a picker from it.
- `<ThemeProvider themeScrollbars={false}>` — by default, on the web, the browser's own scrollbars are drawn from
  the theme (a thin `outline`-coloured thumb on a transparent track, `color-scheme` set to light or dark). It
  writes one `<style>` in the document head and rewrites it when the theme changes; `ScrollArea` hides its own
  native bar and is not affected. `false` leaves the browser's scrollbars alone. It does nothing on iOS and Android.

### 1.6b Component defaults

An app sets the props every use of a component takes through `ThemeProvider`'s
`componentDefaults` (type `ComponentDefaults`); a prop given where the component is used wins,
and a nested provider's are merged over the outer one's. Declare the object outside render.

```tsx
const defaults: ComponentDefaults = {
  Button: { brand: true, height: 40 },
  IconButton: { variant: "tonal" },
  Chip: { minSize: "medium" },
  Dialog: { headerAlign: "start" },
};

<ThemeProvider componentDefaults={defaults}>…</ThemeProvider>;
```

Read by `Button`, `Chip`, `DataGrid`, `Dialog` (and `AlertDialog`), `FAB`, `IconButton`,
`ListItem`, `PageHeader`, `StatusBadge` and `Table`, the ones the kit draws inside its own
components too (a glyph of a field or a dialog's close icon stays `standard`).

| Prop (component)                        | Values                   | What it does                                                                                 |
| --------------------------------------- | ------------------------ | -------------------------------------------------------------------------------------------- |
| `height` (Button)                       | number                   | The control's height at either density; a wrapped label grows it                             |
| `brand` (FAB)                           | boolean                  | The gradient whatever the `tone`                                                             |
| `minSize` (Chip)                        | Chip's sizes             | A smaller `size` is raised to it                                                             |
| `size` (StatusBadge)                    | `"medium"` \| `"large"`  | `large`: 28 px, 14 px label                                                                  |
| `textScale` (DataGrid, Table, ListItem) | `"default"` \| `"large"` | Small type (body and label) a pixel bigger inside, custom cells and slots included, never twice |
| `headerAlign` (Dialog)                  | `"center"` \| `"start"`  | `start`: icon and title on one row, a rule under the header and one above the actions        |

On the web a plain `Tooltip` is drawn in a fixed layer of the document, so no `PortalHost` is needed
for it to stand above the rows around its anchor.

### 1.7 Shared type

`MaterialCommunityIconsGlyphs` — icon names are kebab-case strings (e.g. `"plus"`, `"bell-outline"`).
Outline variants append `-outline`. Any prop typed "icon" below takes one of these.

### 1.8 Motion

`theme.motion` holds the Material 3 timing: `duration` in milliseconds and `easing` as cubic-bezier control
points `[x1, y1, x2, y2]`. Read them through `useMotion()` → `{ duration(name), easing(name), reduced }`:
`duration` is `0` while the OS asks for reduced motion, `easing` returns an `Easing.bezier` function for
`Animated.timing`. Never write a duration or a curve as a literal.

| Duration | ms  | Duration | ms  |
| -------- | --- | -------- | --- |
| short1   | 50  | medium3  | 350 |
| short2   | 100 | medium4  | 400 |
| short3   | 150 | long1    | 450 |
| short4   | 200 | long2    | 500 |
| medium1  | 250 |          |     |
| medium2  | 300 |          |     |

| Easing               | Curve             | Use                                      |
| -------------------- | ----------------- | ---------------------------------------- |
| standard             | 0.2, 0, 0, 1      | small state changes (a toggle, a colour) |
| standardDecelerate   | 0, 0, 0, 1        | a small element entering                 |
| standardAccelerate   | 0.3, 0, 1, 1      | a small element leaving                  |
| emphasizedDecelerate | 0.05, 0.7, 0.1, 1 | entrances: a page, a sheet, a dialog     |
| emphasizedAccelerate | 0.3, 0, 0.8, 0.15 | exits                                    |

### 1.9 Icon sizes

`theme.iconSize` names the sizes an icon is drawn at; `Icon` takes a name or a number of pixels.

| Size   | dp  | Use                                  |
| ------ | --- | ------------------------------------ |
| small  | 16  | inline with text, a dense row        |
| medium | 20  | a field adornment, a compact control |
| large  | 24  | the default                          |
| xlarge | 40  | an empty state, a hero               |

---

## 2. Foundations

### Typography

Renders themed text at an M3 scale.

| Prop     | Type                                         | Default     | Req | Description                                                                                        |
| -------- | -------------------------------------------- | ----------- | --- | -------------------------------------------------------------------------------------------------- |
| children | ReactNode                                    | —           | ✓   | Text content                                                                                       |
| variant  | alias or M3 role name (see 1.3)              | `body1`     |     | Type scale: `h1`–`h6`, `subtitle1`, `subtitle2`, `body1`, `body2`, `button`, `caption`, `overline` |
| color    | theme colour token or any colour string      | `onSurface` |     | `"primary"`, `"onSurfaceVariant"`, `"error"`, … or `"#RRGGBB"`                                     |
| fontSize | number                                       |             |     | Overrides the variant's size; the line height scales with it                                       |
| nowrap   | boolean                                      | `false`     |     | One line, ending in an ellipsis when cut                                                           |
| align    | `"left" \| "center" \| "right" \| "justify"` |             |     | Horizontal alignment                                                                               |
| onClick  | () => void                                   |             |     | Makes the text pressable                                                                           |
| style    | TextStyle                                    |             |     | Override                                                                                           |
| …rest    | TextProps                                    |             |     | Forwarded to `Text` (`numberOfLines`, `selectable`, `testID`…)                                     |

### Divider

Horizontal or vertical rule, optionally with a centered label.

| Prop           | Type                         | Default      | Description                      |
| -------------- | ---------------------------- | ------------ | -------------------------------- |
| orientation    | `"horizontal" \| "vertical"` | `horizontal` |                                  |
| inset          | number                       | `0`          | Margin along the line            |
| thickness      | number                       | `1`          | Line thickness                   |
| contentSpacing | number                       | `16`         | Gap around label                 |
| children       | ReactNode (string → label)   |              | Centered label (horizontal only) |
| style          | ViewStyle                    |              |                                  |

### Paper

Elevated / tonal surface container.

| Prop      | Type       | Default | Req | Description                   |
| --------- | ---------- | ------- | --- | ----------------------------- |
| children  | ReactNode  | —       | ✓   |                               |
| elevation | number 0–5 | `1`     |     | Maps to surface tone + shadow |
| outline   | boolean    | `false` |     | 1px outlineVariant border     |
| glow      | boolean    | `false` |     | Use glow instead of shadow    |
| style     | ViewStyle  |         |     |                               |

Each level's surface is the colour role in `theme.components.paper.surface`, and on the web its shadow is
`theme.components.paper.shadow` (none by default, so the tone alone carries the level); iOS and Android
draw a native shadow per level.

### Card

Pressable content surface.

| Prop               | Type                                             | Default  | Req | Description                                                                                                                                                                           |
| ------------------ | ------------------------------------------------ | -------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| children           | ReactNode                                        | —        | ✓   |                                                                                                                                                                                       |
| variant            | `"elevated" \| "filled" \| "outlined" \| "glow"` | `filled` |     |                                                                                                                                                                                       |
| onClick            | () => void                                       |          |     | Makes it interactive (button role)                                                                                                                                                    |
| accessibilityLabel | string                                           |          |     |                                                                                                                                                                                       |
| selected           | boolean                                          |          |     | The chosen one of a set: a primary border                                                                                                                                             |
| hoverOverlay       | ReactNode                                        |          |     | Covers the card, on a scrim, while the pointer or the keyboard focus is on it: a media tile's caption. Web only; it takes no touches                                                  |
| overlayTone        | `"scrim" \| "primary"`                           | `scrim`  |     | The veil of the `hoverOverlay`: the `scrim` role at 60%, or `primary` at 70%, a blue that lets the tile show through                                                                  |
| elevation          | `1 \| 2 \| 3 \| 4 \| 5`                          |          |     | Lifts the card to a `Paper` level: that level's surface role and, on the web, its shadow from `theme.components.paper.shadow`, over the variant's. A tile on a page of another colour |
| style              | ViewStyle                                        |          |     |                                                                                                                                                                                       |

---

### ColorRolePicker

Chooses a colour of the theme, never a value: a role (`primary`, `success`, … every role the theme
declares, from `themeRoles(theme)`) and its variant — `main` (the accent), `container` or
`onContainer` (the text on the container). The choice is a `ColorRef`, `{ role, variant? }`, so it
follows the palette and the light or dark scheme; `colorOf(theme, ref)` reads the colour it stands
for, and `onSurface` for a role the theme does not have.

| Prop     | Type                       | Default | Req | Description                                  |
| -------- | -------------------------- | ------- | --- | -------------------------------------------- |
| value    | `ColorRef`                 |         |     | The chosen role and variant                  |
| onChange | (ref \| undefined) => void | —       | ✓   | The new choice; `undefined` from "No colour" |
| label    | string                     |         |     | Names the trigger                            |
| roles    | `readonly string[]`        | all     |     | The roles offered, in this order             |
| variants | boolean                    | `true`  |     | Offers the variants; off for a role name     |
| tokens   | `readonly string[]`        |         |     | Theme tokens offered as they are, no variant |

### Icon

Source-agnostic icon primitive. Use it wherever the icon may not be a
MaterialCommunityIcons glyph — a bundled bitmap, an SVG, a custom glyph set.

| Prop       | Type                    | Default     | Description                                     |
| ---------- | ----------------------- | ----------- | ----------------------------------------------- |
| source     | `IconSource` (required) | —           | Glyph name, image source, render fn, or element |
| size       | `number \| IconSize`    | `24`        | Pixels, or a name from `theme.iconSize`         |
| color      | string                  | `onSurface` | Tints a glyph; omit for a colour bitmap         |
| flipForRTL | boolean                 | `false`     | Mirrors directional glyphs under RTL            |
| style      | ImageStyle              |             |                                                 |

`IconSource` is a MaterialCommunityIcons name, an `ImageSourcePropType`, a
`({ size, color }) => ReactNode` render function, or a ready-made element.

### TouchableRipple

A `Pressable` that paints the M3 state layer — 8% hover, 10% focus, 12% press — over a
surface, with the platform ripple on Android. Reach for it instead of re-deriving
hover/press colours in a component.

| Prop          | Type                 | Default     | Description                                 |
| ------------- | -------------------- | ----------- | ------------------------------------------- |
| children      | ReactNode (required) | —           |                                             |
| underlayColor | string               | `surface`   | Surface the layer sits on                   |
| rippleColor   | string               | `onSurface` | The "on" role of that surface               |
| borderless    | boolean              | `false`     | Tint only, no container background          |
| borderRadius  | number               |             | Match the parent so the layer doesn't bleed |
| activeStyle   | ViewStyle            |             | Applied while hovered or pressed            |

Plus every `Pressable` prop except `style`/`children`. The `useStateLayer(base, on)` hook
exports the same colours for a component that already owns its `Pressable`.

### CardTitle / CardContent / CardCover / CardActions

The compound parts of `Card`, reachable either as `Card.Title` … `Card.Actions` or as these
standalone exports. Compose them instead of hand-building a header row.

(The heading uses the standalone names on purpose: the docs splitter only accepts
identifier-shaped names, so a `Card.Title`-style heading would be dropped along with this
whole section.)

| Part           | Props                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------- |
| `Card.Title`   | `title` (required), `subtitle`, `startIcon`, `endIcon`, `titleNumberOfLines` (1), `subtitleNumberOfLines` (2) |
| `Card.Content` | `children` (required)                                                                                         |
| `Card.Cover`   | `source` + `alt` (both required), `ratio` (`16/9`) — bleeds past the card padding                             |
| `Card.Actions` | `children` (required), `align`: `"start" \| "end" \| "space-between"` (`end`)                                 |

```tsx
<Card variant="elevated" onClick={open}>
  <Card.Cover source={photo} alt="Line 4" />
  <Card.Title title="Line 4" subtitle="Scheduled maintenance" />
  <Card.Content>
    <Typography variant="body2">Next service: 12 March</Typography>
  </Card.Content>
  <Card.Actions>
    <Button variant="text" onClick={postpone}>
      Postpone
    </Button>
    <Button onClick={confirm}>Confirm</Button>
  </Card.Actions>
</Card>
```

## 3. Buttons & Actions

### Button

| Prop               | Type                                                      | Default              | Req | Description                                                                                                                                                                                                                                 |
| ------------------ | --------------------------------------------------------- | -------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| children           | ReactNode                                                 |                      |     | Label                                                                                                                                                                                                                                       |
| onClick            | () => void                                                |                      |     |                                                                                                                                                                                                                                             |
| variant            | `"filled" \| "tonal" \| "outlined" \| "dashed" \| "text"` | `filled`             |     | `dashed` is an outlined button with a dashed outline: the "add" action of a list                                                                                                                                                            |
| color              | `ButtonColor`                                             | `primary`            |     | Colour role, see below                                                                                                                                                                                                                      |
| brand              | boolean                                                   | `false`              |     | `filled` and `color="primary"` only: the palette's gradient and its content colour; one per screen or per row unless the app sets it as a default                                                                                           |
| height             | number                                                    |                      |     | The control's height at either density; a wrapped label grows it                                                                                                                                                                            |
| surface            | `"default" \| "primary"`                                  | `default`            |     | `"primary"` is for a primary-coloured parent (a card on the brand colour): a `text` button reads in `onPrimary`, its hover and press layers drawn over the primary, not over a light surface that hides the label; other variants ignore it |
| iconName           | icon                                                      |                      |     | Leading/trailing icon                                                                                                                                                                                                                       |
| iconPosition       | `"start" \| "end"`                                        | `start`              |     | Icon side relative to the label                                                                                                                                                                                                             |
| endIconName        | icon                                                      |                      |     | A second icon at the very end, after the label and the badge: the caret of a button that opens a menu                                                                                                                                       |
| badge              | number                                                    |                      |     | A count after the label; hidden at `0`                                                                                                                                                                                                      |
| badgeColor         | `ColorRole`                                               | `error`              |     | The role of the `badge` pill                                                                                                                                                                                                                |
| iconStyle          | object                                                    |                      |     |                                                                                                                                                                                                                                             |
| size               | number                                                    | `theme.shape.medium` |     | Icon size                                                                                                                                                                                                                                   |
| fullWidth          | boolean                                                   | `false`              |     | Stretch to parent width                                                                                                                                                                                                                     |
| disabled           | boolean                                                   | `false`              |     |                                                                                                                                                                                                                                             |
| disabledTone       | `"faded" \| "neutral"`                                    | `faded`              |     | While disabled: `faded` keeps the colours at 38% opacity; `neutral` draws the M3 grey button (`onSurface` at 12% as the fill, 38% as the label)                                                                                             |
| loading            | boolean                                                   | `false`              |     | Shows inline spinner                                                                                                                                                                                                                        |
| busy               | boolean                                                   | `false`              |     | Blocks presses, aria-busy                                                                                                                                                                                                                   |
| underlay           | ReactNode                                                 |                      |     | Drawn behind the label                                                                                                                                                                                                                      |
| labelStyle         | TextStyle                                                 |                      |     | After the type style                                                                                                                                                                                                                        |
| accessibilityLabel | string                                                    |                      |     | Falls back to string child                                                                                                                                                                                                                  |
| type               | `"button" \| "submit"`                                    | `button`             |     | `"submit"` submits the enclosing `Form` after `onClick`; ignored outside a `Form`                                                                                                                                                           |
| accessibilityHint  | string                                                    |                      |     |                                                                                                                                                                                                                                             |
| testID             | string                                                    |                      |     |                                                                                                                                                                                                                                             |
| style              | object                                                    |                      |     |                                                                                                                                                                                                                                             |

`brand` is the call to action of a screen: use it on one button per screen, or, in a list, on the same action of each row (one per screen or per row). It fills a `filled` button
with the current scheme's `gradient` and sets the text to its `on` (hover and press tint it with an overlay of that colour); without a `gradient`, or in another
variant, the button is drawn as usual.

`color` takes a colour role (`ColorRole`, also the `color` of `IconButton`, `Chip` and `Badge`):
`primary`, `secondary`, `tertiary`, `error` (the destructive treatment), `success`, `warning`,
`info` or `neutral`. The last four come from fixed hues kept off the seed.

The label's type role, the padding (normal and dense) and the radius are `theme.components.button`
(§1.4); an outlined button takes its 1px border from the padding.

Hover, press and focus feedback never changes a control's layout box (border, padding, size):
the border is the same idle and hovered, and the ring is a shadow (`getFocusRing`).

`busy` is `loading` without the spinner: label, icon and full-strength colours stay on
screen. `underlay` fills the whole surface behind the content, clipped to its shape and
blind to touches — it is how `ProgressButton` draws its fill.

A `type="submit"` button follows its `Form`: it submits after `onClick`, shows `loading` while the
form submits (an async `onSubmit` or validator is running, a second press being ignored meanwhile)
and is disabled when the form is.

### ProgressButton

A `Button` that carries the progress of the task it started inside its own surface
(the Google Maps "Start" pattern): **idle → loading → success | error**. Built on `Button`
(same variants, shape, state layers) and `LinearProgress`.

| Prop               | Type                                          | Default                | Description                                         |
| ------------------ | --------------------------------------------- | ---------------------- | --------------------------------------------------- |
| status             | `"idle" \| "loading" \| "success" \| "error"` | `idle`                 | Controlled — the caller moves it                    |
| progress           | number 0–1                                    |                        | While loading. Undefined → indeterminate sweep      |
| children           | string                                        |                        | Idle label (and loading label by default)           |
| loadingLabel       | string                                        | `children`             | e.g. "Calculating route…"                           |
| successLabel       | string                                        | `"Done"`               |                                                     |
| errorLabel         | string                                        | `"Try again"`          |                                                     |
| iconName           | icon                                          |                        | Idle and loading                                    |
| successIconName    | icon                                          | `check`                |                                                     |
| errorIconName      | icon                                          | `alert-circle-outline` |                                                     |
| indicator          | `"fill" \| "bar"`                             | `fill`                 | Tone sweep across the surface, or a 4dp bottom line |
| variant            | `"filled" \| "tonal" \| "outlined" \| "text"` | `filled`               |                                                     |
| onClick            | () => void                                    |                        | Fires in every status but `loading`                 |
| disabled           | boolean                                       | `false`                |                                                     |
| fullWidth          | boolean                                       | `false`                |                                                     |
| successDuration    | number (ms)                                   | `2000`                 | Then `onSuccessEnd`; `0` holds success              |
| onSuccessEnd       | () => void                                    |                        | Typically sets `status` back to `idle`              |
| progressColor      | string                                        | derived                | Fill or bar colour                                  |
| trackColor         | string                                        | `on` at 20% / 6%       | Behind the bar; behind the fill on outlined / text  |
| duration           | number (ms)                                   | `300`                  | Each progress step's transition                     |
| style              | ViewStyle                                     |                        | Surface: radius, padding, width                     |
| labelStyle         | TextStyle                                     |                        | Label: font family, size, weight                    |
| accessibilityLabel | string                                        | label                  | Idle accessible name                                |
| testID             | string                                        |                        |                                                     |

- **Loading** is busy (`aria-busy="true"`), not disabled: full-strength colours, presses
  blocked. The fill grows with `transform: scaleX` on the native driver, never `width`.
  The accessible name carries the percentage ("Calculating route…, 40%").
- **Success / error** switch to the `success` / `error` tone with a Material reveal from the
  centre; skipped when the OS asks for reduced motion. Error stays pressable to retry.
- **Announcements**: status changes go to an `aria-live="polite"` region on web and to
  `AccessibilityInfo.announceForAccessibility` on iOS/Android — once per status, never per
  progress step.
- **Default fill**: on `filled`, a tone of the surface moving away from the label colour
  (darker in light, lighter in dark) so the label keeps its contrast; on `tonal` a step
  towards it; on `outlined` / `text` the label colour at 16%.
- No CSS classes or variables: customise through `style`, `labelStyle`, `progressColor`,
  `trackColor`, `variant`, and the theme.

### IconButton

Square, icon-only action. `Button` with only an icon comes out pill-shaped and label-padded.

| Prop               | Type                             | Default  | Req | Description                                          |
| ------------------ | -------------------------------- | -------- | --- | ---------------------------------------------------- |
| icon               | icon                             | —        | ✓   |                                                      |
| accessibilityLabel | string                           | —        | ✓   | Required: an icon carries no accessible name         |
| onClick            | () => void                       |          |     |                                                      |
| color              | `ColorRole`                      |          |     | Same roles as `Button`; omit for the neutral M3 look |
| title              | string                           |          |     | Tooltip: hover / focus on web, long press on native  |
| size               | `"small" \| "medium" \| "large"` | `medium` |     | 32 / 40 / 48                                         |
| selected           | boolean                          |          |     | M3 toggle-icon-button state                          |
| loading            | boolean                          |          |     | Inline spinner                                       |
| disabled           | boolean                          |          |     |                                                      |
| style              | ViewStyle                        |          |     |                                                      |

### IconPicker

Chooses an icon of the icon font by name. A trigger that opens a popover with a search box, a
Contained / Outlined filter and a virtualised grid of every glyph; the search ranks the exact name,
then names that start with the text, then whole words, prefixes and substrings. `IconGrid`,
`IconStyleFilter` and the catalogue helpers (`ICON_NAMES`, `searchIcons`, `isIconName`, …) are
exported for a page of the whole font.

| Prop     | Type                        | Default | Req | Description                                             |
| -------- | --------------------------- | ------- | --- | ------------------------------------------------------- |
| value    | string                      |         |     | The chosen icon's name                                  |
| onChange | (name \| undefined) => void | —       | ✓   | The chosen name; `undefined` from "No icon"             |
| label    | string                      |         |     | Names the trigger for assistive tech                    |
| names    | readonly string[]           | all     |     | Narrows the font, for a prop that takes only some of it |

### Link

Inline navigational text.

| Prop             | Type                            | Default                    | Req | Description                                                  |
| ---------------- | ------------------------------- | -------------------------- | --- | ------------------------------------------------------------ |
| children         | string                          | —                          | ✓   | Label                                                        |
| href             | string                          |                            |     | Opened with `Linking.openURL`; ignored when `onPress` is set |
| allowedSchemes   | string[]                        | `http, https, mailto, tel` |     | An `href` with any other scheme does nothing                 |
| onPress          | () => void                      |                            |     |                                                              |
| variant          | typography key                  | `bodyMedium`               |     |                                                              |
| underline        | `"always" \| "hover" \| "none"` | `hover`                    |     |                                                              |
| showExternalIcon | boolean                         | `true` for remote `href`   |     |                                                              |
| externalIcon     | icon                            | `open-in-new`              |     |                                                              |
| color            | string                          | `colors.primary`           |     |                                                              |
| disabled         | boolean                         |                            |     |                                                              |

### Clipboard

A copy trigger: an icon button that copies `value` and shows a check for a moment. The library has no
clipboard dependency, so on web it works as is (the browser's clipboard API, with
`execCommand("copy")` where that is missing) and on native the app passes a `copy` writer.

| Prop        | Type                                           | Default  | Req | Description                                                                                                                                                                                                                                   |
| ----------- | ---------------------------------------------- | -------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| value       | string                                         | —        | ✓   | The text a press copies                                                                                                                                                                                                                       |
| copy        | `ClipboardWriter`                              |          |     | Writes the text. Web: defaults to `navigator.clipboard.writeText`. Native: no default; pass one, or the trigger is drawn only with an `onCopy` that does the copying, and nothing without either                                              |
| onCopy      | (value) => void                                |          |     | Called with `value` after it was copied                                                                                                                                                                                                       |
| timeout     | number (ms)                                    | `1500`   |     | How long the confirmation (the check, `copied`) shows                                                                                                                                                                                         |
| color       | `ColorRole`                                    |          |     | Colour role of the default `IconButton`; the confirmation is always `success`                                                                                                                                                                 |
| size        | `"small" \| "medium" \| "large"`               | `large`  |     | Size of the default `IconButton`: `large` is the 48 dp touch target, `small` suits a button beside a value                                                                                                                                    |
| label       | string                                         | `Copy`   |     | Accessible label of the trigger before the copy                                                                                                                                                                                               |
| copiedLabel | string                                         | `Copied` |     | Accessible label after the copy; also what a screen reader is told                                                                                                                                                                            |
| disabled    | boolean                                        |          |     |                                                                                                                                                                                                                                               |
| children    | ReactNode \| `({ copied, copy }) => ReactNode` |          |     | Your own trigger. A node is the content of a pressable (a button inside it would nest buttons: use the function form for that); a function gets `{ copied, copy }`, `copy` copying `value`, and is drawn as returned, the trigger being yours |
| style       | ViewStyle                                      |          |     | Style of the trigger                                                                                                                                                                                                                          |
| testID      | string                                         |          |     |                                                                                                                                                                                                                                               |

`ClipboardWriter` is `(text: string) => void | Promise<unknown>`: resolve once the text is written,
throw or reject when it could not be. What it resolves to is ignored, so `setStringAsync` from
`expo-clipboard`, which resolves a boolean, goes in as it is. On native, with neither a `copy` writer
nor an `onCopy`, there is nothing to copy with and the trigger draws nothing; with only an `onCopy` it
is drawn, and the app does the copying.

```tsx
<Clipboard value={apiKey} copy={setStringAsync} />

<Clipboard value={apiKey} copy={setStringAsync}>
  {({ copied, copy }) => (
    <Button variant="tonal" onClick={copy}>
      {copied ? "Copied" : "Copy key"}
    </Button>
  )}
</Clipboard>
```

#### useClipboard

The hook behind it, for a trigger of your own: `const { copy, copied } = useClipboard(options)`.

| Option       | Type              | Default  | Description                                                             |
| ------------ | ----------------- | -------- | ----------------------------------------------------------------------- |
| timeout      | number (ms)       | `1500`   | How long `copied` stays true after a copy                               |
| copy         | `ClipboardWriter` |          | As on `Clipboard`: the browser's clipboard on web, no default on native |
| onCopy       | (text) => void    |          | Called with the text after it was copied                                |
| announcement | string            | `Copied` | What a screen reader is told after a copy; `""` says nothing            |

`copy(text)` resolves `true` once the text is copied (or, with no way to write, handed to `onCopy`)
and `false` when the write was refused or there was nothing to copy with. `copied` is true for
`timeout` ms after a copy: swap an icon or a label on it.

```tsx
const { copy, copied } = useClipboard({ copy: setStringAsync });

<Button onClick={() => copy(invite)}>{copied ? "Copied" : "Copy link"}</Button>;
```

### Download

A button that saves a file: the `data` you hold (text, an object as JSON, a `Blob`) or the file at a
`url`. On web it just works (a temporary `<a download>` link). On native text and links go to the
system share sheet, and a `save` writer (`expo-file-system` with `expo-sharing`) saves real files and
`Blob`s.

| Prop       | Type                                                    | Default                             | Description                                                                                                                                                                                                                                |
| ---------- | ------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| data       | string \| object \| `Blob`                              |                                     | The content: a string is saved as text, an object as JSON, a `Blob` as any binary file. Wins over `url` when both are given                                                                                                                |
| url        | string                                                  |                                     | A file to fetch. Web: fetched into a `Blob` first, as browsers ignore `download` on a cross-origin link. Native: not fetched; the `save` writer gets it as `file.url`, and without a writer it is shared as a link                         |
| filename   | string                                                  | last part of `url`, else `download` | The saved file's name (`download.txt` for a string, `download.json` for an object)                                                                                                                                                         |
| mimeType   | string                                                  | from `filename`'s extension         | Else `application/json` for an object, `text/plain` for a string, the `Blob`'s or the response's own type                                                                                                                                  |
| save       | `DownloadSaver`                                         |                                     | Saves the file: `(file) => void \| Promise<void>`, throwing or rejecting when it could not. Web default: the `<a download>` link. Native default: the share sheet with the text or the link; pass one to write real files and for a `Blob` |
| onDownload | (file) => void                                          |                                     | Called with the file (`{ name, mimeType, data?, url? }`) after it was saved                                                                                                                                                                |
| onError    | (error) => void                                         |                                     | Called when fetching or saving failed                                                                                                                                                                                                      |
| children   | ReactNode \| `({ download, downloading }) => ReactNode` | `Download`                          | The button's label. A function draws your own trigger instead: `download` saves this file, and what it returns is drawn as is                                                                                                              |
| icon       | icon                                                    | `download`                          | The button's icon                                                                                                                                                                                                                          |
| variant    | `"filled" \| "tonal" \| "outlined" \| "text"`           | `filled`                            | The button's variant                                                                                                                                                                                                                       |
| color      | `ColorRole`                                             | `primary`                           | The button's colour role                                                                                                                                                                                                                   |
| disabled   | boolean                                                 |                                     |                                                                                                                                                                                                                                            |
| style      | ViewStyle                                               |                                     | Style of the button                                                                                                                                                                                                                        |
| testID     | string                                                  |                                     |                                                                                                                                                                                                                                            |

The button is a `Button`, with `loading` while the file is fetched and saved. A `Blob` on native with no
`save` writer fails (there is nothing to share), reported to `onError`.

```tsx
<Download data={rows} filename="rows.json">
  Export rows
</Download>
<Download url="https://example.com/report.pdf" variant="tonal" />
```

#### useDownload

For a trigger of your own: `const { download, downloading, error } = useDownload({ save, onDownload, onError })`.
`download({ data, url, filename, mimeType })` takes what the props above describe and resolves `true`
once the file is saved, `false` if it failed; `downloading` is true meanwhile, and `error` is why the
last one failed (cleared by the next).

```tsx
const { download, downloading } = useDownload();

<Button
  loading={downloading}
  onClick={() => download({ data: csv, filename: "rows.csv" })}
>
  Export CSV
</Button>;
```

### FAB (Floating Action Button)

Absolutely positioned by default; respects safe-area insets. `placement="inline"` drops the
positioning, to put the FAB in a toolbar or a card action row. `variant` picks the shape:
`"icon"` (a round, icon-only button), `"extended"` (the label beside the icon) or `"animated"`
(a FAB that animates between an icon-only circle and a labelled pill). Drive `extended` from a
scroll offset for the M3 shrink-on-scroll behaviour.

| Prop        | Type                                                           | Default        | Req | Description                                                                                                                                                              |
| ----------- | -------------------------------------------------------------- | -------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| icon        | icon                                                           | —              | ✓   |                                                                                                                                                                          |
| onClick     | () => void                                                     | —              | ✓   |                                                                                                                                                                          |
| label       | string                                                         |                |     | The text of `extended` / `animated`; every variant's accessible name                                                                                                     |
| variant     | `"icon" \| "extended" \| "animated"`                           | `icon`         |     |                                                                                                                                                                          |
| size        | `"small" \| "medium" \| "large"`                               | `medium`       |     | 40 / 56 / 96                                                                                                                                                             |
| tone        | `"container" \| "primary" \| "brand"`                          | `container`    |     | `container` is the tonal fill; `primary` the solid primary one, for the page's one main action; `brand` the palette's gradient and its content colour, as `Button brand` |
| brand       | boolean                                                        | `false`        |     | The gradient whatever the `tone`                                                                                                                                         |
| placement   | `"floating" \| "inline"`                                       | `floating`     |     | `inline` drops absolute positioning                                                                                                                                      |
| position    | `"bottom-right" \| "bottom-left" \| "top-right" \| "top-left"` | `bottom-right` |     |                                                                                                                                                                          |
| disabled    | boolean                                                        |                |     |                                                                                                                                                                          |
| extended    | boolean                                                        | `true`         |     | `animated` only: shows the label, or collapses to the icon                                                                                                               |
| animateFrom | `"left" \| "right"`                                            | `right`        |     | `animated` only: edge the label grows from                                                                                                                               |
| iconMode    | `"static" \| "dynamic"`                                        | `static`       |     | `animated` only: icon stays put, or travels                                                                                                                              |
| duration    | number (ms)                                                    | `150`          |     | `animated` only                                                                                                                                                          |
| style       | ViewStyle                                                      |                |     |                                                                                                                                                                          |
| testID      | string                                                         |                |     |                                                                                                                                                                          |

```tsx
const [extended, setExtended] = useState(true);

<ScrollView
  onScroll={(e) => setExtended(e.nativeEvent.contentOffset.y <= 0)}
  scrollEventThrottle={16}
>
  …
</ScrollView>
<FAB variant="animated" icon="plus" label="New ticket" extended={extended} onClick={create} />
```

### SpeedDial

FAB that expands a stack of labeled actions.

| Prop      | Type                       | Default        | Req | Description                                                                                                                                                                                                            |
| --------- | -------------------------- | -------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| actions   | `SpeedDialAction[]`        | —              | ✓   | `{ id, label, icon, onPress }`                                                                                                                                                                                         |
| mainIcon  | icon                       | —              | ✓   | Becomes a close icon when open                                                                                                                                                                                         |
| position  | same as FAB                | `bottom-right` |     |                                                                                                                                                                                                                        |
| tone      | `"container" \| "primary"` | `container`    |     | The trigger's fill, as `FAB`'s: `primary` is the solid primary one. While closed, the invisible actions let presses through to what is under them                                                                      |
| placement | `"floating" \| "inline"`   | `floating`     |     | `inline` leaves the place to the parent (a corner of a grid, as `FAB placement="inline"`); `position` then only picks the side the labels open to. Open, its dismiss layer is the window's size, clipped by the parent |
| onOpenChange | `(open: boolean) => void` | | | Told each time the actions open or close

### ToggleButton

Single segment; usually used via `ToggleButtonGroup`.

| Prop             | Type       | Default | Req | Description                     |
| ---------------- | ---------- | ------- | --- | ------------------------------- |
| active           | boolean    | —       | ✓   | Selected state                  |
| onPress          | () => void | —       | ✓   |                                 |
| label            | string     |         |     |                                 |
| icon             | icon       |         |     |                                 |
| isFirst / isLast | boolean    |         |     | Rounds outer corners in a group |
| style            | ViewStyle  |         |     |                                 |

### ToggleButtonGroup

Segmented button set (single or multi select).

| Prop          | Type                         | Default | Req | Description              |
| ------------- | ---------------------------- | ------- | --- | ------------------------ |
| options       | `{ label?, icon?, value }[]` | —       | ✓   |                          |
| value         | string \| string[]           | —       | ✓   | Array when `multiSelect` |
| onValueChange | (val) => void                | —       | ✓   |                          |
| multiSelect   | boolean                      | `false` |     |                          |

### ButtonGroup

M3 Expressive button group: `type="standard"` (spaced), `"connected"` (joined, the successor of
segmented buttons) or `"segmented"` (one outlined track in the primary colour, the selected segment filled, no gap between them; `mode` does not apply), single or `multiSelect`, sizes `xxs` (24 px, the picked label in `labelMedium` and the others regular, no minimum width, for a control inside a row of text)/`xs`/`s`/`m`; `tone="neutral"` draws a segmented track in the outline colour with the unpicked labels in `onSurfaceVariant`, for answers that carry their own colour, and an option's `color` (a `ColorRole`) is the fill it takes while picked (yes green, no red). `height` (dp) and `paddingHorizontal` (dp) replace the size's; `quietLabels` draws a segmented control's unpicked labels in the regular weight (`bodyMedium`), the picked one in `labelLarge`'s. Same `options`/`value` shape as
ToggleButtonGroup; selection changes shape as well as colour. Props: see the API reference on its page of the docs site (generated from the source).

### SplitButton

A primary action (`children`, `iconName`, `onPress`) joined to a trailing button that opens a
`Menu` of `items`. The items are `MenuItem`s, so each takes `onClick`. Modes `filled`/`tonal`/`outlined`. Props: see the API reference on its page of the docs site (generated from the source).

### Chip

| Prop           | Type                                     | Default   | Req | Description                                                                                                                                                                                                                                |
| -------------- | ---------------------------------------- | --------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| label          | string                                   | —         | ✓   |                                                                                                                                                                                                                                            |
| onClick        | () => void                               |           |     | Makes body pressable                                                                                                                                                                                                                       |
| onClose        | () => void                               |           |     | Renders a trailing close (X)                                                                                                                                                                                                               |
| fullWidth      | boolean                                  | `false`   |     | The whole width of its place, label centred: a list column's chips alike |
| minSize        | `"xs" \| "small" \| "medium" \| "large"` |           |     | A smaller `size` is raised to it                                                                                                                                                                                                           |
| icon           | icon                                     |           |     | Leading icon                                                                                                                                                                                                                               |
| selected       | boolean                                  | `false`   |     | Shows check + tertiary tone                                                                                                                                                                                                                |
| variant        | `"filled" \| "tonal" \| "outlined"`      | `filled`  |     |                                                                                                                                                                                                                                            |
| color          | `ColorRole`                              |           |     | Same roles as `Button`; omit for the neutral secondary look                                                                                                                                                                                |
| size           | `"xs" \| "small" \| "medium" \| "large"` | `medium`  |     | 16 / 24 / 32 / 40px; `xs` is a tag pill: the label alone, no icon, check, close, dot or count                                                                                                                                              |
| count          | number                                   |           |     | A small count pill after the label: neutral, filled `primary` when `selected`; `0` is shown                                                                                                                                                |
| dot            | `ColorRole \| string`                    |           |     | A dot before the label in the role's accent; a colour string (`#RRGGBB`) is drawn as it is, for a category with a colour of its own                                                                                                        |
| showCheck      | boolean                                  | `true`    |     | The check of a `selected` chip; `false` leaves it out, the tone and the count alone showing the chip is on                                                                                                                                 |
| countLook      | `"pill" \| "plain"`                      | `pill`    |     | How `count` is drawn: in a pill, or `plain`, the number alone in the label type, faint until `selected`                                                                                                                                    |
| countTone      | `ColorRole \| "inverse"`                 |           |     | Paints the pill: a role draws its container with its `on` text (an urgent tally on a chip at rest); `inverse` a veil of the chip's own text colour over its fill (the tally of a solid chip). Left out, neutral, `primary` once `selected` |
| tone           | `ColorRole`                              |           |     | Soft tint: the role's container behind, its `on` container colour for the label; any variant, wins over `color`                                                                                                                            |
| toneOpacity    | number                                   |           |     | With `tone`: the container drawn at this opacity (0 to 1) over what is behind, a paler tint; the label keeps its colour                                                                                                                    |
| fillOpacity    | number                                   |           |     | With `variant="filled"` and `color`: the accent drawn at this opacity (0 to 1) over what is behind, a lighter solid; the label keeps its colour                                                                                            |
| outlineOpacity | number                                   |           |     | With `variant="outlined"`: the outline drawn at this opacity (0 to 1) over what is behind, a paler line; the label keeps its colour                                                                                                        |
| border         | `"rounded" \| "squared" \| "circular"`   | `rounded` |     | Corner shape; `rounded` is `theme.components.chip.radius`                                                                                                                                                                                  |
| disabled       | boolean                                  | `false`   |     |                                                                                                                                                                                                                                            |
| style          | object                                   |           |     |                                                                                                                                                                                                                                            |
| note           | string                                   |           |     | A small caption after the label (a person's role): the label's colour at 70%, in the body's regular weight; not drawn for `xs`                                                                                                             |
| labelStyle     | `StyleProp<TextStyle>`                   |           |     | Overrides the label's text style (a regular `bodySmall` in place of the small label's medium)                                                                                                                                              |

### ChipGroup

A set of filter chips with the selection handled: single (optionally `required`) or `multiple`,
wrapping or scrolling (`wrap`). Chips report radio/checkbox semantics. `onChange` receives the
selected value, or the array of values with `multiple`; `variant` is the chips' look (`outlined` by
default). An option may carry `count`, `dot` and `tone`, passed to its chip. Props: see the API reference on its page of the docs site (generated from the source).

### FilterDropdownChip

A filter pill with a chevron that opens a single-choice `Menu`: outlined while no option is set, tonal and carrying the option (`Branch · North`) once one is. Choosing the option already set clears it. Built on `Button` and `Menu`.

| Prop     | Type                                 | Default | Req | Description                                                                                                           |
| -------- | ------------------------------------ | ------- | --- | --------------------------------------------------------------------------------------------------------------------- |
| label    | string                               | —       | ✓   | The filter's name, drawn on the pill                                                                                  |
| options  | `{ value: string; label: string }[]` | —       | ✓   | The choices                                                                                                           |
| value    | `string \| null`                     | `null`  |     | The chosen option's `value`                                                                                           |
| onChange | `(value: string \| null) => void`    | —       | ✓   | The chosen `value`; `null` when the set option is chosen again                                                        |
| disabled | boolean                              | `false` |     |                                                                                                                       |
| compact  | boolean                              | `false` |     | A smaller pill: the name in `bodySmall`, a 14 px chevron, neutral while no option is set, 28 px high, no outer margin |

```tsx
<FilterDropdownChip
  label={t("branch")}
  options={branches.map((b) => ({ value: b.id, label: b.name }))}
  value={branch}
  onChange={setBranch}
/>
```

### FilterButton

The button that opens a list's filters: outlined at rest, tonal with a count badge while filtering (`count` above 0).

| Prop    | Type                    | Default   | Req | Description                                                                                                                                                                               |
| ------- | ----------------------- | --------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| label   | string                  | —         | ✓   | The button's text                                                                                                                                                                         |
| count   | number                  |           |     | Active filters; left out or `0`, at rest                                                                                                                                                  |
| onPress | () => void              | —         | ✓   |                                                                                                                                                                                           |
| look    | `"default" \| "strong"` | `default` |     | `strong`: a pill in the primary colour with the label at the start and the funnel at the end; while filtering it is filled and the count sits in a pill of its own in place of the funnel |
| width   | number                  |           |     | With `look="strong"`, a fixed width in dp, kept at rest and while filtering                                                                                                               |

```tsx
<FilterButton
  label={t("filters")}
  count={active.length}
  onPress={openFilters}
/>
```

### SortButton

The sort key and its direction as one outlined button with an up or down arrow.

| Prop               | Type              | Default | Req | Description                                      |
| ------------------ | ----------------- | ------- | --- | ------------------------------------------------ |
| label              | string            | —       | ✓   | What the list is sorted by                       |
| direction          | `"asc" \| "desc"` | —       | ✓   | `asc` draws an up arrow, `desc` a down one       |
| onToggle           | () => void        | —       | ✓   | The caller flips the direction                   |
| accessibilityLabel | string            |         |     | Spoken in place of `label`, to say the direction |

```tsx
<SortButton
  label={t("code")}
  direction={dir}
  onToggle={() => setDir(dir === "asc" ? "desc" : "asc")}
/>
```

---

## 4. Inputs & Forms

### Input

Single-line text field, outlined or filled; supports affixes, icons, number mode. Multi-line text is `InputArea`.

| Prop                       | Type                     | Default    | Req | Description                                                                                                                                                    |
| -------------------------- | ------------------------ | ---------- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| value                      | string                   | —          | ✓   |                                                                                                                                                                |
| onChange                   | (text) => void           | —          | ✓   |                                                                                                                                                                |
| label                      | string                   |            |     |                                                                                                                                                                |
| placeholder                | string                   |            |     |                                                                                                                                                                |
| type                       | `"text" \| "number"`     | `text`     |     | number = decimal keypad + sanitizing                                                                                                                           |
| variant                    | `"outlined" \| "filled"` | `outlined` |     | The look of the box: `filled` is tinted, with its border only on focus / error, like `PinInput`'s cells                                                        |
| labelPlacement             | `"inside" \| "outside"`  | `outside`  |     | `outside` draws the label above the box, `inside` small within it; independent of `variant`                                                                    |
| fullWidth                  | boolean                  | `true`     |     | `false` shrinks the field to its content                                                                                                                       |
| precision                  | number                   |            |     | Decimal places (number type)                                                                                                                                   |
| prefix / suffix            | string                   |            |     | Inline affix text                                                                                                                                              |
| leadingIcon / trailingIcon | icon                     |            |     |                                                                                                                                                                |
| onTrailingIconPress        | () => void               |            |     | A bare, unlabelled icon: use `endAdornment` for a real control                                                                                                 |
| endAdornment               | ReactNode                |            |     | Any element at the end of the field, after `suffix` or `trailingIcon`: an `IconButton`, a spinner                                                              |
| inputProps                 | `InputTextInputProps`    |            |     | `TextInput` hints and handlers: `autoComplete`, `autoFocus`, `onKeyPress`, `testID`… (see below)                                                               |
| inputRef                   | `Ref<TextInput>`         |            |     | A ref to the underlying `TextInput`, to focus it or select its text                                                                                            |
| error                      | string                   |            |     | Error message + error styling                                                                                                                                  |
| helperText                 | string                   |            |     | Hidden while error shown                                                                                                                                       |
| required                   | boolean                  |            |     | Asterisk on label                                                                                                                                              |
| disabled                   | boolean                  |            |     |                                                                                                                                                                |
| readonly                   | boolean                  |            |     |                                                                                                                                                                |
| locked                     | boolean                  | `false`    |     | A value the system writes, shown and not edited: a dashed outline on a quiet fill, the text in `onSurfaceVariant`, read only. Not `disabled`: it is not dimmed |
| secureTextEntry            | boolean                  |            |     | Password mode: hides the text, and keeps it out of `accessibilityValue`                                                                                        |
| maxLength                  | number                   |            |     |                                                                                                                                                                |
| textSize                   | `"regular" \| "large"`   | `regular`  |     | `large` keeps the text at 16 px in a dense field (14 px otherwise), in its 40 px box                                                                           |
| minHeight                  | number                   | `56`       |     |                                                                                                                                                                |
| onFocus / onBlur           | () => void               |            |     |                                                                                                                                                                |
| style                      | ViewStyle                |            |     |                                                                                                                                                                |

`endAdornment` is not clipped by the field and takes its own touches, so it holds a real control: an
`IconButton` with its own accessible name, a spinner, a unit picker. `inputProps` hands the underlying
`TextInput` its `autoComplete`, `textContentType`, `autoCorrect`, `autoCapitalize`, `spellCheck`,
`autoFocus`, `selectTextOnFocus`, `returnKeyType`, `enterKeyHint`, `onSubmitEditing`, `onKeyPress`,
`accessibilityLabel`, `accessibilityValue` (those two replace the ones drawn from `label` and `value`)
and `testID`; the props `Input` controls itself (`value`, `editable`, `secureTextEntry`) stay with its
own.

### InputArea

Multi-line text field: `Input`'s box, label, helper and error, for text that wraps over several lines. `rows` gives
it a fixed height; `minRows` and `maxRows` let it grow with its text.

| Prop                       | Type                     | Default    | Req | Description                                                                                         |
| -------------------------- | ------------------------ | ---------- | --- | --------------------------------------------------------------------------------------------------- |
| value                      | string                   | —          | ✓   |                                                                                                     |
| onChange                   | (text) => void           | —          | ✓   |                                                                                                     |
| label                      | string                   |            |     |                                                                                                     |
| placeholder                | string                   |            |     |                                                                                                     |
| rows                       | number                   | 4 lines    |     | Fixed height of exactly that many lines; the text scrolls inside. Wins over `minRows` / `maxRows`   |
| minRows                    | number                   | 1          |     | Without `rows`: starts this many lines tall and grows with its text                                 |
| maxRows                    | number                   | unbounded  |     | Without `rows`: the most lines it grows to, then the text scrolls. Raised to `minRows` when smaller |
| variant                    | `"outlined" \| "filled"` | `outlined` |     | The look of the box, as `Input`                                                                     |
| labelPlacement             | `"inside" \| "outside"`  | `outside`  |     | As `Input`                                                                                          |
| fullWidth                  | boolean                  | `true`     |     | `false` shrinks the field to its content                                                            |
| density                    | `"normal" \| "dense"`    | `normal`   |     | 14 px text and less padding when dense                                                              |
| textSize                   | `"regular" \| "small"`   | `regular`  |     | `small` draws the text in `bodySmall` (12/16) in place of the density's 16 (14 dense)               |
| leadingIcon / trailingIcon | icon                     |            |     |                                                                                                     |
| onTrailingIconPress        | () => void               |            |     | A bare, unlabelled icon                                                                             |
| inputProps                 | `InputTextInputProps`    |            |     | `TextInput` hints and handlers, as `Input`                                                          |
| inputRef                   | `Ref<TextInput>`         |            |     | A ref to the underlying `TextInput`                                                                 |
| error                      | string                   |            |     | Error message + error styling                                                                       |
| helperText                 | string                   |            |     | Hidden while error shown                                                                            |
| reserveHelperText          | boolean                  | `false`    |     | Keeps the line under the field                                                                      |
| required                   | boolean                  |            |     | Asterisk on label                                                                                   |
| disabled / readonly        | boolean                  |            |     |                                                                                                     |
| maxLength                  | number                   |            |     |                                                                                                     |
| onFocus / onBlur           | () => void               |            |     |                                                                                                     |
| style                      | ViewStyle                |            |     |                                                                                                     |

**Rows.** `rows` given: exactly that tall, whatever the text. `minRows` and `maxRows`: it starts at `minRows` and
grows up to `maxRows`, then scrolls. `minRows` alone grows without limit; `maxRows` alone starts at one line. None
of the three: 4 lines, fixed. The height follows the text and shrinks when text is deleted; only the height
changes, never the width. It is measured with `onContentSizeChange` on a phone and from the textarea itself on the
web.

```tsx
<InputArea label="Message" rows={4} value={text} onChange={setText} />
<InputArea label="Comment" minRows={2} maxRows={8} value={text} onChange={setText} />
```

### PasswordField

An `Input` for a password: the text is hidden, a labelled eye button at the end of the field shows and
hides it, the autofill and keyboard hints a password manager needs are set, and a strength meter is
optional. It takes every `Input` prop except the ones it sets itself (`secureTextEntry`, `type`,
`precision`, `decimalSeparator`, `allUpperCase`, `trailingIcon`,
`onTrailingIconPress`, `endAdornment`).

| Prop            | Type                                   | Default                                           | Description                                                                                                                                         |
| --------------- | -------------------------------------- | ------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| showToggle      | boolean                                | `true`                                            | The eye button that reveals and hides the text; turn it off for a field that must never be revealed                                                 |
| defaultVisible  | boolean                                | `false`                                           | Whether the text starts revealed (uncontrolled)                                                                                                     |
| visible         | boolean                                |                                                   | Controls whether the text is revealed; pair with `onVisibleChange`                                                                                  |
| onVisibleChange | (visible) => void                      |                                                   | Called with the new state when the eye button is pressed                                                                                            |
| toggleLabels    | `{ show?, hide? }`                     | `Show password` / `Hide password`                 | The accessible names of the eye button                                                                                                              |
| showStrength    | boolean                                | `false`                                           | A strength meter under the field once something is typed, scored by `passwordStrength`: for a field that creates a password, not one that enters it |
| strengthLabels  | `string[]`                             | `["Very weak", "Weak", "Fair", "Good", "Strong"]` | The words of the meter, from very weak (index 0) to strong (index 4)                                                                                |
| autoComplete    | `"current-password" \| "new-password"` | `current-password`                                | What the platform's password manager does: fill the saved password, or offer to generate and save a new one (it also sets `textContentType`)        |

- The value is never put in an accessibility prop, revealed or hidden. Correction, capitalisation and
  spell-check are off; `inputProps` still wins over these hints.
- The meter is one `status` live region, there before it has anything to say, so a screen reader hears
  the word change as the score does; the bar itself is decorative. Its colour follows the score: `error`
  for 0 and 1, `warning` for 2, `info` for 3, `success` for 4.
- `passwordStrength(value)` is exported: a rough score from `0` (very weak) to `4` (strong), typed
  `PasswordStrength`. A hint to show beside the field, not a security check: the server decides what it
  accepts. One point each for 8 or more characters, 12 or more, at least two character classes (lower
  case, upper case, digit, other) and at least three. The score is capped at 1 under 6 characters, for
  one repeated character, for digits only, and for a handful of the most common passwords (trailing
  digits and `!` are dropped before matching, so `Password123!` counts as `password`). An empty string
  is `0`. It knows no dictionary beyond that handful: use a real estimator (zxcvbn) where it matters.

```tsx
<PasswordField label="Password" value={pw} onChange={setPw} />
<PasswordField
  label="New password"
  value={pw}
  onChange={setPw}
  autoComplete="new-password"
  showStrength
/>
```

### Editable

Text that edits in place. It reads as text, with a pencil that shows on hover or focus (always drawn on
touch); a click, tap, Enter or Space opens the library's own field, Enter or blur keeps the change and
Escape drops it.

| Prop              | Type                                           | Default     | Description                                                                                                                                                                                |
| ----------------- | ---------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| value             | string                                         |             | The value, as text (for `type="number"` too: `"12.50"`, as `Input` has it). Controlled; pair with `onChange`                                                                               |
| defaultValue      | string                                         | `""`        | The value to start from when uncontrolled                                                                                                                                                  |
| onChange          | (value) => void                                |             | Called with the text on every edit while the field is open; on a cancel, once more with the value the edit started from                                                                    |
| onSubmit          | (value) => void                                |             | Called with the value when the edit is confirmed (Enter, blur or the check button, per `submitMode`)                                                                                       |
| onCancel          | (previous) => void                             |             | Called with the value the edit started from when it is cancelled (Escape or the close button)                                                                                              |
| type              | `"text" \| "textarea" \| "number" \| "select"` | `text`      | The field that opens: an `Input`, an `InputArea`, an `Input type="number"` or a `Select`                                                                                                   |
| options           | `Option[]`                                     |             | The choices of `type="select"`; the display shows the label of the selected one                                                                                                            |
| submitMode        | `"blur" \| "enter" \| "both" \| "none"`        | `both`      | What confirms the edit: focus leaving the field, Enter, either, or (`none`) the check and close buttons. Escape cancels in every mode                                                      |
| showControls      | boolean                                        | `false`     | The check and close buttons whatever the `submitMode`; with them shown, leaving the field no longer confirms                                                                               |
| placeholder       | string                                         | `Edit`      | Drawn in the muted tone when the value is empty                                                                                                                                            |
| validate          | (value) => string \| undefined                 |             | Returns the message to show as the field's error, or `undefined`. While there is an error the edit cannot be confirmed                                                                     |
| selectAllOnFocus  | boolean                                        | `false`     | Selects the whole text when the field opens, to type over it                                                                                                                               |
| startWithEditView | boolean                                        | `false`     | Mounts with the field already open (uncontrolled)                                                                                                                                          |
| editing           | boolean                                        |             | Controls whether the field is open; pair with `onEditingChange`                                                                                                                            |
| onEditingChange   | (editing) => void                              |             | Called with the new state when the edit starts, is confirmed or is cancelled                                                                                                               |
| disabled          | boolean                                        | `false`     | Dims the text and keeps it from opening                                                                                                                                                    |
| readOnly          | boolean                                        | `false`     | Shows the text as plain text, with no way to open it                                                                                                                                       |
| variant           | `"outlined" \| "filled"`                       | `outlined`  | The look of the open field, as `Input`                                                                                                                                                     |
| size              | `"small" \| "medium" \| "large"`               | `medium`    | The size of the text, the pencil and the open field (`small` is dense)                                                                                                                     |
| textVariant       | typography variant                             | from `size` | The type-scale role of the displayed text                                                                                                                                                  |
| renderDisplay     | (value) => ReactNode                           |             | Draws the displayed value your way (a link, a badge, a formatted amount) instead of as text                                                                                                |
| label             | string                                         |             | The accessible name of the display button and of the open field; not drawn                                                                                                                 |
| precision         | number                                         |             | For `type="number"`: the decimals the field keeps                                                                                                                                          |
| fullWidth         | boolean                                        | `false`     | Display and open field fill the container. Off, the open field takes exactly the width the text had (at least 120 px) so opening it moves nothing; a textarea keeps it and grows in height |
| testID            | string                                         |             | The open field gets `${testID}-input`, the buttons `${testID}-save` and `${testID}-cancel`                                                                                                 |

- `textarea` adds a line on Enter; Ctrl or Cmd + Enter confirms. `select` shows its dropdown already
  open and confirms on the pick; Escape cancels it too.
- An error from `validate` shows once the value is touched, or when a confirm is tried on an untouched
  invalid value.
- Accessibility: the display is a button named `"{label}: {text}"` with the hint "Edit"; after a
  keyboard confirm or cancel, focus goes back to it (web).

```tsx
<Editable label="Name" value={name} onChange={setName} onSubmit={save} />
<Editable
  type="select"
  label="Role"
  options={roles}
  value={role}
  onChange={setRole}
/>
```

### Select

Dropdown built on Popover; single or multi select, optional chip display.

| Prop                | Type                               | Default            | Req | Description                                                                                                            |
| ------------------- | ---------------------------------- | ------------------ | --- | ---------------------------------------------------------------------------------------------------------------------- |
| options             | `Option[]`                         | —                  | ✓   | `{ id, label, value, icon?, description?, trailing?, tone?, dot? }`: see below                                         |
| value               | any                                | —                  |     | Selected value, `null` for none; with `multiple`, the array of selected `value`s                                       |
| onChange            | (value) => void                    | —                  |     | The picked `value`, `null` when cleared; with `multiple`, the new array on every toggle                                |
| label               | string                             |                    |     |                                                                                                                        |
| placeholder         | string                             | `Select an option` |     |                                                                                                                        |
| variant             | `"outlined" \| "filled"`           | `outlined`         |     | The look of the box, as `Input`                                                                                        |
| labelPlacement      | `"inside" \| "outside"`            | `outside`          |     | `inside` draws the label small above the value; independent of `variant`                                               |
| fullWidth           | boolean                            | `true`             |     | `false` shrinks the select to its content                                                                              |
| nullable            | boolean                            | `false`            |     | Clear button; picking the selected option again deselects                                                              |
| emptyMessage        | string                             | `No options`       |     | Shown in the open list when `options` is empty                                                                         |
| disabledOptions     | `RegExp` \| `(string \| number)[]` |                    |     | Values that stay visible but cannot be picked (a pattern is tested against `String(value)`)                            |
| error               | string                             |                    |     |                                                                                                                        |
| disabled            | boolean                            |                    |     |                                                                                                                        |
| multiple            | boolean                            | `false`            |     | `value` and `onChange` then carry arrays                                                                               |
| showAsChips         | boolean                            | `false`            |     | Render selection as chips                                                                                              |
| style / optionStyle | object                             |                    |     |                                                                                                                        |
| quietLabel          | boolean                            | `false`            |     | Draws the label above the field in `onSurfaceVariant`, as `Input` does, instead of `primary`                           |
| fieldTrailing       | boolean                            | `false`            |     | Draws the selected option's `trailing` on the closed field too, before the arrow (a currency chip); single select only |
| height              | number                             |                    |     | The control's height in px, in place of the density's 40 (dense) or 52, for a field in a tighter row                   |

An option may carry a `description` (a second line under the label), a `trailing` node (a count, a badge,
at the end of the row, before the check) and a `tone` (`ColorRole`: the row tinted with the role's container,
its text in the `on` container colour). They draw in the open list of a single select; `multiple` rows are
checklists and ignore them. A `dot` (`ColorRole`) draws an 8 px dot in the role's accent before the label, in the open list and
on the closed field (a category with a colour, a pipeline stage); single select only.

### Checkbox

| Prop               | Type                  | Default  | Req | Description                                                                             |
| ------------------ | --------------------- | -------- | --- | --------------------------------------------------------------------------------------- |
| checked            | boolean               | —        | ✓   |                                                                                         |
| onValueChange      | (value) => void       | —        | ✓   |                                                                                         |
| label              | string                |          |     |                                                                                         |
| accessibilityLabel | string                |          |     | The name of a box with no visible `label`; defaults to `label`                          |
| labelPosition      | `"left" \| "right"`   | `right`  |     |                                                                                         |
| indeterminate      | boolean               |          |     | Mixed state                                                                             |
| density            | `"normal" \| "dense"` | `normal` |     | `dense` drops the 8 px above and below the 40 px touch area: a box in the row of a list |
| disabled           | boolean               |          |     |                                                                                         |
| error              | boolean               |          |     |                                                                                         |

### CheckboxGroup

Several independent choices under one label: the checkbox counterpart of `RadioGroup`. The group
owns the array of checked values.

| Prop       | Type                            | Default  | Req | Description                                             |
| ---------- | ------------------------------- | -------- | --- | ------------------------------------------------------- |
| options    | `{ label, value, disabled? }[]` | —        | ✓   | `disabled` disables only that option                    |
| value      | any[]                           | —        | ✓   | The values of the checked options                       |
| onChange   | (values) => void                | —        | ✓   | The new set of checked values after each toggle         |
| label      | string                          |          |     |                                                         |
| direction  | `"column" \| "row"`             | `column` |     | `row` lays the options in a wrapping line               |
| disabled   | boolean                         |          |     | Whole group                                             |
| required   | boolean                         |          |     | Asterisk on label                                       |
| error      | string                          |          |     | Message below the group; also turns the checkboxes red  |
| helperText | string                          |          |     | Hidden while `error` is set                             |
| feedback   | boolean                         | `true`   |     | Report each toggle to `onInteractionFeedback` (haptics) |
| style      | ViewStyle                       |          |     |                                                         |
| testID     | string                          |          |     |                                                         |

### RadioButton / RadioGroup

`RadioButton` is a single control; `RadioGroup` (named export) manages a set.

RadioButton:

| Prop             | Type                | Default | Req | Description                                                                                                                       |
| ---------------- | ------------------- | ------- | --- | --------------------------------------------------------------------------------------------------------------------------------- |
| selected         | boolean             | —       | ✓   |                                                                                                                                   |
| onPress          | () => void          | —       | ✓   |                                                                                                                                   |
| label            | string              |         |     |                                                                                                                                   |
| labelPosition    | `"left" \| "right"` | `right` |     |                                                                                                                                   |
| disabled / error | boolean             |         |     |                                                                                                                                   |
| dense            | boolean             | `false` |     | A 24 px box with a 16 px circle and no padding around it, for a radio set in a dense row (`RecordCompare look="banded"` uses it). |

RadioGroup:

| Prop          | Type                | Default  | Req | Description                       |
| ------------- | ------------------- | -------- | --- | --------------------------------- |
| options       | `RadioOption[]`     | —        | ✓   | `{ id, label, value, disabled? }` |
| value         | any                 | —        | ✓   |                                   |
| onValueChange | (value) => void     | —        | ✓   |                                   |
| label         | string              |          |     |                                   |
| direction     | `"column" \| "row"` | `column` |     |                                   |
| disabled      | boolean             |          |     |                                   |
| error         | string              |          |     | Group-level error message         |

### Switch

Animated M3 switch.

| Prop               | Type                                    | Default     | Req | Description                                                                                          |
| ------------------ | --------------------------------------- | ----------- | --- | ---------------------------------------------------------------------------------------------------- |
| value              | boolean                                 | —           | ✓   |                                                                                                      |
| onChange           | (value) => void                         | —           | ✓   | Called with the new state; pressing the label counts                                                 |
| disabled           | boolean                                 | `false`     |     |                                                                                                      |
| label              | string                                  |             |     | Text next to the switch; pressing it toggles too                                                     |
| accessibilityLabel | string                                  |             |     | Its name for screen readers when drawn without `label`, as a `ListItem`'s `action`; replaces `label` |
| labelPlacement     | `"start" \| "end" \| "top" \| "bottom"` | `end`       |     | `start` / `end` are left / right in a left-to-right layout                                           |
| size               | `"small" \| "medium" \| "large"`        | `medium`    |     | Track 24×14 / 32×18 / 40×22                                                                          |
| width              | number                                  | from `size` |     | Overrides the track width                                                                            |
| height             | number                                  | from `size` |     | Overrides the track height; the thumb scales with it                                                 |
| containerStyle     | ViewStyle                               |             |     |                                                                                                      |

The thumb is sized and placed from the track (inside its border), so it stays within it at both ends.

### Slider

| Prop              | Type                    | Default   | Req      | Description                                                                                                                                                                                                          |
| ----------------- | ----------------------- | --------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| value             | number                  | —         | ✓        |                                                                                                                                                                                                                      |
| onValueChange     | (value) => void         | —         | ✓        |                                                                                                                                                                                                                      |
| onSlidingComplete | (value) => void         |           |          |                                                                                                                                                                                                                      |
| min               | number                  | `0`       |          |                                                                                                                                                                                                                      |
| max               | number                  | `100`     |          |                                                                                                                                                                                                                      |
| step              | number                  |           |          | 0/undefined = continuous                                                                                                                                                                                             |
| label             | string                  |           |          |                                                                                                                                                                                                                      |
| showValueLabel    | boolean                 |           |          |                                                                                                                                                                                                                      |
| marks             | boolean                 |           |          | Ticks at each step (needs step)                                                                                                                                                                                      |
| color             | `ColorRole`             | `primary` |          | The filled track and the thumb                                                                                                                                                                                       |
| valueLabel        | `"drag"` \| `"always"`  |           |          | The value bubble over the thumb: while dragging, or always. Left out, it shows while dragging when `showValueLabel` is set                                                                                           |
| interaction       | `"both"                 | "drag"    | "click"` | `both`                                                                                                                                                                                                               |     | What a pointer may do: drag the thumb, jump to the pressed point, or both |
| look              | `"default"` \| `"soft"` | `default` |          | `soft`: an 8 px track filled with the role's container deepened towards its colour (65/35), a 16 px white thumb ringed in the same colour, the value bubble in it as a drop pointing at the thumb with a dark number |
| disabled          | boolean                 |           |          | Blocks pointer, keyboard and assistive actions                                                                                                                                                                       |
| style             | ViewStyle               |           |          |                                                                                                                                                                                                                      |

On the web the slider is focusable (`role="slider"`, `aria-valuenow/min/max`): arrows step,
Page Up / Down move ten steps, Home / End go to the ends, whatever `interaction` is. On native
it is `adjustable` with increment / decrement actions.

### NumberField (Number stepper)

Numeric field with +/- steppers. (Distinct from progress spinners in §6.)

| Prop     | Type                            | Default  | Req | Description                                                                                                                  |
| -------- | ------------------------------- | -------- | --- | ---------------------------------------------------------------------------------------------------------------------------- |
| value    | number                          | —        | ✓   |                                                                                                                              |
| onChange | (val) => void                   | —        | ✓   |                                                                                                                              |
| label    | string                          |          |     |                                                                                                                              |
| step     | number                          | `1`      |     |                                                                                                                              |
| min      | number                          | `0`      |     |                                                                                                                              |
| max      | number                          | `100`    |     |                                                                                                                              |
| disabled | boolean                         |          |     |                                                                                                                              |
| format   | (value) => string               |          |     | How the number is written when not focused (`8` as `"08:00"`); the value stays a number, and focusing shows the plain number |
| stepper  | boolean                         | `true`   |     | `false` leaves out the minus and plus buttons: a plain field for an amount or a range                                        |
| align    | `"left" \| "center" \| "right"` | `center` |     | Where the number sits; `right` for amounts, `left` for a field read like text                                                |
| prefix   | string                          |          |     | Text before the number inside the field, in the quiet colour: a currency sign                                                |
| suffix   | string                          |          |     | Text after the number inside the field, in the quiet colour: a unit                                                          |
| density  | `"normal" \| "dense"`           | `normal` |     | `dense` is a 40 px field with 14 px text (52 px otherwise), 12 px under it: a quantity in the row of a list                  |
| compact  | boolean                         | `false`  |     | A 28 px field with an 8 px corner and nothing under it: a number set in the line of a row of text                            |
| style    | ViewStyle                       |          |     | The wrapper's: `{ flex: 1 }` to fill a row; it is 160 wide otherwise                                                         |

### SearchBar

| Prop         | Type                     | Default   | Req | Description                                                                                  |
| ------------ | ------------------------ | --------- | --- | -------------------------------------------------------------------------------------------- |
| value        | string                   | —         | ✓   |                                                                                              |
| onChange     | (text) => void           | —         | ✓   | Waits for `debounceTime` when set; submit and clear report at once                           |
| onSubmit     | (text) => void           |           |     |                                                                                              |
| onClear      | () => void               |           |     | After clear button empties field                                                             |
| placeholder  | string                   | `Search`  |     |                                                                                              |
| icon         | icon                     | `magnify` |     | Glyph at the start of the bar                                                                |
| debounceTime | number (ms)              | `0`       |     | How long the user must stop typing before `onChange` fires; the field itself updates at once |
| showLoading  | boolean                  | `false`   |     | A progress indicator replaces the clear button                                               |
| variant      | `"filled" \| "outlined"` | `filled`  |     | `outlined` has no tint, only the outline, on the surface                                     |
| density      | `"normal" \| "dense"`    | `normal`  |     | `dense` is a 32 px bar beside buttons in a toolbar or a header; `normal` is 56 px            |
| disabled     | boolean                  |           |     |                                                                                              |
| autoFocus    | boolean                  |           |     |                                                                                              |
| style        | ViewStyle                |           |     |                                                                                              |

### DateTimePicker / DatePicker / TimePicker

Field that opens a Material 3 date/time picker. There is no OS picker underneath: the same
in-house surface renders everywhere — a dialog on native, a popover docked to the field on web —
so the picker follows the theme on all three platforms. Every locale-dependent label — month and
weekday names, week start, 12h/24h, AM/PM, typed-entry field order, day announcements — is derived
from `Intl` and memoized per locale; nothing is hardcoded to a language. Relative day labels
(Today/Yesterday/Tomorrow) come from `Intl.RelativeTimeFormat` unless overridden.

`DatePicker` and `TimePicker` are the same component with `mode` locked. `DatePicker` still takes
`selectionMode`: a date range is `<DatePicker selectionMode="range" />`, a set of days
`selectionMode="multiple"`. Typed entry is `inputEnabled` / `defaultInputType`. These three are the
only public pickers; the calendar and the clock they are built from are not exported on their own,
`variant="static"` draws them inline.

| Prop                | Type                                       | Default       | Req | Description                                                                                                                                                                                                                   |
| ------------------- | ------------------------------------------ | ------------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| value               | `Date \| null` · `DateRange` · `Date[]`    | —             | ✓   | Shape follows `selectionMode`                                                                                                                                                                                                 |
| onChange            | matching setter                            | —             | ✓   | Single mode is never called with `null`; clearing goes to `onClear`                                                                                                                                                           |
| variant             | `"default" \| "static"`                    | `default`     |     | `static` draws the picker inline: see below                                                                                                                                                                                   |
| presentation        | `"auto" \| "popover" \| "dialog"`          | `auto`        |     | Web only: docked to the field, or a centred dialog. `auto` picks the dialog on a touch device or under 600 px                                                                                                                 |
| fieldVariant        | `"outlined" \| "filled"`                   | `outlined`    |     | The look of the field's box, as `variant` on `Input` (`variant` here is default or static)                                                                                                                                    |
| label               | string                                     |               |     | Also labels the typed-entry field inside the dialog                                                                                                                                                                           |
| density             | `"normal" \| "dense"`                      | `normal`      |     | `dense` draws the field 40 px high instead of 52. Only this prop sets it: the `ThemeProvider`'s density does not reach the picker                                                                                             |
| showIcon            | boolean                                    | `true`        |     | `false` draws the field without its calendar or clock icon. The icon is what opens a typed field, so without it the field is not typed in (`inputEnabled` is ignored) and a press anywhere on it opens the picker             |
| dateFormat          | `"text" \| "numeric"`                      | `text`        |     | How the closed field writes a single date, a date and time (the time after the digits: `27/08/2026 09:00`) or the two ends of a range: the locale's words, or digits in its field order (`27/08/2026`), as a typed field does |
| mode                | `"date" \| "datetime" \| "time"`           | `date`        |     | `datetime` collects the day, then the time                                                                                                                                                                                    |
| selectionMode       | `"single" \| "range" \| "multiple"`        | `single`      |     | Ignored when `mode="time"`                                                                                                                                                                                                    |
| validRange          | `{ startDate?, endDate?, disabledDates? }` |               |     | Inclusive bounds compared at day granularity                                                                                                                                                                                  |
| isDateDisabled      | (date) => boolean                          |               |     | For rules `validRange` cannot express                                                                                                                                                                                         |
| scrollMode          | `"endless" \| "paged"`                     | `endless`     |     | `endless` virtualizes the months in one list                                                                                                                                                                                  |
| inputEnabled        | boolean                                    | `true`        |     | Typed entry in the field (a single calendar date)                                                                                                                                                                             |
| defaultInputType    | `"picker" \| "keyboard"`                   | `picker`      |     | Which surface the dialog opens on; no toggle once it is open                                                                                                                                                                  |
| showToday           | boolean                                    | `true`        |     | "Today" button in the calendar header (single dates only)                                                                                                                                                                     |
| showOkButton        | boolean                                    | `true`        |     | Draws OK in the popup. `false`: a time closes and sets after its minute (date-time: day, hour, minute), a range after its second end. No effect on `multiple` (needs OK), typed entry (keeps OK) or `variant="static"`        |
| use24HourClock      | boolean                                    | locale's own  |     | `true` forces the 24-hour dial                                                                                                                                                                                                |
| minuteInterval      | `1\|2\|3\|4\|5\|6\|10\|12\|15\|20\|30`     | `1`           |     | Granularity the dial snaps to                                                                                                                                                                                                 |
| startYear / endYear | number                                     | ±100 years    |     | Bounds of the year grid and the endless scroller                                                                                                                                                                              |
| placeholder         | string                                     |               |     | Shown while the value is empty                                                                                                                                                                                                |
| clearable           | boolean                                    |               |     | Adds a clear button; needs `onClear`                                                                                                                                                                                          |
| onClear             | () => void                                 |               |     |                                                                                                                                                                                                                               |
| error               | string                                     |               |     | Error text; also recolors the field                                                                                                                                                                                           |
| helperText          | string                                     |               |     | Hidden while `error` is set                                                                                                                                                                                                   |
| required            | boolean                                    |               |     | Appends `*` to the label                                                                                                                                                                                                      |
| locale              | string                                     | device locale |     | Formatting/labelling override                                                                                                                                                                                                 |
| firstDayOfWeek      | 0–6 (0 = Sunday)                           | locale's own  |     |                                                                                                                                                                                                                               |
| labels              | `DateTimePickerLabels`                     | English       |     | Chrome strings (`selectDate`, `confirm`, `back`, …)                                                                                                                                                                           |
| relativeLabels      | `{ today?, yesterday?, tomorrow? }`        | `Intl`        |     |                                                                                                                                                                                                                               |
| defaultOpen         | boolean                                    | `false`       |     | Mount with the picker open                                                                                                                                                                                                    |
| disabled            | boolean                                    |               |     |                                                                                                                                                                                                                               |
| style               | ViewStyle                                  |               |     |                                                                                                                                                                                                                               |
| testID              | string                                     |               |     |                                                                                                                                                                                                                               |

**Dialog.** There is no Cancel or Next button: dismiss it by tapping outside, with the back
gesture or with Escape. In single `date` mode a day tap confirms and closes; OK stays for the time
step, a range, multiple dates and typed entry. In `datetime` a day tap moves to the time step by
itself, and tapping the date readout there goes back to the calendar (its hint is `labels.back`,
"Back to date" by default). The calendar header is one control, the visible month and the year
("October 2026 ▾", which opens the year grid), with an outlined "Today" button between the month
arrows. In a range, once the first day is chosen the days from it to the one under the pointer are
shaded as a preview (pointer devices only); nothing is reported until the second tap.

**Static.** `variant="static"` draws the surface inline in the page: no field, no popup, no OK, and
every selection calls `onChange` at once with the live value. Of the field props only `disabled`
and `style` apply, and it always shows the calendar and the clock, never typed entry. A static
`DatePicker` is the inline calendar; a static `TimePicker` is the inline clock.

**Typed entry.** The field accepts a date typed in the locale's own order (`22/11/2026` in
`it-IT`, `11/22/2026` in `en-US`), validated against `validRange` on blur. Only a single calendar
date is typable in the field itself; a range types its two ends inside the dialog, which opens on
the typed fields with `defaultInputType="keyboard"` (there is no toggle between the calendar and
the keyboard). `multiple` has no typed form.

**Surfaces.** The calendar and the clock are pure React Native — no SVG, no native modules — so
they render identically on web and native. The calendar has month and year sub-views, single /
range / multiple selection and virtualized endless month scrolling; the clock is the M3
hour/minute readout with its AM/PM switch, over the analog dial (drag to set) or two text fields.

**Keyboard (web).** Arrows = day/week, PageUp/PageDown = month (Shift = year), Home/End = ends of
the week, Enter/Space = select, Escape = close.

### PinInput

One-time-code / PIN entry: single-character cells that behave as one field. Typing advances,
Backspace retreats, pasting a whole code into any cell fills the row.

| Prop                                             | Type                          | Default    | Req | Description                                                                   |
| ------------------------------------------------ | ----------------------------- | ---------- | --- | ----------------------------------------------------------------------------- |
| value                                            | string                        | —          | ✓   |                                                                               |
| onChange                                         | (value) => void               | —          | ✓   |                                                                               |
| length                                           | number                        | `6`        |     |                                                                               |
| onComplete                                       | (value) => void               |            |     | Fired once, on becoming full                                                  |
| type                                             | `"numeric" \| "alphanumeric"` | `numeric`  |     |                                                                               |
| variant                                          | `"filled" \| "outlined"`      | `outlined` |     | Cell style: bordered box, or tinted box with the border only on focus / error |
| mask                                             | boolean                       | `false`    |     | Renders dots                                                                  |
| label / error / helperText / required / disabled |                               |            |     | As `Input`                                                                    |
| autoFocus                                        | boolean                       |            |     | First cell only                                                               |
| cellSize                                         | number                        | `48`       |     |                                                                               |

### Upload

Selecting files and, with an `onUpload`, uploading them with a progress bar, retry and cancel per file.
On web it is a drop target and a file dialog. On native the library has no picker, so the app passes
`onPick`. The file list is kept by the component, or controlled with `value` and `onChange`.

| Prop                  | Type                                              | Default                | Description                                                                                                                                                                                                                   |
| --------------------- | ------------------------------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| value                 | `UploadFile[]`                                    |                        | The files in the list. Give it with `onChange` to control the list                                                                                                                                                            |
| defaultValue          | `UploadFile[]`                                    |                        | The files the list starts with, when it is not controlled                                                                                                                                                                     |
| onChange              | (files) => void                                   |                        | Called with the whole list whenever it changes: files added or removed, a status or a progress moved                                                                                                                          |
| accept                | string                                            |                        | What may be picked, written like the `accept` of an `<input type="file">` (`"image/*,.pdf"`). It filters the web file dialog and is checked on every file added, on every platform (a drop, or what `onPick` returns)         |
| multiple              | boolean                                           | `false`                | Allows several files. Without it a new file replaces the one in the list                                                                                                                                                      |
| maxSize               | number                                            |                        | The largest file, in bytes: a bigger one is rejected                                                                                                                                                                          |
| maxFiles              | number                                            |                        | How many files the list may hold with `multiple`: the ones past it are rejected                                                                                                                                               |
| disabled              | boolean                                           | `false`                |                                                                                                                                                                                                                               |
| variant               | `"dropzone" \| "button"`                          | `dropzone`             | A dashed area to drop files on or press, or a plain button (a drop on it still works on web)                                                                                                                                  |
| onUpload              | `(file, { onProgress, signal }) => Promise<void>` |                        | Uploads each new file; see below. Without it files are only collected, as `"pending"`, for you to send with a form                                                                                                            |
| onReject              | (rejections) => void                              |                        | Called with the files that were not added (too large, wrong type, past `maxFiles`). Without it the reasons are shown under the field                                                                                          |
| onPick                | `() => Promise<PickedFile[]>`                     |                        | The native adapter: opens a picker and resolves the files chosen (an empty list for none). The app wires `@its/glowup-device/media-picker` or a document picker here. On web it replaces the browser's file dialog when given |
| label                 | string                                            |                        | A label above the field                                                                                                                                                                                                       |
| prompt                | string                                            | per variant            | What the dropzone or the button says: "Drag files here or click to browse" in a web dropzone, else "Choose files" ("Choose a file" without `multiple`)                                                                        |
| size                  | `"default" \| "large"`                            | `default`              |                                                                                                                                                                                                                               | `large` is a roomier dropzone for a dialog of its own: a 48 px primary icon, body-large prompt, 40 px of padding, a quiet outline on a tinted surface |
| icon                  | icon                                              | `cloud-upload-outline` |                                                                                                                                                                                                                               | The dropzone's glyph                                                                                                                                  |
| hint                  | string                                            |                        |                                                                                                                                                                                                                               | A line of its own in the dropzone after the prompt (the formats it takes); replaces the size limits it would write                                    |
| orLabel / browseLabel | string                                            |                        |                                                                                                                                                                                                                               | `browseLabel` draws an outlined button, in capitals, in the dropzone (it opens the picker like the rest of the zone); `orLabel` is the word before it |
| helperText            | string                                            |                        | Supporting text below the field; hidden while an error is shown                                                                                                                                                               |
| error                 | string                                            |                        | An error message under the field, in the error colour. A non-empty one replaces the rejection messages                                                                                                                        |
| style                 | ViewStyle                                         |                        |                                                                                                                                                                                                                               |
| testID                | string                                            |                        | The trigger gets `${testID}-trigger`, the web file input `${testID}-input`                                                                                                                                                    |

- **No picker on native.** Without `onPick`, native draws no way to add files: nothing at all, or only
  the list when it holds files.
- **`onUpload`** gets the file and `{ onProgress, signal }`: report `onProgress(0..1)` as it goes and
  stop on `signal`, which is aborted when the user cancels or removes the file or the `Upload`
  unmounts. Resolve when it is done, reject when it failed. The file is listed as `"uploading"` with
  its progress, then `"done"`, or `"error"` with the rejection's message and a retry button. Every new
  file starts at once: there is no queue.
- **Validation.** Each file is checked for its type, then its size, then for room in the list. The
  rejected ones are reported to `onReject`, or shown under the field as one sentence per reason.
- **Accessibility.** The dropzone is a button named by its prompt and hinted with the limits; each
  file's status line is a polite live region (a failed upload's an alert), and the remove, cancel and
  retry buttons are named after the file.

`UploadFile` is `{ id, name, size, type, uri?, file?, status, progress?, error? }`: `size` in bytes,
`uri` where a picked file lives on native, `file` the browser's `File` (what you put in a `FormData`),
`status` one of `"pending" | "uploading" | "done" | "error"`, `progress` from 0 to 1 while uploading.
`PickedFile` is the same with `id` and `status` optional: `Upload` fills in a fresh id and `"pending"`.

Exported with it, for your own screen or a server check:

| Export                                                       | Description                                                                                                                                                                                              |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `formatBytes(bytes, decimals = 1)`                           | A size as people read it, in powers of 1024: `formatBytes(1536)` is `"1.5 KB"`. Whole bytes stay whole; a negative or non-numeric size is `"0 B"`                                                        |
| `acceptMatches(file, accept?)`                               | Whether `{ name, type }` passes an `accept` filter (a comma-separated string or an array of extensions, media types and `image/*` wildcards); case-insensitive; no filter accepts everything             |
| `validateFiles(files, { accept, maxSize, maxFiles, count })` | Splits files into `{ accepted, rejected }`; each rejection is `{ file, reason, message }` with `reason` `"wrong-type"`, `"too-large"` or `"too-many"` (`count` is how many files the list already holds) |

```tsx
<Upload
  label="Attachments"
  accept="image/*,.pdf"
  multiple
  maxSize={5 * 1024 * 1024}
  onUpload={async (file, { onProgress, signal }) => {
    await send(file.file!, onProgress, signal);
  }}
/>
```

### Autocomplete

Text field with a suggestion list. Free text allowed — this is not a `Select`. The list renders
inside the field's own container (a modal would steal focus from the input), so the parent must
not clip overflow while it is open.

| Prop                                                           | Type                       | Default                      | Req | Description                                                  |
| -------------------------------------------------------------- | -------------------------- | ---------------------------- | --- | ------------------------------------------------------------ |
| value                                                          | string                     | —                            | ✓   |                                                              |
| onChange                                                       | (text) => void             | —                            | ✓   | Typed, cleared, or an option's label after a pick            |
| options                                                        | `AutocompleteOption[]`     | —                            | ✓   | `{ id, label, value, description?, icon? }`                  |
| selected                                                       | option \| null             |                              |     | Chosen option; pass it to control it (array with `multiple`) |
| onSelectedChange                                               | (option \| null) => void   |                              |     | Every pick; `null` on clear (the new array with `multiple`)  |
| multiple                                                       | boolean                    | `false`                      |     | Picks show as removable chips; the text clears after a pick  |
| variant                                                        | `"outlined" \| "filled"`   | `outlined`                   |     | As `Input`                                                   |
| labelPlacement                                                 | `"inside" \| "outside"`    | `outside`                    |     | As `Input`                                                   |
| fullWidth                                                      | boolean                    | `true`                       |     | `false` shrinks the field to its content                     |
| defaultOptions                                                 | `AutocompleteOption[]`     |                              |     | Shown, unfiltered, until `minChars` characters are typed     |
| filter                                                         | (option, query) => boolean | accent-insensitive substring |     | `() => true` for server-side filtering                       |
| onSearch                                                       | (text) => void             |                              |     | After `debounce` ms without typing: fetch the options there  |
| debounce                                                       | number (ms)                | `300`                        |     | Quiet time before `onSearch`                                 |
| minChars                                                       | number                     | `1`                          |     |                                                              |
| maxSuggestions                                                 | number                     | `8`                          |     |                                                              |
| loading                                                        | boolean                    |                              |     | Spinner in the field                                         |
| emptyMessage                                                   | string                     |                              |     | Omit to hide the list on no match                            |
| label / placeholder / error / helperText / required / disabled |                            |                              |     | As `Input`                                                   |
| leadingIcon                                                    | icon                       |                              |     |                                                              |
| clearable                                                      | boolean                    | `true`                       |     |                                                              |

**Keyboard (web).** ArrowUp/ArrowDown move the highlight, Enter selects, Escape closes.

### Form

Groups fields and a submit button so that one action submits them, and keeps their values, errors and
flags in a store outside React state: typing in one `FormField` re-renders that field alone, not the
form or its siblings. On the web it is a real `<form>`: Enter in a field submits, and a
`Button type="submit"` inside it submits too. On iOS and Android it is a plain `View` and the submit
button calls `onSubmit` directly. Either way `onSubmit` runs once per submission, and the page is never
navigated. A `Dialog` with `form` wraps its body and `actions` in one.

| Prop           | Type                             | Default  | Req | Description                                                                                                                                                                                                                                   |
| -------------- | -------------------------------- | -------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| onSubmit       | (values) => void                 |          |     | Called with the values when a `Button type="submit"` is pressed or (web) Enter is pressed in a field, and every field passes its rules. May be async; a form with no `FormField` calls it with `{}`                                           |
| onSubmitFailed | (errors, values) => void         |          |     | Called instead of `onSubmit` when a field fails its rules: the messages by field name, and the values                                                                                                                                         |
| initialValues  | `FormValues`                     |          |     | Where the fields start, nested like the names: `{ email: "", address: { city: "" } }`. Read on mount; `form.reset(values)` starts over. A field with none has the value `undefined`                                                           |
| onValuesChange | (changed, all) => void           |          |     | After a value changes (a user edit, `setValue`, `setValues`; not `reset`): just what changed, nested like the values (`{ address: { city: "Rome" } }`), and all of them                                                                       |
| validateOn     | `"change" \| "blur" \| "submit"` | `change` |     | When a field is validated: after every edit, when it is left, or only on submit. After a submit, or once a field shows an error, an edit validates it again whatever the mode, so a fixed field clears at once. A `FormField` can override it |
| disabled       | boolean                          | `false`  |     | Disables every `FormField` and the form's submit buttons                                                                                                                                                                                      |
| form           | `FormInstance`                   |          |     | The instance from `useForm()`, to read and drive the form from outside it. Without it the form keeps its own, reached by the hooks inside                                                                                                     |
| children       | ReactNode                        |          |     |                                                                                                                                                                                                                                               |
| style          | ViewStyle                        |          |     |                                                                                                                                                                                                                                               |
| testID         | string                           |          |     |                                                                                                                                                                                                                                               |

A `Form` without fields is the plain wrapper it always was, for fields whose state the parent holds:

```tsx
<Form onSubmit={save}>
  <Input label="Name" value={name} onChange={setName} />
  <Button type="submit">Save</Button>
</Form>
```

With `FormField` the form holds the state and validates it:

```tsx
<Form initialValues={{ email: "" }} onSubmit={(values) => save(values)}>
  <FormField
    name="email"
    label="Email"
    rules={[{ required: true }, { type: "email" }]}
  >
    {(field) => <Input {...field} />}
  </FormField>
  <Button type="submit">Save</Button>
</Form>
```

**Submitting.** A press (or Enter) marks every field touched, validates them all (waiting for async
validators), then calls `onSubmit(values)` or, when a field failed, `onSubmitFailed(errors, values)`.
When nothing is async, `onSubmit` runs inside the press itself, so a handler that needs the user's click
(a popup, a download) still has it. `onSubmit` may be async: the form is submitting until it settles
(as it is while an async validator runs), a second submission is ignored meanwhile, and a
`Button type="submit"` shows `loading`.

**Validation.** Each field's `rules` are checked in order and the first failure is its `error`; the
form's `validateOn` says when (a field can override it), and a field's `dependencies` revalidate it when
another changes. An async `validator` shows `validating` on its field; typing again aborts the stale run
(its `signal`) and drops its result, so only the latest text counts.

#### useForm and FormInstance

`const form = useForm(initialValues?)` creates a form instance that lives as long as the component and
never re-renders it: read values with `useWatch`, state with `useFormState`. Pass it to `<Form form={form}>`
to read and drive the form from outside it; without one, the hooks inside a `Form` reach its own.

```tsx
const form = useForm({ email: "" });

<Form form={form} onSubmit={save}>
  …
</Form>
<Button variant="text" onClick={() => form.reset()}>
  Reset
</Button>
```

| `FormInstance`                                     | Description                                                                                                                                                            |
| -------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| getValues() / getValue(name)                       | All values (the same object until one changes), or one by name: `"email"`, `"address.city"`, `"items[0].qty"`                                                          |
| setValue(name, value)                              | Sets one value; validated like a user edit                                                                                                                             |
| setValues(values)                                  | Merges over the current ones (nested objects merge, arrays and other values replace); fields update and `onValuesChange` runs once                                     |
| reset(values?)                                     | Back to the initial values, or to `values`, which then become the initial ones; no errors, nothing touched, the submit count at 0                                      |
| validate(names?)                                   | Runs the rules of the registered fields, all or those named (a name also covers the fields under it); resolves to whether every one passed. Waits for async validators |
| submit()                                           | The submit above; resolves to whether it submitted. Ignored (`false`) while a submission is still running                                                              |
| isDirty(name?) / isTouched(name?) / isSubmitting() | The form's flags, or one field's                                                                                                                                       |
| getFieldState(name)                                | `{ value, error, touched, dirty, validating }` of one field                                                                                                            |
| getError(name) / getErrors()                       | The error messages: one field's, or all by field name                                                                                                                  |
| setError(name, message)                            | Sets, or with `undefined` clears, a field's error: a server-side one, say                                                                                              |
| subscribe(listener) / subscribe(name, listener)    | Calls `listener` after any change, or after a change to `name` (and the names above and under it); returns the unsubscribe function                                    |

A field is `dirty` when its value differs from its initial one, where `""`, `null` and `undefined` count
as the same: typing into a field and clearing it is not dirty. `touched` is set when the field is left or
the form is submitted.

#### useWatch

`useWatch("address.city")` is the value of that field; `useWatch(["a", "b"])` an array of values;
`useWatch()` all of them. The component re-renders only when what it watches changes. Outside a `Form`,
pass the instance as the second argument: `useWatch("email", form)`.

#### useFormState

`useFormState(form?)` is the form's flags, for a reset button, a summary or a custom submit button:
`{ isDirty, isSubmitting, isValidating, submitCount, errors }`.

`FormField`, `useWatch`, `useFormState` and `useFormField` need a `Form` around them, or the `form` from
`useForm()`; without either they throw. The types are exported too: `FormValues`, `FormErrors`,
`FormValidateOn`, `FormRule`, `FormValidatorContext`, `FormState`, `FormFieldState`, `FormFieldApi`,
`FormFieldProps`, `FormFieldChildProps`, `UseFormFieldOptions`, `DeepPartial` and `FormInstance`.

### FormField

Connects the single control inside it to a field of the surrounding `Form`. It hands the control the
field's `value`, the callback that reports a new one, `onBlur`, `error` (the message), `required`
(when a rule is `required`) and `disabled`, plus the `label` and `helperText` it was given; the control's
own props stay, and its own handlers still run. Nothing else re-renders when the field changes.

| Prop              | Type                                    | Default    | Req | Description                                                                                                                                                                                                                               |
| ----------------- | --------------------------------------- | ---------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| name              | string                                  | —          | ✓   | The field's name in the form's values: `"email"`, `"address.city"`, `"items[0].qty"` (dots and brackets both nest)                                                                                                                        |
| children          | element \| `(field) => ReactNode`       | —          | ✓   | The one control to connect: an element, or a function that gets the props above and returns the control                                                                                                                                   |
| rules             | `FormRule[]`                            |            |     | What the value must satisfy, checked in order; the first failure is the field's `error`                                                                                                                                                   |
| label             | string                                  |            |     | Passed to the control as `label`. With `control`, drawn above it by `FormControl` instead                                                                                                                                                 |
| helperText        | string                                  |            |     | Passed to the control as `helperText`; hidden while there is an error                                                                                                                                                                     |
| valuePropName     | string                                  | `value`    |     | The control's prop that takes the value: `"checked"` for a `Checkbox`                                                                                                                                                                     |
| trigger           | string                                  | `onChange` |     | The control's callback that reports a new value: `"onValueChange"` for a `Checkbox` or a `Slider`                                                                                                                                         |
| getValueFromEvent | (...args) => unknown                    |            |     | Turns what the trigger is called with into the stored value. By default the first argument, or, when that is a DOM event, its `target.value` (`target.checked` for `valuePropName="checked"`)                                             |
| normalize         | (value, previous, allValues) => unknown |            |     | Turns the reported value into the stored one: trim, uppercase, format                                                                                                                                                                     |
| dependencies      | string[]                                |            |     | Names of other fields this one's rules read (`"password"` for a "confirm password"): it is validated again when one changes, once it has been touched or edited, or shows an error                                                        |
| initialValue      | any                                     |            |     | The value the field starts with when the form's `initialValues` has none for it                                                                                                                                                           |
| validateOn        | `"change" \| "blur" \| "submit"`        | the form's |     | Overrides the form's mode for this field: a `Checkbox` has no blur, so `"change"` suits it                                                                                                                                                |
| disabled          | boolean                                 | `false`    |     | Disables this field (the control's `disabled`); the form's `disabled` does it for all                                                                                                                                                     |
| control           | boolean                                 | `false`    |     | For a control that draws no label, helper or error text of its own (`Checkbox`, `Switch`, `Slider`, `RadioGroup`): wraps it in a `FormControl` that does, and passes it `error` as a boolean (and no `required`, `label` or `helperText`) |

**The child.** A control that needs `value` and `onChange` (the library `Input` requires both) is a
function child: `{(field) => <Input {...field} />}`, which hands it the props without writing them out.
A plain element (`<Input label="Email" />`) works the same at runtime, but TypeScript asks it for the
`value` and `onChange` it requires.

**Rules.** `rules` is an array of `FormRule`, each checked in this order, the first failure winning:

| `FormRule`            | Type                               | Description                                                                                                                                                                                                                                                                                                                                                   |
| --------------------- | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| required              | boolean                            | The value must not be empty: `""`, whitespace, `null`, `undefined`, `false` and `[]` are                                                                                                                                                                                                                                                                      |
| type                  | `"email" \| "url" \| "number"`     | Built-in format: an email address, an http(s) URL, a number                                                                                                                                                                                                                                                                                                   |
| min / max             | number                             | Smallest / largest number (the value is read as a number, so `"12"` is 12)                                                                                                                                                                                                                                                                                    |
| minLength / maxLength | number                             | Fewest / most characters (or array items)                                                                                                                                                                                                                                                                                                                     |
| pattern               | RegExp                             | The text must match                                                                                                                                                                                                                                                                                                                                           |
| validator             | `(value, values, { signal }) => …` | A custom check, sync or async: return the error message to fail; anything else passes, so `value !== other && "Must match"` reads as it should. A thrown error or a rejected promise fails with its message. `signal` is aborted when the field is validated again before the run settles: pass it to `fetch` to cancel the request. Runs on empty values too |
| message               | string                             | Replaces the default message of the built-in checks (not what a `validator` returns)                                                                                                                                                                                                                                                                          |

Every check but `required` and `validator` skips an empty value: nothing to check yet.

```tsx
<Form
  initialValues={{ password: "", confirm: "", terms: false }}
  onSubmit={signUp}
>
  <FormField
    name="password"
    label="Password"
    rules={[{ required: true }, { minLength: 8 }]}
  >
    {(field) => <PasswordField {...field} autoComplete="new-password" />}
  </FormField>
  <FormField
    name="confirm"
    label="Confirm password"
    dependencies={["password"]}
    rules={[
      {
        validator: (value, all) =>
          value !== all.password && "The passwords do not match",
      },
    ]}
  >
    {(field) => <PasswordField {...field} />}
  </FormField>
  <FormField
    name="terms"
    control
    valuePropName="checked"
    trigger="onValueChange"
    rules={[{ required: true, message: "Accept to continue" }]}
  >
    {(field) => <Checkbox {...field} label="I accept the terms" />}
  </FormField>
  <Button type="submit">Create account</Button>
</Form>
```

#### useFormField

`useFormField(name, options?)` is the hook behind `FormField`, for a control `FormField` cannot wrap. It
returns the field's `{ value, error, touched, dirty, validating }` with the functions to drive it, and
re-renders only when one of them changes.

| Returned          | Description                                                                     |
| ----------------- | ------------------------------------------------------------------------------- |
| setValue(value)   | Stores a value (after `normalize`) and validates by the form's mode             |
| onBlur()          | Call when the control loses focus: marks it touched, validates in `"blur"` mode |
| setError(message) | Sets or clears the error: a server-side one, say                                |
| validate()        | Validates this field now; resolves to whether it passed                         |

`options` are the field's `rules`, `dependencies`, `validateOn`, `initialValue` and `normalize` as on
`FormField`, plus `form` (the instance, outside a `Form`). Passing `options` registers the field: only
registered fields are validated and submitted through; without them the hook just reads.

```tsx
const StarsField = ({ name }: { name: string }) => {
  const { value, error, setValue } = useFormField(name, {
    rules: [{ required: true, message: "Pick a rating" }],
  });
  return (
    <>
      <Rating value={value ?? 0} onChange={setValue} />
      {!!error && <HelperText type="error">{error}</HelperText>}
    </>
  );
};
```

### FormControl

Groups a label, a control and its supporting text, and shares invalid/disabled/required state with
descendants via `useFormControl()`. For controls with no `label`/`error` props of their own —
Checkbox, RadioGroup, Slider, custom composites.

| Prop       | Type      | Default | Req | Description                      |
| ---------- | --------- | ------- | --- | -------------------------------- |
| children   | ReactNode | —       | ✓   |                                  |
| label      | string    |         |     |                                  |
| helperText | string    |         |     | Hidden while `error` is set      |
| error      | string    |         |     | Presence marks the group invalid |
| required   | boolean   | `false` |     |                                  |
| disabled   | boolean   | `false` |     | Dims the control                 |

### Rating

Star rating; half-stars rendered, whole values on tap (halves with `interval={0.5}`). The value
under the pointer is previewed on hover.

| Prop     | Type            | Default | Req | Description                                                    |
| -------- | --------------- | ------- | --- | -------------------------------------------------------------- |
| value    | number          | —       | ✓   | Supports halves (3.5)                                          |
| onChange | (value) => void |         |     | Interactive when provided                                      |
| max      | number          | `5`     |     |                                                                |
| size     | number          | `24`    |     |                                                                |
| interval | `0.5 \| 1`      | `1`     |     | Step of the input: half icons or whole ones                    |
| icon     | icon            | `star`  |     | A glyph that has an `-outline` twin, drawn for the empty state |
| required | boolean         | `false` |     | The current value cannot be tapped away to 0                   |
| disabled | boolean         |         |     |                                                                |

---

### ChoiceCard / ChoiceCardGroup

One option of a single choice drawn as a card with a title and a note (a send format, a plan). Alone it follows `selected` and `onPress`; inside a `ChoiceCardGroup` it follows the group's `value`. A `disabled` card is dimmed with a dashed outline and takes no press. `role="radio"`.

| Prop (ChoiceCard) | Type               | Default | Req | Description                                                                                                                                                                             |
| ----------------- | ------------------ | ------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| title             | string             | —       | ✓   |                                                                                                                                                                                         |
| note              | string             |         |     | A line under the title                                                                                                                                                                  |
| icon              | icon               |         |     |                                                                                                                                                                                         |
| selected          | boolean            | `false` |     | In a group, the group's `value` decides instead                                                                                                                                         |
| disabled          | boolean            | `false` |     | Dashed and dimmed; no press                                                                                                                                                             |
| onPress           | () => void         |         |     |                                                                                                                                                                                         |
| onDisabledPress   | () => void         |         |     | A `disabled` card reports its press here, choosing nothing and staying dashed and dimmed: the place to say why it is off                                                                |
| value             | string             |         |     | Inside a group: what the group reports on a press                                                                                                                                       |
| look              | `"card" \| "tile"` | `card`  |     | `tile`: a short centred tile for a few options side by side: title over note, no check or icon; the chosen one has a 2 px primary outline, a faint primary tint and its note in primary |

| Prop (ChoiceCardGroup) | Type                      | Default | Req | Description                        |
| ---------------------- | ------------------------- | ------- | --- | ---------------------------------- |
| value                  | `string \| null`          |         |     | The chosen card's `value`          |
| onChange               | `(value: string) => void` | —       | ✓   |                                    |
| direction              | `"row" \| "column"`       | `row`   |     | `row` gives the cards equal widths |
| accessibilityLabel     | string                    |         |     | Names the group (`radiogroup`)     |

```tsx
<ChoiceCardGroup value={format} onChange={setFormat}>
  <ChoiceCard value="xlsx" title="Excel" note={t("attached")} />
  <ChoiceCard value="body" title={t("inBody")} />
  <ChoiceCard value="pdf" title="PDF" disabled />
</ChoiceCardGroup>
```

### WeekdayPicker

The seven days of the week as round buttons, Monday first, lettered by the locale with `Intl` (`L M M G V S D` in Italian), named in full for a screen reader. Days are ISO numbered, 1 = Monday … 7 = Sunday. Several at once (each press toggles, the value stays sorted) or, with `single`, one.

| Prop     | Type                        | Default | Req | Description                                                                                                                                                                                                 |
| -------- | --------------------------- | ------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| value    | `number[]`                  | —       | ✓   | The chosen days                                                                                                                                                                                             |
| onChange | `(value: number[]) => void` | —       | ✓   | With `single`, `[day]`                                                                                                                                                                                      |
| single   | boolean                     | `false` |     | One day at a time (`radio`)                                                                                                                                                                                 |
| disabled | boolean                     | `false` |     |                                                                                                                                                                                                             |
| locale   | string                      | device  |     | Letters and names                                                                                                                                                                                           |
| compact  | boolean                     | `false` |     | 28 px circles 4 px apart with the letters in `labelMedium` (the chosen one medium weight, the others regular); a disabled day is drawn in the `outlineVariant` border and `outline` letter instead of faded |

```tsx
<WeekdayPicker value={days} onChange={setDays} locale="it" />
```

### RecurrenceEditor

When a send repeats: once or repeating, every N days, weeks or months, on which weekdays (a `WeekdayPicker`, enabled only for a weekly rule), and how it ends, on a date or after a number of occurrences. It owns no state: `value` is the caller's and `onChange` gets the whole new recurrence. With `t`, a sentence under the fields says what it adds up to. All text is the caller's: `labels` for the fields, `t` for the sentence.

`describeRecurrence(value, t, locale?)` writes that sentence on its own. It asks `t(key, values)` for `once`; for `daily`, `weekly` or `monthly` with `interval`, `days` and `end` (the last two already written, or `""`); and for the fragments `onDays` (`days`: «lunedì e giovedì», from `Intl` in `locale`), `untilDate` (`date`) and `afterCount` (`count`). Word order and plurals stay in the caller's templates.

| Prop     | Type                          | Default | Req | Description                                                                                  |
| -------- | ----------------------------- | ------- | --- | -------------------------------------------------------------------------------------------- |
| value    | `Recurrence`                  | —       | ✓   | `{ repeats, frequency, interval, days, end, endDate, count }`                                |
| onChange | `(value: Recurrence) => void` | —       | ✓   | The whole new recurrence                                                                     |
| labels   | `RecurrenceEditorLabels`      | —       | ✓   | Every text the editor draws                                                                  |
| t        | `RecurrenceTranslate`         |         |     | Draws the summary sentence through `describeRecurrence`                                      |
| locale   | string                        | device  |     | Day letters, dates, the sentence                                                             |
| endField | boolean                       | `true`  |     | `false` leaves out the date or count field after the end choice (the labels then carry them) |
| disabled | boolean                       | `false` |     |                                                                                              |

```tsx
const t = (key, values = {}) =>
  i18n[key].replace(/\{(\w+)\}/g, (_, name) => String(values[name]));
// i18n.weekly = "Invia ogni {interval} settimane{days}{end}."  i18n.onDays = " di {days}"

<RecurrenceEditor
  value={rule}
  onChange={setRule}
  labels={labels}
  t={t}
  locale="it"
/>;
```

### TokenTextEditor

A text with variables in it. The stored value is plain text with `{Entity.Key}` placeholders; each is drawn as a removable pill (its label from `tokens`) in the text. On the web the text is a `contenteditable` with a pill, a cross included, in the line; on iOS and Android the field edits the placeholders as written and the variables are chips under it. A ref gives `insert(key)`, which puts a variable at the cursor, or where it last was after the focus moved to a list elsewhere, and `focus()`. `countCharacters(value)` is the length without the placeholders, since each is replaced when the message goes out; `splitTokens(value)` cuts the text into plain runs and variables.

| Prop        | Type                               | Default | Req | Description                                                                                      |
| ----------- | ---------------------------------- | ------- | --- | ------------------------------------------------------------------------------------------------ |
| value       | string                             | —       | ✓   | With `{Entity.Key}` placeholders                                                                 |
| onChange    | `(value: string) => void`          | —       | ✓   |                                                                                                  |
| tokens      | `{ key: string; label: string }[]` | —       | ✓   | The labels; an unknown key is drawn as it is                                                     |
| label       | string                             |         |     |                                                                                                  |
| placeholder | string                             |         |     | Shown while empty                                                                                |
| removeLabel | string                             |         |     | Prefix of each pill's cross, for a screen reader                                                 |
| height      | number                             | `160`   |     | The text scrolls inside                                                                          |
| disabled    | boolean                            | `false` |     | No cross on the pills                                                                            |
| pillLook    | `"tonal" \| "chip"`                | `tonal` |     | `chip`: a grey pill (110 px at least) with a round cross, as a mail editor draws its fields. Web |
| inputStyle  | CSS properties                     |         |     | Web: CSS over the text box's own (padding, border, a line height of `1.6`)                       |

```tsx
const editor = useRef<TokenTextEditorHandle>(null);

<TokenTextEditor ref={editor} value={text} onChange={setText} tokens={tokens} />
<Typography>{`${t("chars")} ${countCharacters(text)}`}</Typography>
<Button onClick={() => editor.current?.insert("Cliente.Referente")}>Referente</Button>
```

### RecipientInput

The address line of a message. Each address becomes a chip when a comma, a semicolon, a space or Enter ends it, or the field loses focus; a pasted list is split into its addresses; an address already there is not added twice; Backspace on the empty field takes the last chip out; an address that does not look like one (`validate`, a plain `a@b.c` check by default) is drawn as an error. `cc` and `bcc` add rows of their own, with a list and a label each.

| Prop        | Type                           | Default | Req | Description                  |
| ----------- | ------------------------------ | ------- | --- | ---------------------------- |
| value       | `string[]`                     | —       | ✓   | The first row's addresses    |
| onChange    | `(value: string[]) => void`    | —       | ✓   | The whole new list           |
| label       | string                         | —       | ✓   | The first row's label        |
| cc / bcc    | `{ value, onChange, label }`   |         |     | A row under the first        |
| placeholder | string                         |         |     | In the first row while empty |
| validate    | `(address: string) => boolean` |         |     | Replaces the default check   |
| disabled    | boolean                        | `false` |     |                              |

```tsx
<RecipientInput
  label={t("to")}
  value={to}
  onChange={setTo}
  cc={{ label: "Cc", value: cc, onChange: setCc }}
/>
```

### EmailComposer

Writes a message: a `RecipientInput` line (with `cc` / `bcc`), the subject, a toolbar with a template choice, an attach button and the sender's signature, and the body with the names of what is attached. It owns no state and sends nothing; `footer` is where the app puts its send button.

| Prop                        | Type                                 | Default | Req              | Description                                                                                                                                                                                                                                                                                                                                            |
| --------------------------- | ------------------------------------ | ------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| to / onToChange             | `string[]` / `(value) => void`       | —       | ✓                | The recipients                                                                                                                                                                                                                                                                                                                                         |
| cc / bcc                    | `RecipientRow`                       |         |                  | As in `RecipientInput`                                                                                                                                                                                                                                                                                                                                 |
| subject / onSubjectChange   | string / `(value) => void`           | —       | ✓                |                                                                                                                                                                                                                                                                                                                                                        |
| templates                   | `{ value, label }[]`                 | —       | ✓                | Ready-made messages                                                                                                                                                                                                                                                                                                                                    |
| template / onTemplateChange | `string \| null` / `(value) => void` | `null`  | ✓ (the callback) | The chosen template; `null` clears                                                                                                                                                                                                                                                                                                                     |
| onAttach                    | `() => void`                         | —       | ✓                | The app opens its picker                                                                                                                                                                                                                                                                                                                               |
| attachments                 | `string[]`                           |         |                  | Names, as chips under the body                                                                                                                                                                                                                                                                                                                         |
| signature                   | string                               | —       | ✓                | In the toolbar's corner                                                                                                                                                                                                                                                                                                                                |
| body / onBodyChange         | string / `(value) => void`           | —       | ✓                |                                                                                                                                                                                                                                                                                                                                                        |
| labels                      | `EmailComposerLabels`                | —       | ✓                | `to`, `subject`, `template`, `attach`, `body`, `recipients?`                                                                                                                                                                                                                                                                                           |
| readOnly                    | boolean                              | `false` |                  | A reply the app has drafted, shown to send as it is: the address and subject are text lines, the template a pill that opens its menu (the first template stands for none, ticked while nothing is chosen), the body text with `labels.body` in its place while empty. No field to type in; the `on…Change` callbacks of the fields are then not needed |
| footer                      | ReactNode                            |         |                  | After the body                                                                                                                                                                                                                                                                                                                                         |

```tsx
<EmailComposer
  to={to}
  onToChange={setTo}
  subject={subject}
  onSubjectChange={setSubject}
  templates={templates}
  template={template}
  onTemplateChange={setTemplate}
  onAttach={openPicker}
  signature={signature}
  body={body}
  onBodyChange={setBody}
  labels={labels}
  footer={<Button onClick={send}>{t("send")}</Button>}
/>
```

### HelperText

Supporting text under a form control. `Input`, `FormControl`, `PinInput`, `Autocomplete`
and the date/time picker field all render this internally via their own `helperText` /
`error` props — use it directly for a control that has neither.

| Prop     | Type                 | Default  | Description                     |
| -------- | -------------------- | -------- | ------------------------------- |
| children | ReactNode (required) | —        |                                 |
| type     | `"info" \| "error"`  | `info`   | `error` adds the alert glyph    |
| visible  | boolean              | `true`   | Fades out instead of unmounting |
| disabled | boolean              | `false`  | Dims to match a disabled field  |
| padding  | `"normal" \| "none"` | `normal` | The 16px field gutter           |

Hiding it keeps the text mounted so the field height does not jump, but takes it out of
the accessibility tree.

## 5. Data Display

### Avatar

| Prop                        | Type                                                | Default    | Req | Description                                                                                                                            |
| --------------------------- | --------------------------------------------------- | ---------- | --- | -------------------------------------------------------------------------------------------------------------------------------------- |
| source                      | image source                                        |            |     | Image; else initials; else icon                                                                                                        |
| name                        | string                                              |            |     | Initials fallback; also a tooltip on hover (web) / long press (native)                                                                 |
| initials                    | string                                              |            |     | Drawn in place of the initials worked out from `name` (one letter where two would crowd a small circle); `name` still names the avatar |
| icon                        | icon                                                | `account`  |     | Icon fallback                                                                                                                          |
| size                        | number \| `"small" \| "medium" \| "large"`          | `medium`   |     | A pixel size, or 32 / 40 / 56                                                                                                          |
| variant                     | `"circular" \| "rounded" \| "square"`               | `circular` |     |                                                                                                                                        |
| status                      | `"online" \| "offline" \| "busy" \| "away" \| null` |            |     | Status dot                                                                                                                             |
| placeholder                 | boolean                                             | `false`    |     | An empty slot: dashed `outline` ring, a dash instead of picture, initials or icon (an unassigned owner)                                |
| backgroundColor / textColor | string                                              |            |     |                                                                                                                                        |
| onClick                     | () => void                                          |            |     |                                                                                                                                        |

### AvatarGroup

Avatars overlapped in a row with a surface ring, up to `max` and then a `+k` bubble for the rest. Each avatar names its person as a tooltip, and the bubble names the people it stands for. The bubble is a button only with `onPressMore`.

| Prop        | Type                                                          | Default | Req | Description                                                                                          |
| ----------- | ------------------------------------------------------------- | ------- | --- | ---------------------------------------------------------------------------------------------------- |
| people      | `{ name: string; source?: ImageSource; initials?: string }[]` | —       | ✓   | `initials` is drawn in place of the initials of `name`, as `Avatar`'s                                |
| max         | number                                                        | —       | ✓   | Avatars drawn; the others are counted in `+k`                                                        |
| size        | `number \| "small" \| "medium" \| "large"`                    | `small` |     | As `Avatar`                                                                                          |
| showMore    | boolean                                                       | `true`  |     | `false` draws nothing for the people past `max`: the caller says how many there are beside the group |
| onPressMore | () => void                                                    |         |     | Makes the `+k` bubble a button                                                                       |

```tsx
<AvatarGroup people={squad.members} max={5} onPressMore={openMembers} />
```

### Badge

Small count/dot overlay (position it over its target).

| Prop     | Type                                                           | Default | Description                                                                                              |
| -------- | -------------------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------- |
| count    | number                                                         |         | Omit → dot                                                                                               |
| size     | `"small" \| "large"`                                           | `large` | small = dot                                                                                              |
| max      | number                                                         | `99`    | Shows `max+` when exceeded                                                                               |
| showZero | boolean                                                        | `false` | Render at count 0                                                                                        |
| color    | `ColorRole`                                                    | `error` | Same roles as `Button`                                                                                   |
| position | `"top-right" \| "bottom-right" \| "top-left" \| "bottom-left"` |         | Pins the badge to that corner of its parent, overlapping it slightly                                     |
| inline   | boolean                                                        | `false` | Draws it in the flow of its parent, beside what it marks (a dot before an amount), not absolutely placed |
| visible  | boolean                                                        | `true`  |                                                                                                          |
| style    | any                                                            |         |                                                                                                          |

### StatusBadge

Small labeled status pill (own semantic colors, light/dark aware).

| Prop       | Type                                | Default   | Req | Description                                                                                                                                                                                                                                    |
| ---------- | ----------------------------------- | --------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| label      | string                              | —         | ✓   |                                                                                                                                                                                                                                                |
| type       | `"success" \| "error" \| "warning"` | `success` |     |                                                                                                                                                                                                                                                |
| icon       | icon \| boolean                     | `true`    |     | Override default per-type icon; `false` draws the label alone                                                                                                                                                                                  |
| tabular    | boolean                             | `false`   |     | Tabular figures, so the digits of a count line up in a column of badges                                                                                                                                                                        |
| capitalize | boolean                             | `true`    |     | `false` draws the label as given instead of capitalising each word: a sentence, an amount                                                                                                                                                      |
| solid      | boolean                             | `false`   |     | Fills the pill with the state's solid colour and its `on` text, for a flag that must stand out from its row; ignored with `toneFrom`                                                                                                           |
| look       | `"default" \| "pill"`               | `default` |     | `pill` is the badge of a list row: a rounder, roomier pill (11/3 padding) with its label in the state's own colour (`error`, `warning`…) at a medium weight over the same tinted container; with `solid` or `toneFrom` the colours stay theirs |
| fullWidth  | boolean                             | `false`   |     | The whole width of its place, icon and label centred: a list column's badges alike |
| note       | string                              | —         |     | A second, quieter piece of text after the label, in the same colour and in the regular weight at `labelSmall`: «da 27 giorni» after «Scaduto € 10.920». It is read with the label                                                              |

### Blink

Fades its children between full opacity and `minOpacity`, over and over: a live indicator, a
pending status, a field that wants attention. A plain wrapper, so it takes no space of its own
beyond its children. When the OS asks for reduced motion nothing blinks.

| Prop       | Type        | Default | Req | Description                                                    |
| ---------- | ----------- | ------- | --- | -------------------------------------------------------------- |
| children   | ReactNode   |         |     | What blinks: a dot, a badge, a line of text                    |
| interval   | number (ms) | `600`   |     | One half of a blink: the fade down to `minOpacity`, or back up |
| active     | boolean     | `true`  |     | Blinks while true; stays at full opacity while false           |
| minOpacity | number 0–1  | `0.2`   |     | Opacity at the dimmest point of a blink                        |
| style      | ViewStyle   |         |     |                                                                |
| testID     | string      |         |     |                                                                |

```tsx
<Blink>
  <StatusBadge label="Offline" type="error" />
</Blink>
```

### DataGrid

Virtualized, sortable grid: sortable columns, reorder, density, loading, empty state, and the props `Table` has. Built on the public `Table` primitives below.

**DataGrid or Table?** `Table` is for simple data tables, drawn all at once. `DataGrid` is for large sortable grids: a virtualised list with sorting, column reorder, `renderCell` and infinite scroll. They are separate components and share `tableTitle`, `width`, `height`, `rowsPerPage`, `hover`, `selected`, `onClick` and `emptyMessage`; a column may be spelled `alignment` / `fallback` in both.

| Prop                               | Type                                             | Default         | Req | Description                                                                                                                                                |
| ---------------------------------- | ------------------------------------------------ | --------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| data                               | any[]                                            | —               | ✓   | Row objects                                                                                                                                                |
| columns                            | `ColumnDefinition[]`                             | —               | ✓   | `{ id, label, width?, flex?, minWidth?, sortable?, align? \| alignment?, fallback?, renderCell? }`; `flex` is a weight as in `2fr`, and wins over `width`  |
| tableTitle                         | string                                           |                 |     | Heading above the header row                                                                                                                               |
| width                              | DimensionValue                                   |                 |     | Fills the container by default                                                                                                                             |
| height                             | DimensionValue                                   |                 |     | The header stays in place and the rows scroll under it                                                                                                     |
| rowsPerPage                        | number                                           |                 |     | Pages the rows under a `Pagination`; back to page 1 when it or the row count changes. Do not combine with `onEndReached`                                   |
| hover                              | boolean                                          | `false`         |     | Highlights the row under the pointer, on web                                                                                                               |
| selected                           | number \| number[]                               |                 |     | Row indexes in `data` (not in the page shown); they follow the order of `data`                                                                             |
| onClick                            | (row, index) => void                             |                 |     | Makes the rows pressable, with the button role: keep controls of their own out of the cells                                                                |
| loading                            | boolean                                          | `false`         |     |                                                                                                                                                            |
| density                            | `"normal" \| "dense"`                            | `normal`        |     |                                                                                                                                                            |
| variant                            | `"outlined" \| "plain"`                          | `outlined`      |     | `plain` is the table as the content of a card: no frame, no rounded corners, no line between columns, only the dividers between rows                       |
| sortColumn                         | string                                           |                 |     |                                                                                                                                                            |
| sortDirection                      | `"asc" \| "desc"`                                |                 |     |                                                                                                                                                            |
| onSort                             | (columnId, direction) => void                    |                 |     |                                                                                                                                                            |
| onColumnReorder                    | (newColumns) => void                             |                 |     | The order is kept by column id: an inline `columns` array does not undo it                                                                                 |
| onEndReached                       | () => void                                       |                 |     | Infinite scroll                                                                                                                                            |
| onEndReachedThreshold              | number                                           |                 |     |                                                                                                                                                            |
| emptyMessage                       | ReactNode                                        |                 |     | Shown when empty & not loading                                                                                                                             |
| emptyState                         | ReactNode                                        |                 |     | Drawn instead of `emptyMessage` when empty & not loading: an illustration, a call to action                                                                |
| fit                                | boolean                                          | `false`         |     | Fits the box: a column without `width` is at least 96 px (else 150), text cells compact and ellipsized, sideways scroll only past the minimums             |
| hideHeader                         | boolean                                          | `false`         |     | Leaves out the header row: a list that is only its rows (a queue)                                                                                          |
| selection                          | `{ selected: Key[]; onChange(keys) }`            |                 |     | A column of checkboxes with a "select all" one in the header; `Key` is the row's `id`, else its index. A ticked row is drawn selected                      |
| bulkBar                            | (keys) => ReactNode                              |                 |     | Drawn instead of the header row while at least one row is ticked: "n selected" and the actions on them                                                     |
| renderSubRows                      | (row) => ReactNode                               |                 |     | A chevron in the first column unfolds the node under its row (`null`: no chevron). Line child rows up with `DataGridRowCells`                              |
| expanded / onExpandedChange        | Key[] / (keys) => void                           |                 |     | The unfolded rows. Left out, the grid keeps them itself and `onExpandedChange` only reports                                                                |
| headerAfterChevron                 | boolean                                          | `false`         |     | With `renderSubRows`: the first header label lines up with the text of its cells, after the chevron                                                        |
| reorderable / onReorder            | boolean / (from, to) => void                     | `false`         |     | A handle column; a row is dragged between the others and `onReorder` moves it as `splice` does. Draws every row: for short lists, not with `sections`      |
| footerRow                          | ReactNode                                        |                 |     | Fixed under the rows, outside their scroll: totals. Lay it out with `DataGridRowCells`                                                                     |
| listFooter                         | ReactNode                                        |                 |     | Drawn after the last row inside the scrolling list, reached by scrolling to the end: the line under an endless list that says how many rows are loaded     |
| rowActions                         | (row, index) => DataGridRowAction[] \| ReactNode |                 |     | Icon buttons (always shown), or any node (a delete button, a kebab `Menu`): shown on hover or keyboard focus, held while its menu is open, always on touch |
| revealRowActions / rowActionsWidth | `"always" \| "hover"` / number                   | per result / 96 |     | Overrides when the actions show; the width of the column for a node, which cannot be measured                                                              |
| style / headerStyle                | ViewStyle                                        |                 |     |                                                                                                                                                            |
| compactHeader                      | boolean                                          | `false`         |     | The header row is 32 px high instead of 48, for a dense grid in a card                                                                                     |
| striped                            | boolean                                          | `true`          |     | Shades every second row; `false` draws the rows on the plain surface, for a grid that answers the pointer with its hover tint alone                        |
| cellPadding                        | number                                           | `12`            |     | The horizontal padding of the cells and of the header labels, in px, for a grid in a roomier card                                                          |
| rowStyle                           | style \| (row, index) => style                   |                 |     | One style for every row, or a function of the row (a dimmed closed row, a warned one) returning a style or an array                                        |

```tsx
// The leads list: ticking rows turns the header into a bar of actions
<DataGrid
  data={leads}
  columns={columns}
  selection={{ selected, onChange: setSelected }}
  bulkBar={(keys) => (
    <>
      <Typography variant="labelLarge">{keys.length} selected</Typography>
      <Button variant="text" label="Assign" onClick={assign} />
    </>
  )}
/>

// A queue with no header, columns weighted like 2fr 1fr, a delete on hover
<DataGrid
  hideHeader
  data={queue}
  columns={[
    { id: "who", label: "Who", flex: 2 },
    { id: "what", label: "What", flex: 1 },
    { id: "when", label: "When", width: 110 },
  ]}
  rowStyle={(row) => (row.closed ? { opacity: 0.55 } : undefined)}
  rowActions={(row) => <IconButton icon="delete" accessibilityLabel="Delete" onClick={() => remove(row)} />}
/>

// Sub rows lined up with their parent's columns
<DataGrid
  data={campaigns}
  columns={columns}
  renderSubRows={(row) =>
    row.sends.map((send) => (
      <DataGridRowCells key={send.id} cells={{ name: send.channel, count: send.count }} />
    ))
  }
  footerRow={<DataGridRowCells cells={{ name: "Total", count: total }} />}
/>
```

`DataGridRowCells` (`cells: Record<columnId, ReactNode>`, `actions?`, `onClick?`, `style?`) draws a row whose cells sit in the grid's columns, whatever their widths and order, with the handle, checkbox and action columns around them; `actions` is what the row shows in the action column, at its end (a delete button on a sub row), and left out the column stays empty. Only inside a `DataGrid`.

### Table / TableHead / TableRow / TableHeaderCell / TableCell

`Table` draws a whole table from `columns` and `data`: an optional title, a header row, the rows,
an empty state and paging. Without `columns` it is only the container of the primitives, for a
table whose rows the caller lays out. Either way it carries the table/row/columnheader/cell
roles, so a screen reader on web can navigate it; `DataGrid` is assembled from the same primitives.

| Prop         | Type                    | Default             | Req | Description                                                                                                                                                          |
| ------------ | ----------------------- | ------------------- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| columns      | `TableColumn[]`         |                     |     | `{ id, label, alignment?, fallback?, width? }`; giving them makes the table data driven                                                                              |
| data         | `TableRowData[]`        |                     |     | Rows as `{ [column id]: cell }`. Text and numbers are drawn in the theme's type, any other node as given                                                             |
| tableTitle   | string                  |                     |     | Heading above the header row; also the table's accessible name                                                                                                       |
| width        | DimensionValue          | fills the container |     | When the columns add up to more, the table scrolls sideways                                                                                                          |
| height       | DimensionValue          | as tall as its rows |     | With it the rows scroll under a header that stays in place                                                                                                           |
| rowsPerPage  | number                  |                     |     | Slices `data` into pages and shows a `Pagination` under the table; the page goes back to the first when `rowsPerPage` or the number of rows changes. Unset: one page |
| hover        | boolean                 | `false`             |     | Highlights the row under the pointer (web); a row with `onClick` also highlights while pressed                                                                       |
| variant      | `"outlined" \| "plain"` | `outlined`          |     | As `DataGrid`'s                                                                                                                                                      |
| selected     | number \| number[]      |                     |     | Indexes in `data` of the rows drawn as selected (a position in `data`, not in the page shown)                                                                        |
| emptyMessage | ReactNode               | `No data`           |     | Shown under the header when `data` is empty                                                                                                                          |
| onClick      | (row, index) => void    |                     |     | Called with the row and its index in `data`; makes the rows pressable (button role)                                                                                  |
| children     | ReactNode               |                     |     | The primitives, when there are no `columns`                                                                                                                          |
| style        | ViewStyle               |                     |     |                                                                                                                                                                      |
| testID       | string                  |                     |     |                                                                                                                                                                      |

A column: `id` is the field of each row it shows; `label` the header (text or any node);
`alignment` `"left"` (default), `"center"` or `"right"`; `fallback` is drawn in a cell whose value is
`null`, `undefined`, `""` or `false` (`0` is a value); `width` is in px, and without it the column
shares the free width of the table with the others, never narrower than 120 px.

```tsx
<Table
  tableTitle="Invoices"
  columns={[
    { id: "number", label: "Invoice", width: 120 },
    { id: "customer", label: "Customer" },
    { id: "total", label: "Total", alignment: "right" },
  ]}
  data={[
    { number: "INV-001", customer: "Acme", total: "€ 1,200.00" },
    { number: "INV-002", customer: "Globex", total: "€ 480.00" },
  ]}
  rowsPerPage={10}
  hover
  onClick={(row, index) => open(index)}
/>
```

The primitives: `TableRow` takes `onClick`, `hover`, `selected` and `testID`; `TableHeaderCell` takes
`padding` (the label's horizontal padding, 12 by default), `sortable` / `sortDirection` / `onClick`; both kinds of cell take `align`, `width` (default 150) and
`flex` (share the row's free width, `width` then being the narrowest the cell gets); `TableCell` takes
`textSize` (`"regular"`, `bodyMedium`, or `"compact"`, at `components.table.compactCellFontSize`). The header
row's background and its text's type role are `components.table` tokens (§1.4). Props: see the
API reference on its page of the docs site (generated from the source).

### ListItem

A list row: text, with an optional leading icon, a second line and a trailing slot. With none of
them it is a centred single-line tile. Giving `onClick` makes the whole row one pressable button;
the `action` is a sibling of the row's button, not inside it. A bare icon, chip or text in the `action` presses
the row; a control in it (an `IconButton`, a `Switch`) runs its own handler and never the row's.
The row's accessible name is its texts, not the action's.

| Prop                                                     | Type                    | Default  | Req | Description                                                                                                                                                                                                            |
| -------------------------------------------------------- | ----------------------- | -------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| primaryText                                              | ReactNode               | —        | ✓   | The first line. Text is drawn in the theme's type; any other node as given                                                                                                                                             |
| secondaryText                                            | ReactNode               |          |     | Second line below `primaryText`, text or any node                                                                                                                                                                      |
| onClick                                                  | () => void              |          |     | Makes the whole row a button, with hover/press states. A control in the `action` does not press it                                                                                                                     |
| icon                                                     | icon \| ReactNode       |          |     | Leading slot: a glyph name, or any node (an `Avatar`, a `Checkbox`)                                                                                                                                                    |
| action                                                   | ReactNode               |          |     | Trailing slot: a value, a `Switch`, an `IconButton`, a chevron. `disabled` does not disable a control in it                                                                                                            |
| primaryTextStyle / secondaryTextStyle                    | TextStyle               |          |     | Merged after the type of the text, when it is text                                                                                                                                                                     |
| indicatorColor                                           | string                  |          |     | A coloured bar on the left edge, for a status or a priority                                                                                                                                                            |
| selected                                                 | boolean                 | `false`  |     | The selected row, in every `variant`: the `secondaryContainer` fill and a `primary` outline (the width every row's border has), so it differs from a `contained` row at rest. Announced as selected on a pressable row |
| hoverActions                                             | ReactNode               |          |     | Shown only while the pointer or focus is in the row, before the `action`; they keep their place, stay while a `Menu` opened from them is open, and are always shown where nothing hovers (touch)                       |
| hoverActionsLayout                                       | `"beside" \| "stacked"` | `beside` |     | With `hoverActions`: `beside` puts them before the `action` on one line; `stacked` puts them over it in a column at the row's end, the tools on the first line and the value on the second                             |
| dimmed                                                   | boolean                 | `false`  |     | Faded, for a row that is removed or inactive; still pressable                                                                                                                                                          |
| trailingWidth                                            | number                  |          |     | Fixes the width of the `action` slot and right-aligns it, so a column of rows lines its actions up                                                                                                                     |
| dense                                                    | boolean                 | `false`  |     | A row for a dense list (a panel, a list in a dialog): leaves out the 4 px the row keeps around its box, so it is 8 px shorter and flush with its list                                                                  |
| disabled                                                 | boolean                 | `false`  |     | Fades the row and stops it being pressed                                                                                                                                                                               |
| itemContainerStyle / itemPressedStyle / itemHoveredStyle | object                  |          |     | Style overrides                                                                                                                                                                                                        |
| testID                                                   | string                  |          |     |                                                                                                                                                                                                                        |

```tsx
<ListItem
  icon="bell-outline"
  primaryText="Notifications"
  secondaryText="Push and email"
  action={<Switch value={enabled} onChange={setEnabled} />}
/>
```

### ListSection / ListSubheader

Groups related `ListItem`s under a heading. Use this for a settings screen rather than
wrapping each group in a `Card` — a sequence of labelled groups, not a pile of surfaces.

| Component       | Props                                                                        |
| --------------- | ---------------------------------------------------------------------------- |
| `ListSection`   | `children` (required), `title` (heading above the rows), `divider` (`false`) |
| `ListSubheader` | `children` (required) — a standalone group label, marked as a heading        |

`ListItem` takes `variant` (`"standard" | "outlined" | "contained"`, default `"contained"`, the secondary-container fill it always had): `standard` is transparent with no border, like a sidebar's rows; `outlined` draws an outline. The border is one width in every variant and state, so hover and press never move the layout. `ListSection` also takes `gap` (`"xs" | "s" | "m" | "l" | "xl"` or a number: the space between items) and `showDividers` (a rule between consecutive items, `n - 1` for `n`; `divider` is the one rule after the last item, and both can be used together). `variant="standard"` rows with `gap` and `showDividers` make a plain list, like a sidebar's.

### Tree

A hierarchy that opens and closes: folders and files, a category tree, an org chart. Rows open with a
chevron, can be selected one at a time or with checkboxes (a parent shows the mixed state when only
some of its children are checked), and can load their children the first time they are opened. Each row
reads its own slice of the tree's state, so a press that changes one row draws that row, not the tree.

`TreeNode`:

| Field       | Type                    | Req | Description                                                                                                                 |
| ----------- | ----------------------- | --- | --------------------------------------------------------------------------------------------------------------------------- |
| id          | string                  | ✓   | The node's identity in `expanded` and `selected`: keep it unique and stable                                                 |
| label       | ReactNode               | ✓   | What the row says. Text is drawn in the theme's type; any other node as given                                               |
| icon        | glyph name \| ReactNode |     | Before the label                                                                                                            |
| children    | `TreeNode[]`            |     | The nodes under this one. Left out (or `hasChildren`), the node is a leaf, or one `loadChildren` fills in when it is opened |
| disabled    | boolean                 |     | The row cannot be selected or checked, and a parent's checkbox skips it; it can still be opened                             |
| hasChildren | boolean                 |     | The node has children that are not in `children` yet: it shows a chevron, and opening it calls `loadChildren`               |
| badge       | ReactNode               |     | After the label: text or a number is drawn as a small count, any other node as given                                        |

`Tree`:

| Prop               | Type                               | Default                     | Req | Description                                                                                                                                                                                           |
| ------------------ | ---------------------------------- | --------------------------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| data               | `TreeNode[]`                       | —                           | ✓   | The roots. Keep the array and its nodes stable between renders: rows whose node did not change are not drawn again                                                                                    |
| expanded           | string[]                           |                             |     | The ids of the open nodes. Set, the tree is controlled: it opens and closes what this says and reports through `onExpandedChange`                                                                     |
| defaultExpanded    | string[]                           |                             |     | The ids that start open, when `expanded` is not set                                                                                                                                                   |
| onExpandedChange   | (expanded) => void                 |                             |     | Called with the open ids after a node is opened or closed                                                                                                                                             |
| selected           | string[]                           |                             |     | The ids of the selected nodes (at most one with `selectionMode="single"`). With checkboxes it lists every checked node, a parent whose children are all checked included. Set, the tree is controlled |
| defaultSelected    | string[]                           |                             |     | The ids that start selected, when `selected` is not set                                                                                                                                               |
| onSelectedChange   | (selected) => void                 |                             |     | Called with the selected ids after a press, a Space or an Enter on a row                                                                                                                              |
| selectionMode      | `"none" \| "single" \| "multiple"` | `none`                      |     | What pressing a row does: `none` opens and closes it, `single` selects it (and only it), `multiple` toggles it in the selection. The chevron always opens and closes                                  |
| checkboxes         | boolean                            | `false`                     |     | With `selectionMode="multiple"`, a checkbox on each row: checking a parent checks everything under it, and a parent with only some children checked shows the mixed state. Ignored in the other modes |
| loadChildren       | `(node) => Promise<TreeNode[]>`    |                             |     | Fetches the children of a node marked `hasChildren` when it is first opened; the result is kept, so the node is not asked again                                                                       |
| onLoadError        | (error, node) => void              |                             |     | Called when `loadChildren` rejects                                                                                                                                                                    |
| renderLabel        | (node, state) => ReactNode         |                             |     | Draws the label of a row instead of `node.label`. Rows are memoised: pass a function that does not change between renders (`useCallback`)                                                             |
| indent             | number                             | `24`                        |     | How far each level is pushed in, in px                                                                                                                                                                |
| size               | `"small" \| "medium" \| "large"`   | `medium`                    |     | Row height and text size: 32 / 40 / 48 px                                                                                                                                                             |
| disabled           | boolean                            | `false`                     |     | Nothing can be opened, selected or focused                                                                                                                                                            |
| showLines          | boolean                            | `false`                     |     | A vertical guide line down each open node's children                                                                                                                                                  |
| loadingText        | string                             | `Loading…`                  |     | The text of the loading row                                                                                                                                                                           |
| retryText          | string                             | `Could not load. Try again` |     | The text of the row that retries a failed load                                                                                                                                                        |
| accessibilityLabel | string                             |                             |     | Names the tree for assistive tech                                                                                                                                                                     |
| style              | ViewStyle                          |                             |     |                                                                                                                                                                                                       |
| testID             | string                             |                             |     | Each row gets `${testID}-item-${node.id}`                                                                                                                                                             |

`renderLabel` is told `TreeRowState`: `{ level, expanded, selected, indeterminate, loading, disabled }`
(`level` is 1 for the roots; `selected` is the highlight, or the checked state with checkboxes).

- **Lazy children.** A node marked `hasChildren` with no `children` shows a chevron; opening it calls
  `loadChildren(node)` behind a loading row. A rejection shows a retry row (press it to ask again) and
  calls `onLoadError`; a node whose load comes back empty becomes a leaf.
- **Checkboxes.** Checking a parent checks everything under it, and checking the last unchecked child
  checks the parent. A disabled child keeps its state when its parent is toggled. A parent's id in
  `selected` stands for its whole branch.
- **Keyboard (web).** The ARIA tree pattern: one tab stop, then Up and Down move, Right opens a row or
  steps into it, Left closes it or steps out, Home and End jump to the first and last row, Enter or
  Space acts on the row (selects it, or opens it with `selectionMode="none"`), `*` opens the closed
  siblings, and typing letters jumps to the next label that starts with them.
- **Accessibility.** On web the roles are `tree`, `treeitem` and `group`, with `aria-level`,
  `aria-posinset`, `aria-setsize`, `aria-expanded`, `aria-selected` (or `aria-checked`, `mixed`
  included, with checkboxes) and `aria-multiselectable`. On native each row is one accessible element
  (a checkbox with checkboxes, else a button when it can be selected or opened) whose open and close
  are the `expand` and `collapse` accessibility actions.

```tsx
<Tree
  data={[
    {
      id: "src",
      label: "src",
      icon: "folder-outline",
      children: [{ id: "app", label: "App.tsx", icon: "file-outline" }],
    },
  ]}
  selectionMode="single"
  onSelectedChange={([id]) => open(id)}
/>
```

### Tooltip

Wraps a child; shows a bubble on hover (web) / long-press (native).

| Prop             | Type                                     | Default | Req | Description                                                                                                                                 |
| ---------------- | ---------------------------------------- | ------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| content          | string                                   | —       | ✓   |                                                                                                                                             |
| children         | ReactNode                                | —       | ✓   | Anchor                                                                                                                                      |
| position         | `"top" \| "bottom" \| "left" \| "right"` | `top`   |     |                                                                                                                                             |
| disabled         | boolean                                  |         |     |                                                                                                                                             |
| hideDelay        | number (ms)                              | `1500`  |     | Native auto-hide                                                                                                                            |
| anchorAccessible | boolean                                  | `true`  |     | Native: the anchor is one accessibility element named by `content`; turn off for a control with its own name (`IconButton` and `Avatar` do) |
| variant          | `"plain" \| "rich"`                      | `plain` |     | Rich: `title`, body, optional `action`; persistent with an action                                                                           |

On native the anchor sits in a `Pressable` that listens for the long press, so a pressable anchor (a
`Link`, a `Button`) captures the touch and the long press never reaches the bubble; plain text, an icon
or a `View` works. On web hover and focus reach it whatever the anchor is.

### Accordion

Expandable section with animated height, on the `medium2` Motion token (§1.8).

| Prop               | Type                                   | Default    | Req | Description                                                                                                                                                                                   |
| ------------------ | -------------------------------------- | ---------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| title              | string                                 | —          | ✓   |                                                                                                                                                                                               |
| children           | ReactNode                              | —          | ✓   | Content                                                                                                                                                                                       |
| expanded           | boolean                                | `false`    |     | Starts the panel open. The accordion keeps its own state, toggled by a press on the header, and follows the prop again whenever it changes                                                    |
| onClick            | (expanded) => void                     |            |     | Called on every press of the header with the new state                                                                                                                                        |
| icon               | icon \| ReactNode                      | chevron    |     | The icon at the end of the header, drawn as given; the default chevron turns upside down while open, a custom icon does not                                                                   |
| variant            | `"outlined" \| "contained" \| "plain"` | `outlined` |     | A bordered panel on the surface, a filled tonal one without a border, or `plain`: no panel, a row of body text (12 above and below) whose chevron points right while shut and down while open |
| style / titleStyle | style                                  |            |     |                                                                                                                                                                                               |

### Carousel

Paged horizontal slider.

| Prop             | Type            | Default | Req | Description                      |
| ---------------- | --------------- | ------- | --- | -------------------------------- |
| children         | ReactNode       | —       | ✓   | Each child = a page              |
| showDots         | boolean         | `true`  |     |                                  |
| showArrows       | boolean         | `false` |     | Overlay prev/next                |
| autoPlayInterval | number (ms)     | `0`     |     | 0 = off                          |
| height           | number          |         |     | Fixed height (else tallest page) |
| onIndexChange    | (index) => void |         |     |                                  |

### Stat

A single labelled metric with an optional trend delta.

| Prop       | Type                                | Default                                             | Req | Description                                                                                   |
| ---------- | ----------------------------------- | --------------------------------------------------- | --- | --------------------------------------------------------------------------------------------- |
| label      | string                              | —                                                   | ✓   | What the number measures                                                                      |
| value      | string                              | —                                                   | ✓   | Pre-formatted by the caller                                                                   |
| delta      | string                              |                                                     |     | e.g. `"12.5%"`                                                                                |
| trend      | `"up" \| "down" \| "flat"`          |                                                     |     | Direction of `delta`: the arrow, and the colour unless `trendColor` is set                    |
| trendColor | theme colour token \| colour string | up `success`, down `error`, flat `onSurfaceVariant` |     | Colour of the arrow and `delta`. For a metric where down is good, pass the colour yourself    |
| direction  | `"column" \| "row"`                 | `column`                                            |     | `row` puts the label and the value on one line, the delta right behind the value              |
| helpText   | string                              |                                                     |     |                                                                                               |
| icon       | icon                                |                                                     |     |                                                                                               |
| tone       | `ColorRole`                         |                                                     |     | The number in the role's accent (`error` for an overdue count); `valueColor` wins             |
| overline   | boolean                             | `false`                                             |     | The label in small letter-spaced capitals, for a metric that heads a block of figures         |
| compact    | boolean                             | `false`                                             |     | The number in `headlineSmall` instead of `headlineMedium`, for a tile in a column of cards    |
| onPress    | () => void                          |                                                     |     | Makes the whole metric one button (`role="button"`), for a tile that opens the list behind it |

### MetricTile

One figure of a row of metrics: a coloured dot and a label, the value with a small `share`, a thin bar, and a line of context. A button only with `onPress`; `selected` tints the tile and the value. `drop` goes in the error colour with `dropWarning`.

| Prop        | Type                                | Default | Req | Description                                                     |
| ----------- | ----------------------------------- | ------- | --- | --------------------------------------------------------------- |
| color       | theme colour token \| colour string | —       | ✓   | The dot and the bar                                             |
| label       | string                              | —       | ✓   |                                                                 |
| value       | string                              | —       | ✓   | Pre-formatted by the caller                                     |
| share       | string                              |         |     | A small figure beside the value                                 |
| bar         | number                              |         |     | 0 to 1; left out, no bar                                        |
| drop        | string                              |         |     | A line under the bar                                            |
| dropWarning | boolean                             | `false` |     | `drop` in the error colour                                      |
| selected    | boolean                             | `false` |     |                                                                 |
| compact     | boolean                             | `false` |     | Closer: 8 above and below, 6 between lines, the figure at 22/28 |
| onPress     | () => void                          |         |     | Makes the tile one button                                       |

### FunnelSteps

A funnel as a row of `MetricTile`s separated by hairlines. Each step after the first shows its share of the step before (whole percent), a bar of its share of the first step, and what was lost; the loss is flagged in the error colour when it is over `dropWarning` (a share of the first step). Pressing a step selects it, pressing it again reports `null`. Wrap it in a `Paper`.

| Prop        | Type                                               | Default    | Req | Description                                                                |
| ----------- | -------------------------------------------------- | ---------- | --- | -------------------------------------------------------------------------- |
| steps       | `{ key, label, value: number, color, caption? }[]` | —          | ✓   | `caption` is the line under the first step                                 |
| selected    | `string \| null`                                   | `null`     |     | The `key` of the step that is on                                           |
| onSelect    | `(key: string \| null) => void`                    |            |     | Left out, read only                                                        |
| dropWarning | number                                             | `0.3`      |     | Flag a loss over this share of the first step                              |
| formatDrop  | `(lost, previous) => string`                       | `−${lost}` |     | The line under a step; where the wording goes                              |
| locale      | string                                             | device     |     | Figures are formatted with `Intl`                                          |
| formatValue | `(value: number) => string`                        | `Intl`     |     | Writes a figure, where `Intl`'s grouping will not do                       |
| compact     | boolean                                            | `false`    |     | Closer tiles: 8 above and below, 6 between the lines, the figures at 22/28 |

```tsx
<FunnelSteps
  steps={[
    {
      key: "sent",
      label: t("sent"),
      value: 3752,
      color: "info",
      caption: t("ofRecipients", { n: 3752 }),
    },
    { key: "delivered", label: t("delivered"), value: 3638, color: "success" },
  ]}
  formatDrop={(lost, previous) =>
    t("dropVs", { lost, previous: previous.label })
  }
  selected={step}
  onSelect={setStep}
/>
```

### StatusTile

A status card: an accent bar in a colour role, the title with a state chip, one big number with its unit, a line of context, and one action across the foot.

| Prop      | Type                                                     | Default   | Req | Description                                                                                                                                                                                                                                                                                                                                                                     |
| --------- | -------------------------------------------------------- | --------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| accent    | `ColorRole`                                              | —         | ✓   | The bar along the top                                                                                                                                                                                                                                                                                                                                                           |
| title     | string                                                   | —         | ✓   |                                                                                                                                                                                                                                                                                                                                                                                 |
| status    | `{ label: string; tone: ColorRole; solid?: boolean }`    | —         | ✓   | A chip beside the title; `solid` (with `look="compact"`) paints it in the role's own colour, not tinted                                                                                                                                                                                                                                                                         |
| count     | string                                                   | —         | ✓   | The big number; `"—"` for none                                                                                                                                                                                                                                                                                                                                                  |
| unit      | string                                                   |           |     | Small text after the number                                                                                                                                                                                                                                                                                                                                                     |
| caption   | string                                                   |           |     | A line under the number                                                                                                                                                                                                                                                                                                                                                         |
| countTone | `ColorRole`                                              | `primary` |     | Colour of the number                                                                                                                                                                                                                                                                                                                                                            |
| action    | `{ label; icon?; onPress; loading?; disabled?; brand? }` | —         | ✓   | A full-width button; `brand` draws it in the palette's gradient                                                                                                                                                                                                                                                                                                                 |
| look      | `"default" \| "compact"`                                 | `default` |     | `compact` is a tile for a row of several, flush to its edges: 12/14 padding with 6 px between the lines and the button flush with the text, the title in `labelLarge`, the state as a circular chip (tinted, or in the role's own colour with `status.solid`), the number in `titleLarge`, the unit and caption in the small label type in regular weight, a 12 px button label |
| onPress   | () => void                                               |           |     | Makes the whole tile pressable (picking it filters what is beside it); the action keeps its own press                                                                                                                                                                                                                                                                           |
| selected  | boolean                                                  | `false`   |     | The tile is the one picked: a 2 px primary outline over its edge, moving nothing                                                                                                                                                                                                                                                                                                |

### ScorePill

A score tinted by the band it falls in. `sm` is a pill for a list row (version and score); `lg` is a circle with the score and, beside it, a `caption` and version over the band's name; the score and the name are in the band's own colour, the circle in its tint.

| Prop         | Type                       | Default | Req | Description                                                                                   |
| ------------ | -------------------------- | ------- | --- | --------------------------------------------------------------------------------------------- |
| score        | `number \| string`         | —       | ✓   |                                                                                               |
| version      | string                     |         |     | The model the score comes from                                                                |
| band         | `{ label: string; color }` | —       | ✓   | `color` is a theme colour token or a colour string                                            |
| size         | `"sm" \| "lg"`             | —       | ✓   |                                                                                               |
| caption      | string                     |         |     | `lg` only: the word before the version                                                        |
| versionBadge | boolean                    | `false` |     | `sm` only: the version in a small rounded box on `surface` before the score, the pill centred |
| versionMuted | boolean                    | `false` |     | With `versionBadge`: the box greyed, for a model that is not the current one                  |

### ValueLegend

Rows of a coloured dot, a label and a value at the right end, each with an optional signed `delta` (`success` above zero, `error` below, neutral at zero). A chart's key, the factors of a score, or a plain legend with no chart.

| Prop     | Type                                                                               | Default  | Req | Description                                                                                                                                                                                                                                      |
| -------- | ---------------------------------------------------------------------------------- | -------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| rows     | `{ color, label: string, value: string, delta?: number \| string, valueColor? }[]` | —        | ✓   | A numeric `delta` is formatted with `Intl`, signed; `valueColor` (a theme token or a colour string) tints the value, `onSurface` otherwise; `labelColor` tints the label in the same way, `onSurface` otherwise (`onSurfaceVariant` in `inline`) |
| layout   | `"column" \| "inline"`                                                             | `column` |     | `inline` sets the rows side by side in a wrapping line, each value right after its label: the key under a bar                                                                                                                                    |
| locale   | string                                                                             | device   |     |                                                                                                                                                                                                                                                  |
| dense    | boolean                                                                            | `false`  |     | Rows 4 px apart instead of 8, for a legend in a narrow panel (`column` layout)                                                                                                                                                                   |
| small    | boolean                                                                            | `false`  |     | The text in `bodySmall` and `labelMedium`, the layout staying a column                                                                                                                                                                           |
| dotShape | `"round" \| "square"`                                                              | `round`  |     | `square` draws each mark as a 8 px square with a 2 px corner, for a key of bands                                                                                                                                                                 |

### ContactMethod

One way to reach a contact on one line: the channel's icon, the address or number in use (cut with an ellipsis when it is long, in the regular weight) and a control at the end that changes which one is in use. A contact with nothing on the channel shows `fallback`, muted, and keeps the control. The control takes no height of its own, so a stack of lines stays compact.

| Prop        | Type           | Default                          | Req | Description                                                              |
| ----------- | -------------- | -------------------------------- | --- | ------------------------------------------------------------------------ |
| icon        | glyph name     | —                                | ✓   | The channel, before the value: `at` for an address, `phone` for a number |
| value       | string \| null |                                  |     | The address or number in use; empty draws `fallback`                     |
| fallback    | string         | —                                | ✓   | Drawn in `outlineVariant` when there is no value («Non disponibile»)     |
| onChange    | () => void     |                                  |     | Pressed to change the value; left out, there is no control               |
| changeLabel | string         |                                  |     | The accessible name of the control; give it with `onChange`              |
| changeIcon  | glyph name     | `swap-horizontal-circle-outline` |     | The control's glyph, `primary`                                           |
| style       | ViewStyle      |                                  |     |                                                                          |
| testID      | string         |                                  |     | The control is `${testID}-change`                                        |

```tsx
<HStack spacing="m">
  <ContactMethod
    icon="at"
    value={email}
    fallback="Non disponibile"
    changeLabel="Cambia indirizzo"
    onChange={openEmails}
  />
  <ContactMethod
    icon="phone"
    value={phone}
    fallback="Non disponibile"
    changeLabel="Cambia numero"
    onChange={openPhones}
  />
</HStack>
```

### SegmentedProgress

A progress bar cut in `total` equal segments, the first `filled` in `color` (clamped to `0..total`). `role="progressbar"`.

| Prop      | Type                                                           | Default   | Req | Description                                                                                                                                                                      |
| --------- | -------------------------------------------------------------- | --------- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| total     | number                                                         | —         | ✓   |                                                                                                                                                                                  |
| filled    | number                                                         | —         | ✓   |                                                                                                                                                                                  |
| color     | theme colour token \| colour string                            | `primary` |     | The done segments                                                                                                                                                                |
| segments  | `(theme colour token \| colour string \| null \| undefined)[]` |           |     | The colour of each segment by place, for answers that carry their own (yes green, no red); a place left out, `null` or `undefined` is still to do. Replaces `filled` and `color` |
| thickness | number                                                         | `4`       |     | The height of the segments, in px                                                                                                                                                |

### StagePath

The stages of a pipeline as equal pill segments: the passed ones neutral with their colour as a dot, the current one tinted in its colour, the ones to come dimmed. Without `onSelect` it is read only (no buttons). `look="quiet"` is the slim path of a detail page: 28 px segments 4 px apart, the current stage alone in the medium weight with a dark dot, the passed ones regular with their colour as the dot, the ones to come faint in every part.

| Prop     | Type                         | Default   | Req | Description                             |
| -------- | ---------------------------- | --------- | --- | --------------------------------------- |
| stages   | `{ label: string; color }[]` | —         | ✓   |                                         |
| current  | number                       | —         | ✓   | Index of the current stage              |
| onSelect | `(index: number) => void`    |           |     | Makes every segment a button            |
| look     | `"default" \| "quiet"`       | `default` |     | `quiet`: the slim path of a detail page |

### KanbanBoard

Columns of cards that move between them: the stages of a pipeline. Each column has a head (the count of its cards, the name, a caption chip), optional totals under it, and a list that scrolls inside the column while the board scrolls sideways. A card is picked up by mouse or a long press and dropped on a column. It brings its own `DragDropProvider` unless it is inside one, and scopes its drag ids to the board, so two boards in one provider do not collide. No horizontal auto-scroll while dragging yet.

| Prop        | Type                                                                                                          | Default | Req | Description                                                                                                                                                                                                                                                         |
| ----------- | ------------------------------------------------------------------------------------------------------------- | ------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| columns     | `{ key: string; title: string; caption?: string; figures?: { label; value; emphasis? }[]; color?; empty? }[]` | —       | ✓   | `figures` are pre-formatted totals, labels in capitals, the value of one with `emphasis` in the primary colour; `color` (a `#RRGGBB` string or a theme colour token) tints the head, `secondary` by default; `empty` is drawn in the list of a column with no cards |
| items       | T[]                                                                                                           | —       | ✓   |                                                                                                                                                                                                                                                                     |
| columnOf    | `(item) => string`                                                                                            | —       | ✓   | The `key` of the item's column; an item in no column is not drawn                                                                                                                                                                                                   |
| renderCard  | `(item) => ReactNode`                                                                                         | —       | ✓   | The card; a `Card` or a `Paper`. A press on it still reaches its own `onClick`                                                                                                                                                                                      |
| onMove      | `(item, column, index) => void`                                                                               | —       | ✓   | A card was dropped on `column`; `index` is where it lands among that column's cards with the dragged one taken out. Not called for a drop that leaves it where it is                                                                                                |
| itemKey     | `(item, index) => string \| number`                                                                           | index   |     | The item's identity for the drag; without it the index in `items`, so keep the order stable while a card is held                                                                                                                                                    |
| columnWidth | number                                                                                                        | `288`   |     | Px                                                                                                                                                                                                                                                                  |
| headVariant | `"tonal" \| "solid"`                                                                                          | `tonal` |     | `tonal` is the soft tint of the column colour; `solid` the colour itself with the text that reads on it (a heat scale over the stages)                                                                                                                              |

```tsx
<KanbanBoard
  columns={stages.map((s) => ({
    key: s.id,
    title: s.name,
    caption: `${s.probability}%`,
    color: s.color,
    figures: [{ label: "Value", value: money(total(s)) }],
  }))}
  items={deals}
  columnOf={(deal) => deal.stage}
  itemKey={(deal) => deal.id}
  renderCard={(deal) => <DealCard deal={deal} />}
  onMove={(deal, stage, index) => setDeals(moveDeal(deals, deal, stage, index))}
/>
```

### TreeGrid

A `DataGrid` whose rows nest: each level is indented in the first column, which also carries the chevron that folds the rows under it; the other columns keep their widths all the way down, so a parent's figures and its children's line up (a forecast by company, branch, team, person). The rows unfolded are the caller's. A cell after the first can be selected. Sorting, paging and the rest of `DataGrid` are not passed through.

| Prop                                  | Type                                                  | Default  | Req | Description                                                                                                    |
| ------------------------------------- | ----------------------------------------------------- | -------- | --- | -------------------------------------------------------------------------------------------------------------- |
| rows                                  | T[]                                                   | —        | ✓   | The roots                                                                                                      |
| columns                               | `ColumnDefinition[]`                                  | —        | ✓   | As `DataGrid`'s; the first one carries the tree. `renderCell(value, row, index)` gets the row itself           |
| getChildren                           | `(row) => T[] \| undefined`                           | —        | ✓   | The rows under a row; none or an empty list makes it a leaf (no chevron)                                       |
| expanded / onExpandedChange           | `Key[]` / `(keys) => void`                            | —        | ✓   | The unfolded rows, by key                                                                                      |
| getKey                                | `(row) => Key`                                        | `row.id` |     | A row's identity                                                                                               |
| selectedCell / onSelectCell           | `{ row: Key; column: string }` / `(cell) => void`     |          |     | `onSelectCell` makes the cells after the first pressable; the selected one is drawn in the secondary container |
| indent                                | number                                                | `24`     |     | Px per level                                                                                                   |
| columns[].selectable                  | boolean                                               | `true`   |     | `false`: the column's cells are plain content, not buttons                                                     |
| chevronOnLeaves                       | boolean                                               | `false`  |     | A closed chevron, not pressable, on a leaf too                                                                 |
| cellPadding                           | number                                                | `8`      |     | Px each side of a selectable cell; given, the cell spans its weighted column                                   |
| density / height / footerRow          | as `DataGrid`                                         |          |     | `footerRow`: the totals, under the rows, laid out with `DataGridRowCells`                                      |
| variant / compactHeader / headerStyle | as `DataGrid`                                         |          |     | `plain` for a grid that is a card's content; a 32 px header; a style for the header row                        |
| rowStyle                              | `ViewStyle \| (row, depth) => ViewStyle \| undefined` |          |     | One style for every row, or a function of the row and its depth (a tint on the root)                           |

```tsx
<TreeGrid
  rows={scopes}
  columns={[
    { id: "name", label: "Scope", flex: 2 },
    {
      id: "q4",
      label: "Q4",
      align: "right",
      renderCell: (_v, scope) => <Forecast value={scope.q4} />,
    },
  ]}
  getChildren={(scope) => scope.children}
  expanded={open}
  onExpandedChange={setOpen}
  selectedCell={cell}
  onSelectCell={setCell}
/>
```

### ActivityFeed

The activities of a record: a disc with the type's icon (tinted by `color`), the title with its chips, when and who at the right, the subject, the body cut to two lines with a quote bar, and chips for the outcome and the stage move (`from → to`). With `tree` the items read as a chain of cause and effect: depth-first order (a child right after its parent), indented by `depth`, joined with elbow lines that carry on to later siblings and past ancestors, and a «because» chip by the title. It does not scroll: put it in a scroll area.

| Prop     | Type                                                                                                                                                                                                                                                  | Default   | Req | Description                                                                                                                                                                                                                         |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| items    | `{ key?, icon, color, title, meta?, when, who, subject?, body?, outcome?, move?: { from; to }, depth?, because? }[]`; `meta` and `outcome` are a string, or `{ label, tone }` with a colour role that tints the chip (a pending outcome in `warning`) | —         | ✓   | `when` is pre-formatted; `depth` and `because` count only with `tree`                                                                                                                                                               |
| tree     | boolean                                                                                                                                                                                                                                               | `false`   |     | Indent, elbow lines and the «because» chip                                                                                                                                                                                          |
| density  | `"regular" \| "compact"`                                                                                                                                                                                                                              | `regular` |     | `compact`: a 28 px disc, the subject and the text in `bodySmall`, every chip a 16 px tag pill with no vertical margin and a regular `bodySmall` label                                                                               |
| chipTone | `ColorRole`                                                                                                                                                                                                                                           |           |     | The tone of the chips given as plain text (`meta`, `outcome`) and of the «because» chip (`"neutral"` for a flat grey tag). Left out: the secondary look, and the primary tint for «because». `{ label, tone }` chips keep their own |
| gutter   | number                                                                                                                                                                                                                                                | `0`       |     | Horizontal padding inside each row, so the dividers still run edge to edge (padding on the feed would inset them)                                                                                                                   |
| onPress  | `(index) => void`                                                                                                                                                                                                                                     |           |     | Makes the items pressable                                                                                                                                                                                                           |

```tsx
<ActivityFeed
  tree
  items={activities.map((a) => ({
    icon: a.icon,
    color: a.system ? "outline" : "primary",
    title: a.title,
    when: formatDate(a.at),
    who: a.who,
    body: a.note,
    because: a.parent ? a.reason : undefined,
    depth: a.depth,
  }))}
/>
```

### DayTimeline

A schedule in three layouts. `list`: one day's events as rows, as in a phone agenda. `grid`: a column per day of `days` on a grid of hours, overlapping events side by side, as in a desktop calendar's day and week views; each day's heading shows the weekday, the date (with `now`, today's in a disc of the primary colour) and, with `labels.events`, how many events the day has; `now` draws a red line across today's column at the current time. `month`: the weeks of `month`, a few events per day and «+N» for the rest. With `onEventChange` the grid's and the month's events can be dragged to another time or day, and with `resizable` a handle at the foot of a grid event drags its end. `look="calendar"` draws the grid and the month as a desktop calendar's: see the `look` row.

| Prop           | Type                                                                                               | Default             | Req | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| -------------- | -------------------------------------------------------------------------------------------------- | ------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| events         | `{ id, title, start, end, overline?, note?, detail?, color?, canceled?, completed?, editable? }[]` |                     | ✓   | In any order; the grid and the month place each event on the day it starts. `color` is a `#RRGGBB`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| layout         | `"list" \| "grid" \| "month"`                                                                      | `"list"`            |     | How the events are laid out                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| look           | `"default" \| "calendar"`                                                                          | `"default"`         |     | `calendar`: grid with a 64 dp hour column, each label (the closing hour's too) centred on its line, no half-hour lines, 8 dp above the first hour and 40 under the last; headings with the weekday in spaced capitals over the date in a disc and the count (`outline` for a free day); today's column untinted; cards inset 3 dp, text centred, a `detail` second line, the title in bold, a real dot for a completed event, at least 24 dp tall, its tint the event's colour at 12% and its text that colour shaded by a fifth (light scheme). Month: days that share the height, a round disc for today, the weekend tinted, 11 dp one-line events and a quiet «+N» |
| days           | `Date[]`                                                                                           | today               |     | The grid's columns, in the order given                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| month          | `Date`                                                                                             | today               |     | Any day of the month the month layout shows                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| weekDays       | `number[]`                                                                                         | all seven           |     | The month's weekdays as `getDay()` numbers, from the first day of the week                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| startHour      | number                                                                                             | `8`                 |     | The grid's first hour                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| endHour        | number                                                                                             | `20`                |     | The hour the grid ends at                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| hourHeight     | number                                                                                             | `48`                |     | Height of an hour in the grid, in dp                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| step           | number                                                                                             | `30`                |     | Minutes a press, a move or a resize snaps to                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| maxPerDay      | number                                                                                             | `3`                 |     | The month's events per day before «+N»                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| now            | `Date`                                                                                             |                     |     | Grid: a red line across the column of that day at that time, that day is today and its date is in a disc. None without it. In the month, `look="calendar"` only: that day is today                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| locale         | string                                                                                             | the device's        |     | Weekday names and first day of the week                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| firstDayOfWeek | number                                                                                             | the locale's        |     | 0 = Sunday … 6 = Saturday                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| onEventPress   | `(event) => void`                                                                                  |                     |     | Makes each card a button                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| onEventChange  | `(event, { start, end }) => void`                                                                  |                     |     | Makes events draggable; update `events` here                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| resizable      | boolean                                                                                            | `false`             |     | With `onEventChange`, a handle drags a grid event's end                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| onSlotPress    | `(start: Date) => void`                                                                            |                     |     | A press on an empty part of the grid (time snapped to `step`) or of a month's day                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| onDayPress     | `(day: Date) => void`                                                                              |                     |     | A press on a day's heading in the grid or its number in the month                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| loading        | boolean                                                                                            | `false`             |     | A list skeleton in place of the events                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| emptyState     | `EmptyStateProps`                                                                                  | «Nothing scheduled» |     | Shown when there are no events                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| labels         | `{ canceled?, completed?, more?(count), resize?, events?(count) }`                                 | English             |     | Words for another language; `events` is the line under each grid day's heading («4 eventi»), none without it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |

```tsx
<DayTimeline
  layout="grid"
  days={week}
  events={appointments}
  now={now}
  locale="it-IT"
  startHour={8}
  endHour={19}
  labels={{ events: (n) => `${n} eventi` }}
  onEventPress={openAppointment}
  onSlotPress={newAppointmentAt}
/>
```

### StateMatrix

A grid of rows by columns whose cells are in one of a few states: the permissions of each role, the consents of a person by channel and purpose. The header stays while the rows scroll (give it a `height`), rows can be groups that fold, a cell can be locked (a lock replaces its state and it takes no press), columns can be dimmed, a row warned or muted, and the states can be drawn as a legend. It draws no wording of its own: state names, the legend and every label are props. Cells are named `"row, column: state"` for a screen reader (text labels only; a node label falls back to its key).

| Prop                        | Type                                                          | Default     | Req | Description                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| --------------------------- | ------------------------------------------------------------- | ----------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| rows                        | `{ key, label, caption?, trailing?, emphasis?, children? }[]` | —           | ✓   | `children` makes the row a group (a header that folds them); `emphasis`: `"warning"` tints the row, `"muted"` dims it                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| columns                     | `{ key, label, caption? }[]`                                  | —           | ✓   | `caption` is a second, smaller line                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  |
| states                      | `{ key, color, icon?, label }[]`                              | —           | ✓   | `color` is a theme colour token or a colour string                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| value                       | `(rowKey, columnKey) => stateKey \| null \| undefined`        | —           | ✓   | A key that is none of the states draws an empty cell                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| onCell                      | `(rowKey, columnKey) => void`                                 |             |     | Makes the cells pressable                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| locked                      | `(rowKey, columnKey) => boolean`                              |             |     |                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| inert                       | `(rowKey, columnKey) => boolean`                              |             |     | A cell drawn as it is but not pressable and without a lock: the cells of an obsolete row                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| detail                      | `(rowKey, columnKey) => ReactNode`                            |             |     | A line under the icon: a date                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| dimColumns                  | string[]                                                      |             |     | Column keys drawn dimmed                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             |
| legend / lockedLabel        | `"top" \| "bottom"` / string                                  |             |     | A key built from `states`, and the lock's name when `lockedLabel` is given                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| keyHeader / keyWidth        | ReactNode / DimensionValue                                    | — / `"32%"` |     | The corner over the key column and its width                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| variant                     | `"default" \| "soft" \| "compact"`                            | `default`   |     | `compact` is a dense page grid: 30 px cells with a 6 px corner and 12 px between them, each filled with 14% of its state's colour (or the state's `fill`) and the icon in the state's own colour, a hairline under every row and a 2 px rule at the start of its key, column names in the medium label, group headers in small spaced capitals with room above, a warned row lightly tinted, the legend's swatches bare. `soft` is a roomy grid for a dialog: no line under the header, column names in small spaced capitals over a caption in `outline` in the regular weight, 40 px cells with a 12 px corner and 8 px between them, each filled with 14% of its state's colour (or the state's `fill`, as given), the icon in the state's own colour and the detail in `outline` |
| expanded / onExpandedChange | `string[]` / `(keys) => void`                                 |             |     | The groups unfolded. Left out, the matrix keeps them, all unfolded to start with                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| height                      | DimensionValue                                                |             |     | Fixed height: the header stays and the rows scroll                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |

`StateMatrixLegend` is the key on its own, for a place the matrix's `legend` does not reach (the foot of a dialog beside its button): props `states`, `lockedLabel` (the lock is in the key only with it), `variant` (`soft` sets each state as its bare icon in the state's colour and a small label; `compact` as a bare square in its 14% tint), `style`, `testID`.

```tsx
<StateMatrix
  height={560}
  keyHeader={t("permission")}
  rows={groups}
  columns={roles}
  states={[
    { key: "allow", color: "success", icon: "check", label: t("allowed") },
    { key: "deny", color: "error", icon: "minus", label: t("denied") },
    { key: "none", color: "outline", label: t("noRule") },
  ]}
  value={(permission, role) => grants[permission]?.[role] ?? "none"}
  onCell={cycle}
  legend="top"
/>
```

### RecordCompare

Two versions of a record side by side, field by field, with the choice of which one a field keeps: the merge of two duplicate customers. The fields that differ come first, each with a picker between its two values (a value is also pressable); a missing value reads `emptyLabel`. The fields whose values are the same are folded under a line that opens them, then drawn dimmed with `identicalMark` between. The caller keeps the choices; every word is a prop. It does not scroll.

| Prop                                   | Type                                              | Default          | Req | Description                                                                                                                                       |
| -------------------------------------- | ------------------------------------------------- | ---------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| a / b                                  | `Record<string, unknown>`                         | —                | ✓   | The records, read by `field.key`                                                                                                                  |
| fields                                 | `{ key, label, format?: (value) => ReactNode }[]` | —                | ✓   | Without `format` a value is drawn as text; format dates and amounts here                                                                          |
| side                                   | `(fieldKey) => "a" \| "b"`                        | —                | ✓   | The side a field keeps                                                                                                                            |
| onPick                                 | `(fieldKey, side) => void`                        | —                | ✓   |                                                                                                                                                   |
| showIdentical                          | boolean                                           | —                | ✓   | Whether the identical fields are drawn                                                                                                            |
| onShowIdenticalChange / identicalLabel | `(show) => void` / string                         |                  |     | Both make the folding line; its text is the label («3 identical fields»)                                                                          |
| identicalMark                          | string                                            |                  |     | Between the two values of an identical field                                                                                                      |
| emptyLabel                             | string                                            | —                | ✓   | Drawn for a value that is `null`, `undefined` or `""`                                                                                             |
| look                                   | `"outlined" \| "banded"`                          | `outlined`       |     | `banded`: the whole line is tinted and set off by a rule, the value kept is on the surface in a heavy outline, the other struck through and faint |
| columns                                | `{ label?, picker?, gap?, inset? }`               | 160 / 72 / 8 / 0 |     | The widths of a line in px: its label, the picker between the values, the gap, and the room at the sides (also the folding line's)                |

```tsx
<RecordCompare
  a={first}
  b={second}
  fields={fields}
  side={(field) => keep[field] ?? "a"}
  onPick={(field, side) => setKeep({ ...keep, [field]: side })}
  showIdentical={showSame}
  onShowIdenticalChange={setShowSame}
  identicalLabel={t("identicalFields", { count })}
  emptyLabel={t("empty")}
/>
```

### RepeatableRows

A list of form rows the user adds to and takes from: the threshold bands of a score factor, the phone numbers of a contact. It owns no data: the rows are the caller's, `renderRow` draws the fields of one, a dashed button adds, an icon button beside each row removes.

| Prop        | Type                               | Default   | Req | Description                                                        |
| ----------- | ---------------------------------- | --------- | --- | ------------------------------------------------------------------ |
| rows        | T[]                                | —         | ✓   |                                                                    |
| renderRow   | `(row, index) => ReactNode`        | —         | ✓   | The fields; the remove button is added beside them                 |
| onAdd       | `() => void`                       | —         | ✓   |                                                                    |
| onRemove    | `(index) => void`                  | —         | ✓   |                                                                    |
| addLabel    | string                             | —         | ✓   | The add button's label                                             |
| removeLabel | string                             | —         | ✓   | The remove buttons' accessible name and tooltip                    |
| rowKey      | `(row, index) => string \| number` | index     |     | Without it the fields' own state follows the position, not the row |
| minRows     | number                             | `0`       |     | At or below this count the remove buttons are disabled             |
| removable   | `(row, index) => boolean`          | every row |     | A row for which it returns `false` has no remove button            |

```tsx
<RepeatableRows
  rows={bands}
  rowKey={(band) => band.id}
  renderRow={(band, i) => (
    <HStack spacing="s">
      <NumberField
        label={t("from")}
        value={band.from}
        onChange={(v) => edit(i, { from: v })}
      />
      <NumberField
        label={t("points")}
        value={band.points}
        onChange={(v) => edit(i, { points: v })}
      />
    </HStack>
  )}
  onAdd={addBand}
  onRemove={removeBand}
  addLabel={t("addBand")}
  removeLabel={t("removeBand")}
/>
```

### MessageView

A received message, read: the sender's `Avatar`, the subject, who it is from and when, the text, its attachments as chips and the replies already sent as a thread (a primary rule on the left) under it. `banner` goes between the header and the text (what the CRM did with the message), `children` after the replies (a composer opened in place). The text scrolls inside.

| Prop        | Type                               | Default | Req | Description                                                                        |
| ----------- | ---------------------------------- | ------- | --- | ---------------------------------------------------------------------------------- |
| from        | string                             | —       | ✓   | The sender's name                                                                  |
| address     | string                             |         |     | After the name                                                                     |
| when        | string                             | —       | ✓   | Written as the caller wants it                                                     |
| subject     | string                             | —       | ✓   |                                                                                    |
| body        | `string \| string[]`               | —       | ✓   | An array is a paragraph each                                                       |
| mutedLast   | boolean                            | `false` |     | The last paragraph in the muted colour: the closing and the signature              |
| avatarName  | string                             |         |     | What the avatar takes its initials from when `from` is not the right text for them |
| attachments | `{ name, size?, onClick? }[]`      |         |     |                                                                                    |
| replies     | `{ who, when, body, trailing? }[]` |         |     | `trailing`: a chip or an action                                                    |
| banner      | ReactNode                          |         |     |                                                                                    |

```tsx
<MessageView
  from="Giulia Bertani"
  address="g@x.it"
  when="oggi 10:14"
  subject={subject}
  body={paragraphs}
  attachments={[{ name: "capitolato.pdf", size: "2,4 MB" }]}
  replies={replies}
/>
```

### DevicePreview

A frame to look at a message in before it is sent. `phone`: a handset whose screen holds the text as a bubble on the right, under `title` (a string child is drawn in the bubble's type). `desktop`: a window with its three dots and `title` (the subject) in the title bar, over the page, any node, which scrolls. It draws no content of its own.

| Prop      | Type                   | Default               | Req | Description                                                                                                                                                                                                                 |
| --------- | ---------------------- | --------------------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| kind      | `"phone" \| "desktop"` | —                     | ✓   |                                                                                                                                                                                                                             |
| children  | ReactNode              | —                     | ✓   | The bubble's text, or the page                                                                                                                                                                                              |
| title     | string                 |                       |     | The bubble's heading, or the window's                                                                                                                                                                                       |
| height    | number                 | 480 phone, 400 window |     |                                                                                                                                                                                                                             |
| size      | `"default" \| "large"` | `default`             |     | `large`: the device as the pane's own: white and raised, rounded at 73 px (a handset cut by the lower edge of its pane), larger type, the window's page at most 600 px wide; it takes the width and height its parent gives |
| titleIcon | glyph                  |                       |     | A glyph before the window's `title`, with `size="large"`                                                                                                                                                                    |

```tsx
<DevicePreview kind="phone" title={t("preview")}>{body}</DevicePreview>
<DevicePreview kind="desktop" title={subject}><EmailBlockRenderer blocks={blocks} /></DevicePreview>
```

### EmailBlockRenderer

The structure of an email or a landing page, drawn: `img` (a placeholder that names it by `alt`, or the `source`), `title`, `paragraph` (a `{Entity.Key}` in it is a pill with its label from `tokens`), `button` and `container` (a bordered box with a `title`, a `content` and a `button`). An array in `blocks` is a row of blocks side by side; a row of buttons stays a row of buttons.

| Prop   | Type                             | Default | Req | Description                                                                                                                                                                                                                     |
| ------ | -------------------------------- | ------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| blocks | `(EmailBlock \| EmailBlock[])[]` | —       | ✓   | Top to bottom                                                                                                                                                                                                                   |
| tokens | `{ key, label }[]`               | `[]`    |     | The pills' labels; an unknown key is as it is                                                                                                                                                                                   |
| look   | `"card" \| "page"`               | `card`  |     | `page`: laid out as a mail client does: rows with 4% of the width round them, a title at 32, text at 16 on a 1.7 line, buttons as pills, a container as a plain column, pictures at 1.5, a variable as a grey pill with a cross |

```tsx
<EmailBlockRenderer
  tokens={tokens}
  blocks={[
    { type: "img", alt: "Intestazione" },
    { type: "title", content: "Listino 2027" },
    { type: "paragraph", content: "Gentile {Cliente.Referente}, …" },
    [
      { type: "button", text: "Scarica" },
      { type: "button", text: "Preventivo" },
    ],
  ]}
/>
```

### FlowCanvas

A flow as a tree, top to bottom: a vertical trunk of step cards with a «+» between each pair, and a fork wherever a step has two or more links out, each branch under its label. A branch that stops on a step that is not `terminal` carries `endLabel` («no exit») and a «+» to add one. `renderNode` draws what is inside a card; the card, its press, the primary border of the `selected` one and the error border of an `invalid` one are the canvas's. It owns no data and is as wide as its widest fork: put it in a scroll view.

| Prop        | Type                                     | Default     | Req | Description                                                                                                                                                                         |
| ----------- | ---------------------------------------- | ----------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| nodes       | `{ id, invalid?, terminal? }[]`          | —           | ✓   | Any other field goes to `renderNode`                                                                                                                                                |
| edges       | `{ from, to, label? }[]`                 | —           | ✓   | A step is drawn once; the roots are the steps nothing leads to                                                                                                                      |
| renderNode  | `(node, { selected }) => ReactNode`      | —           | ✓   |                                                                                                                                                                                     |
| onInsert    | `({ from, to: string \| null }) => void` | —           | ✓   | A step goes after `from`, before `to`; `null` is the end of a branch                                                                                                                |
| selected    | `string \| null`                         | `null`      |     | The chosen step's `id`                                                                                                                                                              |
| onSelect    | `(id: string) => void`                   | —           | ✓   |                                                                                                                                                                                     |
| insertLabel | string                                   | —           | ✓   | The «+» buttons' accessible name                                                                                                                                                    |
| endLabel    | string                                   | —           | ✓   | «Nessuna uscita»                                                                                                                                                                    |
| nodeWidth   | number                                   | `320`       |     | Card width                                                                                                                                                                          |
| look        | `"default" \| "compact"`                 | `"default"` |     | `"compact"`: 10 px connectors, a 20 px «+», cards on the surface colour with a hairline and 10/12 padding, a bracket joining the legs of a fork, no line after the «+» ending a leg |
| fill        | boolean                                  | `false`     |     | The canvas takes the width it is given and the legs of a fork share it in equal parts, nested forks included, instead of each being as wide as its card                             |
| legGap      | number                                   | `spacing.l` |     | The space between the legs of a fork                                                                                                                                                |

```tsx
<FlowCanvas
  nodes={steps}
  edges={links}
  selected={id}
  onSelect={setId}
  renderNode={(step) => (
    <ListItem primaryText={step.title} secondaryText={step.detail} />
  )}
  onInsert={({ from, to }) => openPicker(from, to)}
  insertLabel={t("addStep")}
  endLabel={t("noExit")}
/>
```

### CaptionValue

A caption and its value, stacked or in a row: the read-only pair a detail screen is made of
("Phone +39 06 1234"). An empty value shows `fallback` instead of leaving a hole.

| Prop                            | Type                                              | Default                          | Req | Description                                                                                                                |
| ------------------------------- | ------------------------------------------------- | -------------------------------- | --- | -------------------------------------------------------------------------------------------------------------------------- |
| caption                         | ReactNode                                         |                                  |     | The label: text, or any node                                                                                               |
| value                           | ReactNode                                         |                                  |     | Text and numbers are drawn in the theme's type; any other node as given                                                    |
| direction                       | `"column" \| "row"`                               | `column`                         |     | Caption over the value, or side by side                                                                                    |
| reverse                         | boolean                                           | `false`                          |     | Puts the value before the caption                                                                                          |
| fallback                        | ReactNode                                         | `N/A`                            |     | Drawn when `value` is empty (`null`, `undefined`, `""` or `false`; `0` is a value)                                         |
| omitCaption                     | boolean                                           | `false`                          |     | Draws no caption at all                                                                                                    |
| captionColor / valueColor       | theme colour token \| colour string               | `onSurfaceVariant` / `onSurface` |     |                                                                                                                            |
| textAlign                       | TextStyle["textAlign"]                            |                                  |     |                                                                                                                            |
| gap                             | number                                            | `4`                              |     | Space between the caption and the value, in px                                                                             |
| numberOfLines                   | number                                            | `1`                              |     | Lines the value may use before it is cut with an ellipsis; `0` is no limit                                                 |
| width / height / flex / padding | DimensionValue / DimensionValue / number / number |                                  |     | Size of the pair, its flex in the parent and the padding around it                                                         |
| enableCopy                      | boolean                                           | `false`                          |     | A small copy button (a `Clipboard`) after a text or number value; on native only shown with a `copy` writer or an `onCopy` |
| onCopy                          | (value: string) => void                           |                                  |     | Called with the value as text after it was copied; without a `copy` it is, on native, where the app does the copying       |
| copy                            | `ClipboardWriter`                                 |                                  |     | Writes the value: `expo-clipboard`'s `setStringAsync` on native; on web it defaults to the browser's clipboard             |
| showTooltip                     | boolean                                           | `false`                          |     | Wraps a text or number value in a `Tooltip` with the value in full, for when `numberOfLines` cuts it                       |
| captionStyle / valueStyle       | TextStyle                                         |                                  |     |                                                                                                                            |
| style                           | ViewStyle                                         |                                  |     | For anything the props above do not cover                                                                                  |
| testID                          | string                                            |                                  |     |                                                                                                                            |

The copy button is the library's `Clipboard`: it copies through `copy` (the browser's clipboard on web
by default), shows a check for a moment once the value is copied and announces "Copied". A node value
has nothing to copy, so it gets no button.

### Image

`react-native`'s Image plus a loading placeholder, a fallback for broken sources, and
token-driven corner radius.

| Prop             | Type                | Default                | Req | Description                                                |
| ---------------- | ------------------- | ---------------------- | --- | ---------------------------------------------------------- |
| source           | ImageSourcePropType | —                      | ✓   |                                                            |
| alt              | string              | —                      | ✓   | Required — a nameless image is invisible to screen readers |
| fallbackSource   | ImageSourcePropType |                        |     | Swapped in on load failure                                 |
| fallbackIcon     | icon                | `image-broken-variant` |     | Used when there is no `fallbackSource`                     |
| width / height   | DimensionValue      | `100%` / —             |     |                                                            |
| ratio            | number              |                        |     | Width ÷ height; use instead of `height` for fluid layouts  |
| radius           | shape key \| number | `0`                    |     |                                                            |
| resizeMode       | ImageResizeMode     | `cover`                |     |                                                            |
| showLoader       | boolean             | `true`                 |     | Skeleton until resolved                                    |
| onLoad / onError | () => void          |                        |     |                                                            |

### IFrame

A page embedded in the screen. On the web it is a real `<iframe>`. iOS and Android have no
equivalent in React Native itself (that is `react-native-webview`, which this library does not
depend on), so there it draws `fallback`: a notice that embedded pages are not available.

| Prop           | Type                    | Default           | Req | Description                                                                                                  |
| -------------- | ----------------------- | ----------------- | --- | ------------------------------------------------------------------------------------------------------------ |
| src            | string                  | —                 | ✓   | The address of the page to embed                                                                             |
| title          | string                  | —                 | ✓   | The frame's accessible name: what the embedded page is                                                       |
| width          | DimensionValue          | `100%`            |     |                                                                                                              |
| height         | DimensionValue          | `300`             |     |                                                                                                              |
| style          | ViewStyle               |                   |     | The box the frame fills: radius, border, margin, flex                                                        |
| allow          | string                  |                   |     | The `allow` attribute: features the page may use (`"fullscreen; clipboard-write"`)                           |
| sandbox        | string                  |                   |     | The `sandbox` attribute. `""` applies every restriction; tokens lift the ones named. Left out: not sandboxed |
| referrerPolicy | `referrerpolicy` values |                   |     | The `referrerpolicy` attribute                                                                               |
| loading        | `"lazy" \| "eager"`     | `lazy`            |     | `lazy` loads the page when the frame comes near the viewport                                                 |
| onLoad         | () => void              |                   |     | The page has loaded                                                                                          |
| onError        | () => void              |                   |     | The frame reports an error loading; browsers rarely do for a page that fails to load                         |
| fallback       | ReactNode               | icon and a notice |     | Drawn on iOS and Android instead of the page                                                                 |
| testID         | string                  |                   |     |                                                                                                              |

```tsx
<IFrame
  src="https://example.com/report"
  title="Quarterly report"
  height={480}
/>
```

### CodeBlock / HighlightedCode

`CodeBlock` is a snippet with syntax colours and a copy button, in a bordered block: the text is
selectable, long lines scroll sideways unless `wrap`, and the colours are theme roles, so they follow
the palette and the scheme. `HighlightedCode` is just the coloured runs in one `Text`, with no chrome:
what `CodeBlock` draws, and what a live editor draws under its text field.

`CodeBlock`:

| Prop               | Type                                                           | Default                         | Req | Description                                                                                                                                                                              |
| ------------------ | -------------------------------------------------------------- | ------------------------------- | --- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| code               | string                                                         | —                               | ✓   | The source to show; Windows line endings are normalised, and one trailing newline is the end of the last line, not an empty one                                                          |
| language           | `"tsx" \| "jsx" \| "ts" \| "js" \| "json" \| "bash" \| "text"` | `tsx`                           |     | What it is written in, for the colours; `text` is drawn plain                                                                                                                            |
| title              | string                                                         | the language's name             |     | Shown in the header above the snippet: a file name, or what it is for. Without one the header reads the language's name in capitals, and is left out when there is no copy button either |
| showLineNumbers    | boolean                                                        | `false`                         |     | Numbers the lines, in a gutter that is not selected with the code and is kept from screen readers                                                                                        |
| copyable           | boolean                                                        | `true`                          |     | A copy button in the header. On web it works as is; on native it is drawn only with a `copy` writer or an `onCopy`                                                                       |
| wrap               | boolean                                                        | `false`                         |     | Wraps long lines instead of scrolling the block sideways                                                                                                                                 |
| maxHeight          | DimensionValue                                                 |                                 |     | Height of the body before it scrolls vertically. Left out, it grows with the code                                                                                                        |
| highlightLines     | number[]                                                       |                                 |     | Lines to mark with a band and an accent edge, counted from 1                                                                                                                             |
| onCopy             | (code) => void                                                 |                                 |     | Called with the code after the copy button copied it                                                                                                                                     |
| copy               | `ClipboardWriter`                                              |                                 |     | Writes the copied text: `expo-clipboard`'s `setStringAsync` on native; on web it defaults to the browser's clipboard                                                                     |
| accessibilityLabel | string                                                         | title, else `"{LANGUAGE} code"` |     | Read by screen readers as the name of the block (a `group`)                                                                                                                              |
| style              | ViewStyle                                                      |                                 |     |                                                                                                                                                                                          |
| testID             | string                                                         |                                 |     | With line numbers or marked lines, each line gets `${testID}-line-${n}`                                                                                                                  |

`HighlightedCode`:

| Prop       | Type           | Default | Req | Description                                                                                                   |
| ---------- | -------------- | ------- | --- | ------------------------------------------------------------------------------------------------------------- |
| code       | string         | —       | ✓   | The source to colour                                                                                          |
| language   | `CodeLanguage` | `tsx`   |     | As on `CodeBlock`                                                                                             |
| selectable | boolean        |         |     | Lets the reader select the text                                                                               |
| decorative | boolean        |         |     | Hides the text from assistive technology, for a copy that only decorates (a field's own text is read instead) |
| style      | TextStyle      |         |     | Merged after the code type: padding, font size                                                                |
| testID     | string         |         |     |                                                                                                               |

`CODE_FONT_FAMILY` is the monospace family both draw in: set a text field laid over `HighlightedCode`
to the same one, so the two line up.

**`highlight(code, language = "tsx")`** is the tokenizer behind them, exported for your own renderer. It
returns `CodeToken[]`, runs of `{ text, kind? }`, where `kind` is a `CodeTokenKind`: `comment`,
`string`, `keyword`, `tag`, `attribute`, `type` or `number` (no `kind` is plain). It is lossless (the
runs' text joins back into `code`) and a regex tokenizer, not a parser: it knows comments, strings,
numbers and, per language, keywords, JSX tags and attributes and PascalCase names (`tsx`, `jsx`, `ts`,
`js`), keys (`json`), commands, flags and variables (`bash`), which is what makes a sample readable,
and leaves everything else plain.

```tsx
<CodeBlock
  title="App.tsx"
  code={source}
  showLineNumbers
  highlightLines={[3, 4]}
/>
<CodeBlock language="bash" code="npm install @its/glowup-ui" copy={setStringAsync} />
```

### QrCode

Draws any text (a URL, a Wi-Fi string, a vCard) as a QR code with the library's own encoder: ISO/IEC
18004, versions 1 to 40, levels L to H, and the numeric, alphanumeric and byte (UTF-8) modes, packed in
the narrowest that holds the text. There is no QR dependency and no network, and the code is the same on
iOS, Android and web; it is drawn as one `react-native-svg` path (the peer `CircularProgress` already
uses).

| Prop               | Type                                | Default                                 | Req | Description                                                                                                                                                                                |
| ------------------ | ----------------------------------- | --------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| value              | string                              | —                                       | ✓   | What the code says. The most a code holds is 2953 bytes at level `L`; past that nothing is drawn and `onError` is called                                                                   |
| size               | number                              | `160`                                   |     | Side of the whole code, quiet zone included, in px                                                                                                                                         |
| level              | `"L" \| "M" \| "Q" \| "H"`          | `M`                                     |     | How much damage the code survives, and so how big it grows: about 7%, 15%, 25% or 30% of it can be lost. A `logo` raises it to `H` whatever this says                                      |
| quietZone          | number                              | `4`                                     |     | The empty margin around the modules, in modules. Scanners need it to find the code; the standard asks for 4                                                                                |
| color              | theme colour token \| colour string | `onSurface`, `inverseOnSurface` in dark |     | The modules. Scanners read dark modules on a light background, so the default keeps them dark on light in both modes                                                                       |
| backgroundColor    | theme colour token \| colour string | `surface`, `inverseSurface` in dark     |     | The background                                                                                                                                                                             |
| logo               | glyph name \| ReactNode             |                                         |     | A mark over the middle of the code (a glyph name, or any node such as an `Image`), centred in a box a fifth of the code wide. The modules under it are lost, so the level is raised to `H` |
| accessibilityLabel | string                              | `QR code`                               |     | What a screen reader says about the code (an `image`). The value is not read out by default: it may be a secret                                                                            |
| onError            | (error) => void                     |                                         |     | Called, once per failing value, when `value` does not fit in a code; the box is then drawn empty, with a "QR code unavailable" label                                                       |
| style              | ViewStyle                           |                                         |     |                                                                                                                                                                                            |
| testID             | string                              |                                         |     | The logo box gets `${testID}-logo`                                                                                                                                                         |

```tsx
<QrCode value="https://example.com/invite/9f3a" size={200} />
<QrCode value={wifi} level="Q" logo="wifi" />
```

---

## 6. Feedback & Overlays

### Snackbar

A transient message, animated in and out; bottom centre by default. It comes in with `medium1` and
leaves with `short4` (Motion tokens, §1.8), and appears and disappears at once under reduced motion.
Its radius, padding and web shadow are `theme.components.snackbar` (§1.4); the colours stay the roles below.

| Prop      | Type                                                                                              | Default         | Req | Description                                                                                                  |
| --------- | ------------------------------------------------------------------------------------------------- | --------------- | --- | ------------------------------------------------------------------------------------------------------------ |
| visible   | boolean                                                                                           | —               | ✓   |                                                                                                              |
| message   | string                                                                                            | —               | ✓   |                                                                                                              |
| onDismiss | () => void                                                                                        |                 |     | The snackbar timed out (after `duration`) or its `action` was clicked. Not called when `onClose` is set      |
| duration  | number (ms)                                                                                       | `4000`          |     | 0 = no auto-hide. Not used when `onClose` is set                                                             |
| action    | `{ label, onClick }`                                                                              |                 |     | Trailing text button; clicking it runs `onClick`, then dismisses the snackbar                                |
| onClose   | () => void                                                                                        |                 |     | Shows a close icon button and keeps the snackbar up until the user closes it                                 |
| severity  | `"success" \| "info" \| "warning" \| "error"`                                                     |                 |     | Colours and default icon. Left out, the snackbar is the neutral inverse surface, with no icon                |
| variant   | `"contained" \| "outlined"`                                                                       | `contained`     |     | Filled with the severity's colours, or drawn on the surface with a severity-coloured outline, label and icon |
| position  | `"top-left" \| "top-center" \| "top-right" \| "bottom-left" \| "bottom-center" \| "bottom-right"` | `bottom-center` |     | Which edge and corner it sits in, clear of the safe-area insets                                              |
| icon      | icon                                                                                              |                 |     | Overrides the icon implied by `severity`                                                                     |

### Banner

Inline prominent message with up to two actions.

| Prop        | Type                                                       | Default     | Req | Description                                                                                                                                                                                                                                                                                                   |
| ----------- | ---------------------------------------------------------- | ----------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| visible     | boolean                                                    | —           | ✓   |                                                                                                                                                                                                                                                                                                               |
| message     | string                                                     | —           | ✓   |                                                                                                                                                                                                                                                                                                               |
| title       | string                                                     |             |     | A heading over the message in the label type: what the banner says, before how                                                                                                                                                                                                                                |
| type        | `"default" \| "info" \| "success" \| "warning" \| "error"` | `default`   |     |                                                                                                                                                                                                                                                                                                               |
| icon        | icon                                                       |             |     | Overrides per-type default                                                                                                                                                                                                                                                                                    |
| actions     | `{ label, onPress }[]`                                     |             |     | Right-aligned, ≤ 2                                                                                                                                                                                                                                                                                            |
| items       | `{ text, onPress? }[]`                                     |             |     | Lines under the message; those with `onPress` are underlined links (a validation strip of problems to fix)                                                                                                                                                                                                    |
| dense       | boolean                                                    | `false`     |     | Compact: 8 dp padding, `bodySmall`, a 20 dp icon                                                                                                                                                                                                                                                              |
| layout      | `"banner" \| "strip" \| "band"`                            | `banner`    |     | `band`: a tinted band across a pane, square, with no line under it, the icon and the `actions` at the top of the row; `strip`: a one-line tinted strip for a narrow card, rounded, with the `actions` on the message's row at its end in the type's text colour                                               |
| tone        | `"soft" \| "solid"`                                        | `soft`      |     | `solid` fills the banner with the type's own colour and sets the text and icon in the colour that reads on it, rounded, with the `actions` on the message's row (as `strip`): a closed state that takes the page over (converted, disqualified). The `default` type has no colour of its own and stays tinted |
| toneOpacity | number                                                     |             |     | The tint drawn at this opacity (0 to 1) over what is behind, a paler band; text and icon keep their colours. The counterpart of `Chip toneOpacity`; a solid banner and one on a primary parent ignore it                                                                                                      |
| emphasis    | string                                                     |             |     | A part of `message` drawn in bold: its first occurrence, a figure in a sentence; left out, or not found, the message is plain text                                                                                                                                                                            |
| look        | `"default" \| "compact"`                                   | `"default"` |     | `"compact"` tightens a `band` into a strip over a pane: a 16 dp icon, the title in `labelMedium`, links in the type's colour, 10/20 padding and a hairline under it at 28%                                                                                                                                    |
| surface     | `"default" \| "primary"`                                   | `default`   |     | `primary` is for a primary-coloured parent: a rounded (`shape.small`) tint with `onPrimary` text: `onPrimary` over the primary parent at the library's pressed state-layer weight (`getStateColor`, 12%), whatever the `type` (which then only picks the icon)                                                |
| iconTone    | `"accent" \| "soft"`                                       | `accent`    |     | With `surface="primary"` and a type of its own: `soft` draws the icon in the type's container colour, a light tint that reads on the primary, where the accent of a `warning` or an `error` is too dark to                                                                                                    |
| dismissable | boolean                                                    | `false`     |     | Close (X); needs onDismiss                                                                                                                                                                                                                                                                                    |
| onDismiss   | () => void                                                 |             |     |                                                                                                                                                                                                                                                                                                               |

```tsx
<Banner
  visible
  type="warning"
  message="3 problems stop the journey from starting."
  items={[{ text: "Step 2 has no template", onPress: () => goTo(2) }]}
/>
```

### Portal / Portal.Host

Renders an overlay at the host instead of in place, so it escapes a clipping parent, sits
above siblings regardless of elevation, and is not dragged by a `ScrollView`. Mount the
host once near the app root; with no host above it, `Portal` renders inline, so opting in
is safe in a tree that has not been wrapped.

```tsx
<ThemeProvider>
  <Portal.Host>
    <App />
  </Portal.Host>
</ThemeProvider>
```

`usePortalHost()` reports whether a host is mounted above the caller.

`Tooltip` and `Autocomplete`'s suggestion list are the overlays that use this. Every other
overlay in the kit — `Dialog`, `AlertDialog`, `Popover`, `Menu`, `Select`, `BottomSheet`,
a swipeable `Drawer` — goes through a native `Modal`, which is a separate window on native and
a `createPortal` into `document.body` on web: already stronger isolation. Portal exists for the
two cases a `Modal` cannot serve — a tooltip must never take touches, and the Autocomplete list
must not steal focus from the field being typed into.

### Dialog

Centred dialog surface. It fades in and grows from 95% with `medium2` and leaves with `short3`
(Motion tokens, §1.8); `animationType="none"` is instant and a full-screen dialog slides. The close control is an icon in the header (`closeIcon`), which `onClose`
turns on; a dialog with `actions` has its own way out and can hide it.

| Prop                 | Type                                             | Default   | Req | Description                                                                                                                                                                                                                                               |
| -------------------- | ------------------------------------------------ | --------- | --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| visible              | boolean                                          | —         | ✓   | Whether the dialog is on screen                                                                                                                                                                                                                           |
| children             | ReactNode \| string                              | —         | ✓   | Body (string → styled text)                                                                                                                                                                                                                               |
| title                | string                                           |           |     |                                                                                                                                                                                                                                                           |
| overline             | string                                           |           |     | A small line above the title: the kind of record (`LEAD` over `Nuovo lead`). Not drawn by `fullScreen`                                                                                                                                                    |
| subtitle             | ReactNode                                        |           |     | A line under the title: text is `bodyMedium` in `onSurfaceVariant`, any other node as it is. Not drawn by `fullScreen`                                                                                                                                    |
| headerActions        | ReactNode                                        |           |     | Controls in the header, before the close icon (a menu, a toggle); the title keeps clear of them. Not drawn by `fullScreen`                                                                                                                                |
| headerActionsAlign   | `"end" \| "start"`                               | `end`     |     | `start`: the `headerActions` follow the title block, centred on it, with the close icon still at the end (a confidence chip and what matched, beside the title of a comparison)                                                                           |
| icon                 | `IconSource`                                     |           |     | Hero glyph above the title; centres the header                                                                                                                                                                                                            |
| onClose              | () => void                                       |           |     | Asks the dialog to close: the close icon, a click on the backdrop, Escape (web) and Android back. Without it `visible` stays up to the app                                                                                                                |
| closeIcon            | glyph name \| ReactElement \| `false`            | `close`   |     | The close icon in the header, shown while `onClose` is set; `false` hides it. Hidden, a dialog without `actions` falls back to a `closeText` button                                                                                                       |
| closeText            | string                                           | `Close`   |     | Accessible name of the close icon, and the label of the fallback close button                                                                                                                                                                             |
| disableEscapeKeyDown | boolean                                          | `false`   |     | Keeps Escape (web) and Android back from calling `onClose`; for a decision the user must not skip                                                                                                                                                         |
| disableBackdropClick | boolean                                          | `false`   |     | Keeps a click on the backdrop from calling `onClose`                                                                                                                                                                                                      |
| width                | `"xs" \| "sm" \| "md" \| "lg" \| "xl" \| "full"` | `md`      |     | How wide the dialog may grow on a wide window: 360 / 480 / 560 / 800 / 1100 px (it is 85% of the window up to that); `full` fills the window inside the overlay's 16 px padding, in width and height (`height` still wins). Ignored by `fullScreen`       |
| compactHeader        | boolean                                          | `false`   |     | A start-aligned header: the overline in capitals (`labelSmall`, spaced), the title `titleSmall` on one line, the subtitle at the start; an `icon` goes before the title; no fallback Close button without a close icon. Default: centred `headlineMedium` |
| titleSize            | `"small" \| "medium" \| "large"`                 | `small`   |     | The title with `compactHeader`: `titleSmall`, `titleMedium` (16/24) or its weight at `headlineSmall`'s size (24/32)                                                                                                                                       |
| overlineSize         | `"small" \| "medium"`                            | `small`   |     | The overline with `compactHeader`: `labelSmall`, or `labelLarge` (14/20) over a `large` title                                                                                                                                                             |
| titleAccessory       | ReactNode                                        |           |     | An element beside the title on its row (a status chip); with `compactHeader` only                                                                                                                                                                         |
| headerRule           | boolean                                          | `true`    |     | `false` leaves out the rule under the header and the room above it: a card whose body follows straight on. Ignored by `fullScreen`                                                                                                                        |
| maxWidth             | number                                           |           |     | A width limit in px in place of `width`'s (`720` for a form of two columns). Ignored by `fullScreen`                                                                                                                                                      |
| maxHeight            | number \| `"90%"`                                | `90%`     |     | The most the card may grow, in px or as a percentage of the room inside the overlay: a form that wants more of a short window than 90%. Ignored by `fullScreen`                                                                                           |
| position             | `"center" \| "bottomEnd"`                        | `center`  |     | `bottomEnd` is a card in the bottom end corner that is not modal: no `Modal`, so no focus trap, and neither Escape nor Android back closes it. Drawn in the `PortalHost` (inline, over its parent, without one). Ignored by `fullScreen`                  |
| scrim                | `"normal" \| "light" \| "none"`                  | `normal`  |     | The layer behind: the `scrim` role at 32%, at 16%, or none. `none` with `bottomEnd` leaves the page usable around the card. Ignored by `fullScreen`                                                                                                       |
| height               | number \| `"60%"`                                |           |     | A fixed height for the card, in px or as a percentage of the window; the body scrolls. Never past 90% of the window. Ignored by `fullScreen`                                                                                                              |
| scrollable           | boolean                                          | `false`   |     | Scrolls the body when the content is taller than the dialog                                                                                                                                                                                               |
| form                 | boolean                                          | `false`   |     | Wraps the body and `actions` in a `Form`, so a `Button type="submit"` in `actions` (or Enter in a field, on web) calls `onSubmit`                                                                                                                         |
| onSubmit             | () => void                                       |           |     | Called when the `form` is submitted; only used with `form`                                                                                                                                                                                                |
| actions              | ReactNode                                        |           |     | Trailing action row, up to three buttons; replaces the fallback close button. In a full-screen dialog it moves into the header                                                                                                                            |
| fullScreen           | boolean                                          | `false`   |     | M3 full-screen dialog: close, title and `actions` in a header row, scrolling body                                                                                                                                                                         |
| headerTone           | `"surface" \| "primary"`                         | `surface` |     | With `fullScreen`: `primary` draws the header as a primary bar: the `icon` before the title, title and close icon in `onPrimary`, the close control at the end                                                                                            |
| bodyLayout           | `"scroll" \| "fill"`                             | `scroll`  |     | With `fullScreen`: `fill` leaves the body unpadded and unscrolled, the children filling the room under the header (panes that scroll on their own)                                                                                                        |
| role                 | `"dialog" \| "alertdialog"`                      |           |     | ARIA role of the card: `alertdialog` is for a dialog that interrupts for an answer (see `AlertDialog`)                                                                                                                                                    |
| describedBy          | string                                           |           |     | The `nativeID` of the element that describes the dialog, set as `aria-describedby`; only used with `role`                                                                                                                                                 |
| initialFocus         | `"auto" \| "actions"`                            | `auto`    |     | Web: where focus goes once open: the modal's focus trap's pick, or the first control of `actions`                                                                                                                                                         |
| animationType        | `"none" \| "slide" \| "fade"`                    | `fade`    |     |                                                                                                                                                                                                                                                           |
| transparent          | boolean                                          | `true`    |     |                                                                                                                                                                                                                                                           |
| slotStyles           | `DialogSlotStyles`                               |           |     | Style overrides, merged after the dialog's own: `backdrop`, `overlay` (the layer holding the card: its padding is the card's room from the window edges), `container`, `header`, `title`, `content`, `actions`                                            |
| testID               | string                                           | `dialog`  |     | Root; the scrim gets `${testID}-scrim`, the close icon `${testID}-close`, the form `${testID}-form`                                                                                                                                                       |

**Corner card.** `position="bottomEnd"` draws the dialog as a card pinned 16 dp from the bottom end corner,
over the page and not as a modal. With `scrim="light"` the page is dimmed under it (an incoming call);
with `scrim="none"` the page around it keeps taking touches and focus.

```tsx
<Dialog
  visible={ringing}
  position="bottomEnd"
  scrim="light"
  width="xs"
  overline="Chiamata in arrivo"
  title="Cantina di Novellara"
  onClose={hangUp}
>
  …
</Dialog>
```

**Role and focus.** Left out, `role` leaves the card with none of its own, and react-native-web's modal
supplies `dialog`. With `role`, the card is labelled by its `title` (`aria-labelledby`) and described by
the element `describedBy` names. `initialFocus="auto"` leaves focus to the modal's focus trap, which
takes the first focusable element (the close icon, or a field in the body); `"actions"` focuses the
first control of the `actions` row, so an alert starts on its least destructive button. `fullScreen`
ignores it.

```tsx
<Dialog
  visible={open}
  title="New contact"
  width="sm"
  onClose={close}
  form
  onSubmit={save}
  actions={
    <>
      <Button variant="text" onClick={close}>
        Cancel
      </Button>
      <Button type="submit">Save</Button>
    </>
  }
>
  <Input label="Name" value={name} onChange={setName} />
</Dialog>
```

### AlertDialog

A dialog that interrupts to say something and wait for an answer: one primary action, optionally a
secondary. It is a `Dialog` with the `alertdialog` role (the title names it, the message and body
describe it), no way out but its buttons by default, and, on the web, focus on its first action once it
opens (the secondary one when there is one, so the least destructive). With `cancelText` and
`destructive` it is also the plain confirmation.

| Prop                 | Type                                          | Default        | Req | Description                                                                                                                                             |
| -------------------- | --------------------------------------------- | -------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| visible              | boolean                                       | —              | ✓   | Whether the dialog is on screen                                                                                                                         |
| title                | string                                        |                |     | The headline; the dialog's accessible name                                                                                                              |
| message              | string                                        |                |     | What the alert says; with `children`, the dialog's accessible description                                                                               |
| children             | ReactNode                                     |                |     | More body under the `message`, or in its place: a string or any node                                                                                    |
| icon                 | `IconSource`                                  |                |     | Hero glyph above the title; replaces the `severity` icon                                                                                                |
| severity             | `"info" \| "success" \| "warning" \| "error"` |                |     | A status icon above the title, in the colour of the status role. Left out, no icon                                                                      |
| actionText           | string                                        | `OK`           |     | Label of the primary action                                                                                                                             |
| onAction             | () => void                                    |                |     | Called when the primary action is pressed                                                                                                               |
| cancelText           | string                                        |                |     | Label of the secondary action, drawn before the primary one. Left out or empty, the alert has the primary action only                                   |
| onCancel             | () => void                                    |                |     | Called when the secondary action is pressed, and when the backdrop, Escape or Android back dismiss the alert (once enabled)                             |
| destructive          | boolean                                       | `false`        |     | Draws the primary action in the error tone (delete, discard)                                                                                            |
| loading              | boolean                                       | `false`        |     | The primary action shows a spinner and does nothing, the secondary one is disabled, and nothing dismisses the alert: it stays until `visible` goes down |
| disableBackdropClick | boolean                                       | `true`         |     | Keeps a click on the backdrop from calling `onCancel`: an alert needs an answer. `false` lets it dismiss                                                |
| disableEscapeKeyDown | boolean                                       | `true`         |     | Keeps Escape (web) and Android back from calling `onCancel`. `false` lets them dismiss                                                                  |
| slotStyles           | `DialogSlotStyles`                            |                |     | As `Dialog`; `actions` covers the buttons and `title` the headline                                                                                      |
| testID               | string                                        | `alert-dialog` |     | The buttons get `${testID}-cancel` and `${testID}-action`                                                                                               |

There is no close icon: the buttons are the way out, so with neither `cancelText` nor `onCancel` the user
can only press the primary action. `onCancel` is the app's answer "no" and should hide the dialog.

```tsx
<AlertDialog
  visible={open}
  severity="error"
  title="Delete the project?"
  message="Its 12 files are removed for good."
  actionText="Delete"
  destructive
  cancelText="Keep it"
  onAction={remove}
  onCancel={() => setOpen(false)}
/>
```

Migrating from `ConfirmDialog` (removed): `title`, `message`, `destructive`, `icon` and `slotStyles` keep their names.

| ConfirmDialog                     | AlertDialog                                                                             |
| --------------------------------- | --------------------------------------------------------------------------------------- |
| `confirmText` (default `Confirm`) | `actionText` (default `OK`)                                                             |
| `onConfirm`                       | `onAction`                                                                              |
| `cancelText` (default `Cancel`)   | `cancelText`, no default: pass it, or the alert has no cancel button                    |
| `dismissable` (default `true`)    | `disableBackdropClick={false}` and `disableEscapeKeyDown={false}` (both default `true`) |
| `dismissable={false}`             | nothing: it is the default                                                              |

### Popover

Anchored floating panel; auto-positions within the viewport. It enters and leaves like a `Dialog`:
`medium2` in, `short3` out (Motion tokens, §1.8), instant with `animationType="none"`.

| Prop             | Type               | Default                                      | Req | Description                                                                                                                                                                                            |
| ---------------- | ------------------ | -------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| anchor           | ReactElement       | —                                            | ✓   | Trigger element                                                                                                                                                                                        |
| children         | ReactNode          | —                                            | ✓   | Panel content                                                                                                                                                                                          |
| visible          | boolean            | —                                            | ✓   |                                                                                                                                                                                                        |
| onDismiss        | () => void         | —                                            | ✓   | A press outside the popover, Android back                                                                                                                                                              |
| matchAnchorWidth | boolean            | `false`                                      |     | Constrain to anchor width                                                                                                                                                                              |
| anchorPosition   | `AnchorPosition`   | `{ vertical: "bottom", horizontal: "left" }` |     | Where it sits against its anchor: `vertical` `"bottom"`, `"top"` or `"center"`; `horizontal` lines up the `"left"` edges, the `"right"` edges or the `"center"`s. It flips or slides to stay on screen |
| animationType    | `"none" \| "fade"` | `fade`                                       |     | `"fade"` fades in and grows from 95%; `"none"` is instant                                                                                                                                              |

### HoverCard

A card that shows more about its trigger: a profile on a username, a preview on a link. On web it opens
when the pointer rests on the trigger or the trigger takes focus, and stays open while the pointer is
over the card, so the card can hold links; Escape closes it. On native it opens on a long press of the
trigger and closes on a press outside or Android back. It is not modal and does not block the page on
web.

| Prop           | Type                                     | Default  | Req | Description                                                                                                                                                       |
| -------------- | ---------------------------------------- | -------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| content        | ReactNode                                | —        | ✓   | What the card shows: any node. It is supplementary, never the only way to something                                                                               |
| children       | ReactNode                                | —        | ✓   | The trigger; it is not wrapped in an accessible element of its own                                                                                                |
| placement      | `"top" \| "bottom" \| "left" \| "right"` | `bottom` |     | The side of the trigger the card opens on, centred on it. When that side has no room it goes to the opposite one, and it always stays inside the window           |
| anchorPosition | `AnchorPosition`                         |          |     | Places the card as `Popover` does (below, above or over the trigger, aligned by its left edge, right edge or centre) instead of by `placement`, which it replaces |
| openDelay      | number (ms)                              | `300`    |     | Web: how long the pointer or focus rests on the trigger before the card opens                                                                                     |
| closeDelay     | number (ms)                              | `150`    |     | Web: how long after the pointer leaves the trigger and the card before it closes                                                                                  |
| open           | boolean                                  |          |     | Controls whether the card is open; pair with `onOpenChange`                                                                                                       |
| defaultOpen    | boolean                                  | `false`  |     | Whether the card starts open (uncontrolled)                                                                                                                       |
| onOpenChange   | (open) => void                           |          |     | Called with the new state when the user opens or closes the card                                                                                                  |
| disabled       | boolean                                  | `false`  |     | The card never opens, and closes if it was open                                                                                                                   |
| width          | number                                   | `280`    |     | Width of the card in px; it never grows past the window                                                                                                           |
| style          | ViewStyle                                |          |     | Style of the trigger's wrapper, which shrinks to the trigger                                                                                                      |
| testID         | string                                   |          |     | The card gets `${testID}-card`, the native outside-press layer `${testID}-backdrop`                                                                               |

- **Like a tooltip, for sighted users.** On web the card is not in the tab order when it sits in a
  `Portal.Host` (without one it is drawn inline next to the trigger), so whatever it shows has to be
  reachable some other way too. While it is open the trigger's wrapper is `aria-describedby` the card.
- **Native triggers.** A pressable trigger (a `Link`, a `Button`) captures the touch, so the long press
  never reaches the card: use plain text, or an element that is not pressable. To open it from a
  pressable trigger, control it with `open` and set it from that trigger's own long press.

```tsx
<HoverCard
  content={
    <Typography variant="bodyMedium">Ada Lovelace, mathematician</Typography>
  }
  placement="top"
>
  <Typography variant="bodyMedium" color="primary">
    @ada
  </Typography>
</HoverCard>
```

### BottomSheet

Draggable bottom sheet with scrim. It slides in with `medium1` and out with `short4` (Motion tokens, §1.8).

| Prop              | Type       | Default | Req | Description                                                                               |
| ----------------- | ---------- | ------- | --- | ----------------------------------------------------------------------------------------- |
| visible           | boolean    | —       | ✓   |                                                                                           |
| onClose           | () => void | —       | ✓   | The close button, a tap on the scrim, a drag down past the threshold and Android back     |
| children          | ReactNode  | —       | ✓   |                                                                                           |
| title             | string     |         |     |                                                                                           |
| showCloseButton   | boolean    | `false` |     | Adds a close button at the end of the title row                                           |
| actions           | ReactNode  |         |     | A row of buttons fixed at the bottom, below a divider, while the content above it scrolls |
| showHandle        | boolean    | `true`  |     | Drag handle                                                                               |
| dismissOnScrimTap | boolean    | `true`  |     |                                                                                           |
| maxHeightRatio    | number     | `0.85`  |     | Max height as fraction of window                                                          |

### Menu

Anchored action menu, animated as a `Popover` (Motion tokens, §1.8).

| Prop           | Type                     | Default                                      | Req | Description                                                                                                                          |
| -------------- | ------------------------ | -------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------------------ |
| anchor         | ReactElement             | —                                            | ✓   |                                                                                                                                      |
| items          | `MenuItem[]`             | —                                            | ✓   | `{ id, label, icon?, trailing?, disabled?, destructive?, dividerAbove?, onClick? }`; the item's `onClick` runs before the menu's own |
| visible        | boolean                  | —                                            | ✓   |                                                                                                                                      |
| onClose        | () => void               | —                                            | ✓   | A press outside the menu, Android back, and after an item is clicked when `closeOnSelect` is on                                      |
| closeOnSelect  | boolean                  | `true`                                       |     |                                                                                                                                      |
| anchorPosition | `AnchorPosition`         | `{ vertical: "bottom", horizontal: "left" }` |     | As `Popover`                                                                                                                         |
| dividers       | boolean                  | `false`                                      |     | A divider between every pair of items, on top of any `dividerAbove`                                                                  |
| selected       | string[]                 |                                              |     | The `id`s of the items drawn as selected: a tinted row with a check mark. Items are not marked until you pass it, even as `[]`       |
| onClick        | (item: MenuItem) => void |                                              |     | Called with the clicked item, after the item's own `onClick`                                                                         |
| dense          | boolean                  | `false`                                      |     | A list row's menu: labels in `bodyMedium`, 8 above and below and 16 at the sides, the card as wide as its widest label               |

An item's `tone` (a `ColorRole`) draws its label and icon in the role's accent, for an item that turns something back on (`success`); `destructive` wins over it, and a selected item keeps its own colour. An item's `iconTone` (a `ColorRole`) colours the icon alone and leaves the label in its own colour (a dot per pipeline stage); `tone`, `destructive` and the selected look win over it.

### Skeleton

Loading placeholder with pulse.

| Prop         | Type                           | Default | Description    |
| ------------ | ------------------------------ | ------- | -------------- |
| variant      | `"rect" \| "circle" \| "text"` | `rect`  |                |
| width        | number \| %                    |         |                |
| height       | number \| %                    |         |                |
| borderRadius | number                         |         |                |
| duration     | number (ms)                    |         | Pulse cycle    |
| animate      | boolean                        | `true`  | false = static |
| style        | ViewStyle                      |         |                |

### CircularProgress

Indeterminate spinner (SVG), or a determinate ring when `progress` is set.

| Prop               | Type                                                 | Default                                           | Description                                                                                                                                                                        |
| ------------------ | ---------------------------------------------------- | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| progress           | number 0–1                                           |                                                   | Determinate ring over a track; unset, the indicator spins                                                                                                                          |
| size               | number                                               | `48`                                              |                                                                                                                                                                                    |
| strokeWidth        | number                                               | `4`                                               |                                                                                                                                                                                    |
| color              | string                                               | `primary`                                         | Indicator colour                                                                                                                                                                   |
| trackColor         | boolean \| string                                    |                                                   | The ring under the indicator: `true` draws it in the indicator's colour at a low opacity, a string in that colour, `false` none. Unset: a ring has its usual track, a spinner none |
| label              | ReactNode                                            |                                                   | Text, a number or any node drawn with the ring at `labelPosition`; text is scaled to the ring when inside                                                                          |
| labelPosition      | `"top" \| "bottom" \| "left" \| "right" \| "center"` | `center` with a `progress`, `right` for a spinner | Where `label` goes                                                                                                                                                                 |
| duration           | number (ms)                                          | `1000`                                            | Rotation period (indeterminate)                                                                                                                                                    |
| decorative         | boolean                                              | `false`                                           | Hidden from assistive tech                                                                                                                                                         |
| accessibilityLabel | string                                               |                                                   |                                                                                                                                                                                    |
| testID             | string                                               |                                                   |                                                                                                                                                                                    |

### LinearProgress

Determinate or indeterminate bar.

| Prop                  | Type                                                                                                                               | Default                   | Description                                                                                         |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------- |
| progress              | number 0–1                                                                                                                         | `0`                       | Determinate value                                                                                   |
| indeterminate         | boolean                                                                                                                            | `false`                   |                                                                                                     |
| height                | number \| %                                                                                                                        | `4`                       | `"100%"` fills parent; `20` when the label is `inside`, which has to fit on the bar                 |
| width                 | DimensionValue                                                                                                                     | full width of the parent  | Width of the whole component, label included                                                        |
| color                 | string                                                                                                                             | `primary`                 |                                                                                                     |
| trackColor            | string                                                                                                                             | `surfaceContainerHighest` |                                                                                                     |
| label                 | ReactNode                                                                                                                          |                           | Text, a number or any node drawn with the bar at `labelPosition`                                    |
| labelPosition         | `"top-left" \| "top-center" \| "top-right" \| "left" \| "right" \| "bottom-left" \| "bottom-center" \| "bottom-right" \| "inside"` | `right`                   | `inside` centres the label on the bar, drawn in two colours so it reads over the fill and the track |
| duration              | number (ms)                                                                                                                        | `500`                     | Determinate transition                                                                              |
| indeterminateDuration | number (ms)                                                                                                                        | `1500`                    |                                                                                                     |
| decorative            | boolean                                                                                                                            | `false`                   | Hidden from a11y tree                                                                               |

The determinate bar grows with `transform: scaleX` from its leading edge (native driver).

### EmptyState

Placeholder for empty content.

| Prop        | Type                            | Default         | Req | Description                                                                                         |
| ----------- | ------------------------------- | --------------- | --- | --------------------------------------------------------------------------------------------------- |
| title       | string                          | —               | ✓   |                                                                                                     |
| icon        | icon                            | `inbox-outline` |     |                                                                                                     |
| description | string                          |                 |     |                                                                                                     |
| action      | `{ label, onPress, iconName? }` |                 |     | CTA button                                                                                          |
| variant     | `"default" \| "plain"`          | `default`       |     | `plain` is a bare icon, quiet text and an outlined action, for the empty result of a list in a card |
| size        | `"default" \| "large"`          | `default`       |     | `large`: a 90 px icon and the message in `bodyLarge`, 16 apart: the invitation that fills a pane    |

### Collapse

Animates its children between `collapsedHeight` and their _measured_ natural height, so it
survives text reflow without a hardcoded height. The duration is the `short4` Motion token (§1.8) unless
`duration` overrides it; reduced motion skips it either way.

| Prop            | Type        | Default  | Req | Description                           |
| --------------- | ----------- | -------- | --- | ------------------------------------- |
| children        | ReactNode   | —        | ✓   |                                       |
| open            | boolean     | —        | ✓   |                                       |
| duration        | number (ms) | `short4` |     | Overrides the Motion token            |
| collapsedHeight | number      | `0`      |     | A peek/teaser height                  |
| animateOpacity  | boolean     | `true`   |     |                                       |
| keepMounted     | boolean     | `false`  |     | Keep children mounted while collapsed |

### ToastProvider / useToast

Imperative toasts from anywhere in the tree — no `visible` state to thread through the screen.
Mount `ToastProvider` once above the app; the queue is FIFO and renders one `Snackbar` at a time.
`ToastProvider` takes `position` (default `"bottom-center"`), where toasts appear unless one asks
for another, and `maxVisible` (default `1`): up to that many toasts show together, stacked with a
gap (top positions downward, bottom ones upward, the newest nearest the edge), each on its own
timer, and the rest wait and appear in order as slots free. `insetStart` (default `0`) keeps that many
pixels at the left of the window clear, a sidebar's width: the toasts lay out and centre over the rest. `useToast()` returns the same object for
the provider's whole life, so an effect depending on it runs once; `toast.queue` is read when
accessed and does not re-render. A toast shown with the `id` of one already queued replaces it in its place, and restarts its timer if it is on screen. `toast.success`, `.error`, `.warning` and `.info` are `show` with the `severity` set.

```tsx
const toast = useToast();
toast.success("Saved");
toast.error("Upload failed", { action: { label: "Retry", onClick: retry } });
toast.show({ id: "sync", message: "Syncing…", duration: 8000 }); // same id replaces
toast.hide(); // clears the queue
```

| `ToastOptions` | Type                                          | Default         | Description                                                                              |
| -------------- | --------------------------------------------- | --------------- | ---------------------------------------------------------------------------------------- |
| message        | string                                        | —               |                                                                                          |
| severity       | `"success" \| "info" \| "warning" \| "error"` |                 | Colours and default icon. Left out, the neutral inverse surface                          |
| variant        | `"contained" \| "outlined"`                   | `contained`     |                                                                                          |
| position       | `Snackbar`'s `position` values                | the provider's  | Where it appears                                                                         |
| duration       | number (ms)                                   | `4000`          | Not used when `onClose` is set                                                           |
| icon           | icon                                          | from `severity` |                                                                                          |
| action         | `{ label, onClick }`                          |                 | Clicking it runs `onClick` and dismisses the toast                                       |
| onClose        | () => void                                    |                 | Keeps the toast up until the user closes it, with a close button; called once it is gone |
| id             | string                                        |                 | Replaces a queued toast with the same id instead of stacking                             |

---

## 7. Navigation

### AppBar

The M3 top app bar, drawn on a `Paper`: a 64dp row, with `medium` and `large` adding a line below
it for a bigger title. On its own the screen passes `title`, `leading` and `actions`; as a
navigator's `header` it adapts to react-navigation's contract (`navigation`, `route`, `options`,
`back`, `isPinned`): it reads the title from `options`/`route`, shows a back button when there is
somewhere to go back to and a menu button for a drawer navigator, and renders `options.headerRight`.
The library itself never imports react-navigation. Pads the top safe-area inset. The actions slot
shrinks to the room the row leaves (`flexShrink: 1`, `minWidth: 0`): actions that fit keep their
width, and content that wraps, such as a row with `flexWrap`, wraps instead of overflowing the bar.

| Prop                                           | Type                                         | Default | Req | Description                                                                                                                            |
| ---------------------------------------------- | -------------------------------------------- | ------- | --- | -------------------------------------------------------------------------------------------------------------------------------------- |
| title                                          | ReactNode                                    |         |     | The headline: a string is drawn in the variant's type style, any other node as is. Left out, read from `options` and `route`           |
| subtitle                                       | string                                       |         |     | A second line under the title                                                                                                          |
| variant                                        | `"small" \| "center" \| "medium" \| "large"` | `small` |     | `small` and `center` keep the title in the row; `medium` and `large` move it to a second, larger line                                  |
| leading                                        | ReactNode                                    |         |     | Before the title: typically a back or menu `IconButton`. Under a navigator it defaults to a back button, or a menu button for a drawer |
| actions                                        | ReactNode                                    |         |     | After the title: up to three action `IconButton`s per M3. Under a navigator it defaults to `options.headerRight()`                     |
| elevated                                       | boolean                                      | `false` |     | The on-scroll state: `surfaceContainer` instead of `surface`                                                                           |
| safeArea                                       | boolean                                      | `true`  |     | Pads the top safe-area inset                                                                                                           |
| divider                                        | boolean                                      |         |     | A hairline under the bar. Left out, drawn on the web when the bar sits under a navigator                                               |
| paper                                          | `Omit<PaperProps, "children">`               |         |     | Props of the `Paper` the bar is drawn on, merged over its own: `<AppBar paper={{ elevation: 3 }} />` lifts the bar to level 3          |
| navigation / route / options / back / isPinned |                                              |         |     | The navigator's header contract, structural so any navigator's object fits                                                             |
| style / testID                                 |                                              |         |     |                                                                                                                                        |

```tsx
<AppBar
  variant="center"
  title="Invoices"
  leading={
    <IconButton icon="menu" accessibilityLabel="Open menu" onClick={openMenu} />
  }
  actions={
    <IconButton icon="magnify" accessibilityLabel="Search" onClick={search} />
  }
/>
```

### NavBar

Bottom navigation bar: the destinations of a compact window, three to five per M3. It reports
presses; the app's router decides what they mean.

| Prop       | Type                     | Default  | Req | Description                                                                                                 |
| ---------- | ------------------------ | -------- | --- | ----------------------------------------------------------------------------------------------------------- |
| items      | `NavBarItem[]`           | —        | ✓   | `{ id, label, icon, badgeCount?, disabled?, href? }`                                                        |
| activeId   | string                   | —        | ✓   | `id` of the current destination                                                                             |
| onClick    | (id) => void             | —        |     | Called with the `id` of the pressed destination; optional when every item has `href` under a `LinkProvider` |
| showLabels | `"always" \| "selected"` | `always` |     |                                                                                                             |

### NavigationRail

The side-mounted counterpart of NavBar for medium and expanded windows: same item shape (its press
callback is still `onItemPress`), labels `always`/`selected`/`none`, `header` (menu, FAB) and
`footer` slots. Props: see the API reference on its page of the docs site (generated from the source).

### Drawer / DrawerItem / DrawerSection

The M3 navigation drawer, which doubles as a side sheet: with `position`, any content as `children`
and a close button, it holds filters, details or a form on any edge of the window. `variant="static"`
is a permanent panel beside the content; `"swipeable"` slides over it on a scrim, and a drag toward
its edge, the scrim, Android back and Escape close it. A right-hand side sheet is
`<Drawer variant="swipeable" position="right">`. Presentational and navigator-agnostic. The collapsed
width is exported as `DRAWER_COLLAPSED_WIDTH` (72), for a layout that keeps clear of the rail; with
`density="dense"` the rail is 56 instead.

| Prop            | Type                                     | Default                   | Req | Description                                                                                                                                                                                        |
| --------------- | ---------------------------------------- | ------------------------- | --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| variant         | `"static" \| "swipeable"`                | `static`                  |     | A permanent panel in the layout, or one that slides over the content on a scrim                                                                                                                    |
| position        | `"left" \| "right" \| "top" \| "bottom"` | `left`                    |     | The window edge. `left` and `right` are columns of `width`; `top` and `bottom` span the full width, as tall as their content up to `height`. Physical edges, not mirrored in right-to-left layouts |
| visible         | boolean                                  | `false`                   |     | Swipeable only: whether the drawer is open                                                                                                                                                         |
| onClose         | () => void                               |                           |     | The close button; for a swipeable drawer also the scrim, a closing drag, Android back and Escape (web)                                                                                             |
| elevation       | number 0–5                               | `0` static, `1` swipeable |     | The tone of the surface (`Paper`'s `components.paper` tokens) and its shadow: native on iOS and Android, the token's on the web                                                                    |
| title           | string                                   |                           |     | Headline; with a close button, a back button or `actions` it is the title of a header row                                                                                                          |
| children        | ReactNode                                | —                         | ✓   | `DrawerSection`s and/or `DrawerItem`s, or any content (a form, filters, details)                                                                                                                   |
| header / footer | ReactNode                                |                           |     | Pinned above / below the scrolling items                                                                                                                                                           |
| actions         | ReactNode                                |                           |     | A row of buttons at the bottom, below a divider                                                                                                                                                    |
| showCloseButton | boolean                                  | `false`                   |     | Adds a close button to the header row, which calls `onClose`                                                                                                                                       |
| onBack          | () => void                               |                           |     | A back button before the title, for a drawer with sub-pages                                                                                                                                        |
| collapsed       | boolean                                  | `false`                   |     | Icons only, 72 wide: labels, badges, titles and sub-items are hidden                                                                                                                               |
| selectedStyle   | `"tonal" \| "brand"`                     | `tonal`                   |     | The selected item: the secondary container, or the palette's `gradient` with its `on` content (tonal when the palette has none)                                                                    |
| density         | `"normal" \| "dense"`                    | provider's, else `normal` |     | `dense` fits a long menu: 32 px items (56 otherwise), 20 px icons, tighter section titles, a 56 px rail                                                                                            |
| width           | number                                   | `360`                     |     | Left and right; capped at the window width when swipeable                                                                                                                                          |
| height          | number                                   | `360`                     |     | Top and bottom: the largest height                                                                                                                                                                 |
| style / testID  |                                          |                           |     |                                                                                                                                                                                                    |

`DrawerItem`: `label` (required), `icon`, `selected`, trailing `badge`, `onClick`, `href`, `disabled`, and
`children` (sub-items, which make it a group that the press opens and closes; `defaultExpanded`,
`onToggle`; they nest to any depth). `DrawerSection`: `title`, `children` (required), `showDivider`, and `collapsible` with
`defaultExpanded` (`true`) and `onToggle`.

**Links.** A `DrawerItem`, `NavBar` or `NavigationRail` item with `href` is a real anchor on the web (its
URL on hover, Ctrl, Cmd, Shift or middle click for a new tab or window): a plain click runs the item's
handler and then the `LinkProvider`'s `navigate`, so the route changes without a page load; with
neither, the browser follows the link. On iOS and Android a press does both. A bar with links is a
`navigation` landmark of links instead of a tab list. The library imports no router:
`<LinkProvider navigate={(href) => router.push(href)}>` plugs in expo-router (react-navigation:
`linkTo`). A group item (with `children`) still opens and closes, unless the drawer is `collapsed`.

```tsx
<Drawer
  variant="swipeable"
  position="right"
  visible={open}
  onClose={close}
  title="Filters"
  showCloseButton
  actions={<Button onClick={apply}>Apply</Button>}
>
  <Input label="Customer" value={customer} onChange={setCustomer} />
</Drawer>
```

### Toolbar

M3 Expressive toolbar: `docked` (full-width, bottom inset) or `floating` (pill, elevation 3,
`standard`/`vibrant`, horizontal/vertical, optional `fab`). Lays out actions; does not position
itself. Props: see the API reference on its page of the docs site (generated from the source).

### Tabs

Top tab bar with an animated indicator; text-only or icon tabs.

| Prop             | Type                      | Default   | Req | Description                                                                                                                                                                                                                                                                                                                           |
| ---------------- | ------------------------- | --------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| tabs             | `string[]` \| `TabItem[]` | —         | ✓   | `{ label, icon?, key?, disabled?, badge?, badgeColor? }`; give an icon to every tab or to none. `badge` (a number or a short text, `0` too) is a pill after the label: the role's container on the active tab, neutral on the others; `badgeColor` (a `ColorRole`) tints it in that role's container whether the tab is active or not |
| activeTab        | number (index)            | `0`       |     | The active tab by position; ignored when `activeKey` is given                                                                                                                                                                                                                                                                         |
| activeKey        | string                    |           |     | The active tab by its `key`, for tabs that come and go                                                                                                                                                                                                                                                                                |
| onChange         | (index, key?) => void     | —         | ✓   | Called with the pressed tab's position and, when it has one, its `key`                                                                                                                                                                                                                                                                |
| showBorders      | boolean                   | `false`   |     | Dividers between the tabs and, in `rounded`, an outline around the track                                                                                                                                                                                                                                                              |
| pill             | `"solid" \| "raised"`     | `solid`   |     | In `rounded`: `solid` fills the active tab with the colour role (label in its `on` colour); `raised` lifts a surface pill off the track with a shadow and writes the label in the role colour                                                                                                                                         |
| size             | `"sm" \| "md" \| "lg"`    | `md`      |     | The height and the type of the tabs                                                                                                                                                                                                                                                                                                   |
| fullWidth        | boolean                   | `true`    |     | `true` shares the width equally between the tabs; `false` sizes each tab to its label, and the bar scrolls when needed                                                                                                                                                                                                                |
| height           | number \| string          |           |     | Overrides the height of the bar (dp or a percentage)                                                                                                                                                                                                                                                                                  |
| width            | number \| string          |           |     | Overrides the width of the bar (dp or a percentage)                                                                                                                                                                                                                                                                                   |
| color            | `ColorRole`               | `primary` |     | Colour role of the indicator and of the selected tab                                                                                                                                                                                                                                                                                  |
| trailing         | ReactNode                 |           |     | At the end of the bar, after the tabs, which share the room it leaves: a total, a button, a menu (`${testID}-trailing`)                                                                                                                                                                                                               |
| labelStyle       | TextStyle                 |           |     | A style for the label of every tab, over the size's own: a bar of large headings (18 px) where the size's type is too small. The colour stays the tab's                                                                                                                                                                               |
| activeLabelStyle | TextStyle                 |           |     | A further style for the label of the active tab only, over `labelStyle`: its weight (bold on the one that is open)                                                                                                                                                                                                                    |
| testID           | string                    |           |     |                                                                                                                                                                                                                                                                                                                                       |

### Breadcrumbs

| Prop          | Type                | Default         | Req | Description                                                                                                                     |
| ------------- | ------------------- | --------------- | --- | ------------------------------------------------------------------------------------------------------------------------------- |
| items         | `BreadcrumbItem[]`  | —               | ✓   | `{ id, label, icon?, onPress? }`                                                                                                |
| separator     | icon                | `chevron-right` |     |                                                                                                                                 |
| maxItems      | number              |                 |     | Collapse middle behind ellipsis                                                                                                 |
| separatorText | string              |                 |     | Text between items (`/`) in place of the glyph                                                                                  |
| look          | `"quiet" \| "link"` | `quiet`         |     | `link`: the items that open something in the primary colour, an 18 px icon, 10 px round each separator, the current item medium |

### Pagination

| Prop          | Type                      | Default   | Req | Description                                                                                                                                                                           |
| ------------- | ------------------------- | --------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| activePage    | number (1-based)          | —         | ✓   | The current page                                                                                                                                                                      |
| totalPages    | number                    | —         | ✓   |                                                                                                                                                                                       |
| onChange      | (page) => void            | —         | ✓   | Called with the page the user picked: a page button, an arrow or `pageSelect`                                                                                                         |
| siblingCount  | number                    | `1`       |     | Pages each side of current                                                                                                                                                            |
| showFirstLast | boolean                   | `false`   |     | First/last arrows                                                                                                                                                                     |
| pageSelect    | boolean                   | `false`   |     | A small select after the pager that jumps to any page: it shows the active page and opens a list of pages under a search field; typing digits narrows it, Enter picks the first match |
| color         | `ColorRole`               | `primary` |     | Colour role of the selected page                                                                                                                                                      |
| variant       | `"rounded" \| "circular"` | `rounded` |     | Buttons as rounded squares, or as circles                                                                                                                                             |
| size          | `"sm" \| "md" \| "lg"`    | `md`      |     | 32 / 40 / 48 px                                                                                                                                                                       |
| disabled      | boolean                   |           |     |                                                                                                                                                                                       |

### Stepper

Progress steps, in a row or a column.

| Prop         | Type                               | Default | Req | Description                                                                                                                                                                                                                                       |
| ------------ | ---------------------------------- | ------- | --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| steps        | `string[]` \| `{ label, icon? }[]` | —       | ✓   |                                                                                                                                                                                                                                                   |
| variant      | `"steps" \| "dots" \| "progress"`  | `steps` |     | `dots` is only a row of dots, the current one in `primary`: the foot of a procedure. With `onBack` / `onNext` (and `submitStep`, `onCancel`) it sits between Back and Next buttons, as the foot of a wizard; `steps` can be a count (`steps={5}`) |
| activeStep   | number (index)                     | —       | ✓   | Steps before it are completed                                                                                                                                                                                                                     |
| nextDisabled | boolean                            | `false` |     | `dots` / `progress`: holds Next (and the last step's submit button) until the step is answered                                                                                                                                                    |
| buttonStyle  | object                             |         |     | `dots` / `progress`: style for Back and Next after their own: a taller button, a width                                                                                                                                                            |
| disabledTone | `"faded" \| "neutral"`             | `faded` |     | `dots` / `progress`: how Back and Next look while disabled, as `Button`'s `disabledTone`                                                                                                                                                          |
| direction    | `"row" \| "column"`                | `row`   |     | `row` lays the steps side by side, the label under each circle; `column` stacks them, the label beside each circle                                                                                                                                |
| onClick      | (stepIndex) => void                |         |     | Called with the pressed step's position; makes the steps tappable                                                                                                                                                                                 |
| style        | object                             |         |     |                                                                                                                                                                                                                                                   |

---

## 8. Layout Primitives

Token-driven layout, so screens stop hardcoding spacing. `SpacingValue` is a `theme.spacing` key
(`"xs" | "s" | "m" | "l" | "xl"`) or a raw number, and `SpacingInput` also takes a numeric string
(`"12"`, `"12px"`); `RadiusValue` is a `theme.shape` key or a raw number; `ColorValue` is a theme
colour token or any raw colour string. `padding`, `margin` and `gap` on `Box` are numbers of px.

### Box

A `View` that reads shape and colour off the theme, with a `variant` for the usual layouts.
Anything not covered by a prop still goes through `style`. To centre children on both axes:
`<Center>`, or `<Box variant="centered-flex">`.

| Prop        | Type             | Default    | Description                                                                                         |
| ----------- | ---------------- | ---------- | --------------------------------------------------------------------------------------------------- |
| variant     | see below        | `standard` | Layout preset: direction, centring and filling the parent; the other props and `style` apply on top |
| padding     | number           |            | Padding on every edge, in px; one edge or axis goes through `style`                                 |
| margin      | number           |            | Margin on every edge, in px                                                                         |
| background  | ColorValue       |            | A theme colour token or any colour string                                                           |
| radius      | RadiusValue      |            | Corner radius                                                                                       |
| borderWidth | number           |            |                                                                                                     |
| borderColor | ColorValue       |            |                                                                                                     |
| gap         | number           |            | Space between children, in px                                                                       |
| align       | ViewStyle values |            | `alignItems`                                                                                        |
| justify     | ViewStyle values |            | `justifyContent`                                                                                    |
| width       | ViewStyle values |            |                                                                                                     |
| height      | ViewStyle values |            |                                                                                                     |
| wrap        | boolean          |            | Lets children flow onto the next line instead of overflowing                                        |
| style       | ViewStyle        |            | Merged last, over the variant and every other prop                                                  |

`variant`: `standard` (a plain column), `flex` (a row), `column-flex`, `centered-flex` (a row,
centred on both axes), `centered-column-flex`, `full-page-flex` and `full-page-column-flex` (fill
the screen: `flex: 1`, minimum height 100%), `full-size-flex` and `full-size-column` (100% wide and
high), `full-size-centered-flex` and `full-size-centered-column-flex` (the same, centred).

Extends `ViewProps`.

### Center

A `Box` that centres its children on both axes: the thin wrapper over `Box`'s `centered-flex` variant
(`centered-column-flex` with `direction="column"`).

| Prop      | Type                | Default | Description                                                                     |
| --------- | ------------------- | ------- | ------------------------------------------------------------------------------- |
| direction | `"row" \| "column"` | `row`   | Whether the children flow in a row or in a column; each is centred on both axes |

Plus every `Box` prop except `variant`, `width` and `height` included.

```tsx
<Center
  direction="column"
  gap={8}
  height={200}
  background="surfaceContainerLow"
>
  <CircularProgress size={48} />
  <Typography variant="bodyMedium">Syncing your workspace</Typography>
</Center>
```

### Stack / HStack / VStack

Evenly spaced children via `gap`, so spacing stays correct when children are conditionally
rendered. `HStack` and `VStack` lock the axis.

| Prop      | Type                         | Default    | Description                                                                                                                          |
| --------- | ---------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| direction | `"vertical" \| "horizontal"` | `vertical` |                                                                                                                                      |
| spacing   | SpacingInput                 | `"s"`      | Space between children: a token, a number of px or a numeric string                                                                  |
| dividers  | ReactNode                    |            | `true` puts a hairline between the children (vertical in a horizontal stack); a node is used as the divider. Empty children get none |
| reverse   | boolean                      |            | Reverses visual order                                                                                                                |

Plus every `Box` prop except `variant` and `gap`, `style` included.

### Spacer

| Prop | Type                         | Default    | Description                              |
| ---- | ---------------------------- | ---------- | ---------------------------------------- |
| size | SpacingValue                 |            | Fixed gap; omit to absorb leftover space |
| axis | `"vertical" \| "horizontal"` | `vertical` | Which axis `size` applies to             |

### Grid

A 12-column responsive grid, for the container and for its items. A container lays its items out in
a wrapping row; an item's `size` is how many of the container's columns it spans, per breakpoint,
or `"grow"` / `"auto"`. The breakpoints are the M3 window size classes, mobile-first: `xs` from
0 dp, `sm` from 600, `md` from 840, `lg` from 1200, `xl` from 1600. The widths come from the
container's measured width, so it needs one from its parent. A `Grid` that is neither a container
nor inside one is a plain `View`.

| Prop      | Type                                                  | Default | Description                                                                                                                                                                                                      |
| --------- | ----------------------------------------------------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| container | boolean                                               | `false` | Lays its children out in rows of `columns` columns; the items go inside it                                                                                                                                       |
| columns   | number                                                | `12`    | Columns in a row of a container                                                                                                                                                                                  |
| size      | `GridSize`                                            |         | An item's width: a number of columns, `"grow"` (share the rest of the row), `"auto"` (size to content) or one of those per breakpoint (`{ xs: 12, md: 6 }`); a missing breakpoint takes the next smaller one set |
| spacing   | `SpacingInput` \| `{ row?, column? }`                 | `"s"`   | Gap between the items of a container                                                                                                                                                                             |
| wrap      | boolean                                               | `true`  | Whether a container moves items that do not fit onto the next row                                                                                                                                                |
| autoSize  | boolean \| `GridSize` \| `(index, child) => GridSize` | `false` | Sizes the children of a container that have no `size`: `true` is `{ xs: 12, sm: 6, md: 4 }`, a size gives every child that size, a function sizes each child                                                     |
| style     | ViewStyle                                             |         |                                                                                                                                                                                                                  |

```tsx
<Grid container spacing="m">
  <Grid size={{ xs: 12, md: 6 }}>…</Grid>
  <Grid size={{ xs: 12, md: 6 }}>…</Grid>
</Grid>
```

### GridLayout

Places its children on a grid of cells from layout data, as a dashboard or a detail page does: each
child, matched by its `key`, takes the columns (`x`, `w`) and rows (`y`, `h`) its entry in `layout`
names. Cells left empty stay empty. An item is as tall as its rows (`h × rowHeight + (h − 1) × gap`);
content taller than that scrolls inside it, except an overflow of up to `gap` (a 56 dp button in a
48 dp row), which is drawn as it is, with no scroll bar (on the web; where only a `ScrollView`
scrolls it is clipped). The item's element tree does not change with its content, so a child keeps its
state as it grows. Below `stackBelow` the children stack full width in
reading order (rows top to bottom, then left to right), each at its content's height.

Placement needs no measured width: each item's left and right edges are percentages of the grid's
width plus a dp margin, and its top and height are dp from the rows. The grid prerenders at width 0
and follows its container by itself. A `GridLayout` inside an item lays out on that item's width;
with as many `columns` as the item spans, its cells are about as wide as the outer grid's (exactly,
in an item with no padding; padding narrows them). A child with no
entry in `layout`, or an entry with no child, renders nothing; out-of-range entries are clamped
into the grid.

| Prop       | Type               | Default    | Description                                                                                                                                              |
| ---------- | ------------------ | ---------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| layout     | `GridLayoutItem[]` | (required) | `{ id, x, y, w, h, auto?, fill?, bounded? }` per child, `id` = the child's `key`                                                                         |
| columns    | number             | `12`       | Columns the width is divided into                                                                                                                        |
| rowHeight  | number             | `48`       | Height of one row, in dp                                                                                                                                 |
| gap        | number             | `16`       | Space between columns and between rows, in dp                                                                                                            |
| stackBelow | `SizeClass`        | `"medium"` | Below this window size class, the children stack                                                                                                         |
| fillHeight | number             |            | The height the items marked `fill` reach the bottom of; left out, the grid takes its parent's (`flex: 1`) and measures it                                |
| fitRows    | number             |            | Divide that height into this many rows, gaps included (`fitRowHeight`): `rowHeight` is the least a row gets                                              |
| floating   | `{ id, corner }[]` |            | Children drawn over the grid at a corner (`"bottomRight"`, `"bottomLeft"`, `"topRight"`, `"topLeft"`), `spacing.m` in from the edges; they take no cells |
| showCells  | boolean            | `false`    | With `editable`: draw the empty cells while nothing is dragged                                                                                           |
| style      | ViewStyle          |            |                                                                                                                                                          |

An item with `auto` is as tall as its content, measured in dp: `h` is only what the item shows before
the measure, not a least height. What is under it moves by the dp it grew or shrank (not by whole
rows), in the columns it covers, in reading order; an auto item whose content is hidden (0 dp) takes
no height and no gap, and what is under it rises into its place. An auto item does not scroll; give
its child `flexGrow: 1` (not `flex: 1`) to fill what it has. An item with `bounded` is exactly its
rows tall, clipped, with no scroll view: its child is given the height and scrolls by itself (a list,
a table; `flex: 1` fills it), also below `stackBelow`. An item with `fill` is the last one down in its columns: it reaches the bottom of the grid
(`fillHeight` under its top, never less than its own rows) and is bounded like a `bounded` one, so
its child scrolls by itself. Several items may fill if their columns do not touch; of two that share a
column only the lower fills, the other is drawn as any item. With `fitRows` a row is
`max(rowHeight, floor((height − gap × (fitRows − 1)) / fitRows))` tall, so `fitRows` rows fill the
height and a layout of more rows is taller than it; without a `fillHeight` the height is the one the
parent gives the grid (`flex: 1`), which the rows never grow.
Below `stackBelow` the items take their content's height, with `gap` between those that have one (an
item 0 dp tall takes none); an auto item as any item does, a `fill` item takes
`flex: 1` with its rows as its least height, and floating children stay at the grid's corner; `fitRows`
applies only with a `fillHeight`.
`editable` draws every item at its saved rows and ignores `auto`, `fill`, `fillHeight`, `fitRows` and `floating`.

Helpers, for code that edits layouts: `clampGridItem(item, columns)` (whole cells, inside the
columns), `gridLayoutHeight(layout, rowHeight, gap)` (the bottom of the lowest item),
`gridReadingOrder(layout)` (the stacking order), `gridRowsFor(height, rowHeight, gap)` (the rows
a height in dp takes, rounded up), `settleGridItems(layout, measuredRows)` (the layout with its
auto items grown to the rows measured and what they cover pushed down) and `settleGridPixels(layout, heights, rowHeight, gap)` (each item's `top` and `height` in dp, from the
heights measured for the auto items; what `GridLayout` draws), `settledGridHeight(settled, gap)` (its
bottom), `gridFillIds(layout)` (the items that fill) and `fitRowHeight(available, fitRows, rowHeight, gap)`.

```tsx
<GridLayout
  layout={[
    { id: "details", x: 0, y: 0, w: 6, h: 4 },
    { id: "notes", x: 0, y: 5, w: 12, h: 2 },
  ]}
>
  <Paper key="details" style={{ flexGrow: 1 }}>
    …
  </Paper>
  <Paper key="notes" style={{ flexGrow: 1 }}>
    …
  </Paper>
</GridLayout>
```

### AspectRatio

| Prop  | Type             | Default | Description                        |
| ----- | ---------------- | ------- | ---------------------------------- |
| ratio | number           | `1`     | Width ÷ height — `16 / 9`, `4 / 3` |
| width | ViewStyle values | `100%`  |                                    |

Plus every `Box` prop except `height`.

### Page

The root of a screen: it fills its parent (`flex: 1`) on the `background` colour and pads its content. With
`scroll` it is a `ScrollView` and the padding goes in its `contentContainerStyle`, so the scrollbar stays at the
edge and a short page still fills the height. With `maxWidth` the content is centred and takes the full width up
to it, inside the padding: for a form or a detail page on a wide window.

| Prop     | Type                       | Default | Description                                                       |
| -------- | -------------------------- | ------- | ----------------------------------------------------------------- |
| children | `ReactNode` (required)     |         | The page: usually a `PageHeader`, then content                    |
| scroll   | `boolean`                  | `false` | Scrolls the content                                               |
| padding  | `SpacingValue` (token\|px) | `"m"`   | Space around the content                                          |
| maxWidth | `number`                   |         | The widest the content gets, centred; left out, it fills the page |
| testID   | `string`                   |         |                                                                   |

### PageHeader

The head of a page. A row with an optional back arrow (`IconButton arrow-left`) and `avatar`, then the title
(`headlineSmall` in `primary`, `testID="page-title"`) under its `overline` (`labelMedium` in `onSurfaceVariant`)
with `status` beside it, and the `actions` at the end; `toolbar` is a row below, `s` from the title. It has no outer
padding of its own, only `m` below it before the content: put it in a `Page`, whose padding is the inset of the
header and of what follows, so both start at the same edge. `variant="hero"` puts all of it in a `Paper` of elevation 2: the head of a record's detail
page, with its `Avatar`, its kind as the overline, its name with a `StatusBadge`, and its actions. On a narrow
width the actions wrap onto a line of their own below the title, still at the end, and the title stays on one
line, cut with an ellipsis when it does not fit. `variant="card"` is a list page's header: an elevation-1 `Paper`
(the palette's card shadow) padded 12/16, the title in the headline's face at 20/28 in `onSurface`, the row centred
with the actions at its end. Neither card takes a gap below it.

| Prop            | Type                          | Default                              | Description                                                                                                                                                                                                               |
| --------------- | ----------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| title           | `string`                      |                                      | The page's name; left out, no heading is drawn                                                                                                                                                                            |
| overline        | `string`                      |                                      | A short caption above the title, such as the kind of record                                                                                                                                                               |
| status          | `ReactNode`                   |                                      | Beside the title, usually a `StatusBadge`                                                                                                                                                                                 |
| tags            | `ReactNode`                   |                                      | After the title and the status, in the same row: a row of `Chip` tags                                                                                                                                                     |
| subtitle        | `ReactNode`                   |                                      | A line under the title: text is `bodyMedium` in `onSurfaceVariant`, any other node (a rating, a link) as it is                                                                                                            |
| avatar          | `ReactNode`                   |                                      | Before the title block, usually an `Avatar`                                                                                                                                                                               |
| onBack          | `() => void`                  |                                      | Draws the back arrow before the title                                                                                                                                                                                     |
| backLabel       | `string`                      | `"Back"`                             | Accessible name of the back arrow                                                                                                                                                                                         |
| backIcon        | glyph name                    | `"arrow-left"`                       | The back control's glyph (`"chevron-left"` for a chevron)                                                                                                                                                                 |
| titleColor      | `"primary" \| "onSurface"`    | `"primary"`, `"onSurface"` in a card | The title's colour role                                                                                                                                                                                                   |
| titleSize       | `"default" \| "compact"`      | `"default"`                          | `compact` draws the title at 20/28, as a card does, in any variant                                                                                                                                                        |
| statusPlacement | `"title" \| "block"`          | `"title"`                            | `block` draws `status` and `tags` after the whole heading (title and subtitle), centred on it, so a tall tag does not stretch the title's row; the heading then takes no more room than its text, so they stay next to it |
| backColor       | `ColorRole`                   | neutral                              | The colour role of the back control                                                                                                                                                                                       |
| actions         | `ReactNode`                   |                                      | At the end of the title row                                                                                                                                                                                               |
| toolbar         | `ReactNode`                   |                                      | A row below the title: filters, a search, tabs                                                                                                                                                                            |
| variant         | `"plain" \| "hero" \| "card"` | `"plain"`                            | No surface; an elevation-2 `Paper`; an elevation-1 `Paper` padded 12/16                                                                                                                                                   |
| hero            | `boolean`                     | `false`                              | Deprecated: `variant="hero"`. Ignored when `variant` is given                                                                                                                                                             |
| testID          | `string`                      |                                      | On the root: the band, or the `Paper` as hero or card                                                                                                                                                                     |

```tsx
<Page scroll>
  <PageHeader
    variant="hero"
    overline="Customer"
    title="Mario Rossi"
    avatar={<Avatar name="Mario Rossi" />}
    status={<StatusBadge label="Active" type="success" />}
    onBack={goBack}
    actions={<Button variant="tonal">Edit</Button>}
  />
  …
</Page>
```

As `"plain"` the header sits flush with the content under it, both inset by the `Page`:

```tsx
<Page>
  <PageHeader
    title="Customers"
    actions={<Button iconName="plus">New</Button>}
  />
  <CustomerTable />
</Page>
```

### PageTransition

Wraps a page so that moving between screens is a soft arrival rather than a cut: when `transitionKey` changes
the content goes from transparent and 8 px low to opaque and in place, in `medium1` with
`emphasizedDecelerate`. The first render is not animated, and under reduced motion the change is instant.
The content is not remounted, the key only starts the animation. It fills its parent (`flex: 1`). Opacity and
transform are applied only while it runs: at rest the wrapper carries neither, so a `position: fixed` descendant
still sizes against the window on the web.

| Prop          | Type                   | Default | Description                                                        |
| ------------- | ---------------------- | ------- | ------------------------------------------------------------------ |
| transitionKey | `string` (required)    |         | Identifies the page shown; when it changes the content animates in |
| children      | `ReactNode` (required) |         | The page                                                           |
| testID        | `string`               |         |                                                                    |

```tsx
<PageTransition transitionKey={pathname}>
  <Outlet />
</PageTransition>
```

### AbsoluteCenter

Centres its child in the parent's box, out of the normal flow: it fills the parent with absolute
positioning and centres inside, so the parent's own content is not pushed around (a spinner over a
card, a badge over an image). The parent needs a size of its own. The layer itself is not pressable
(`pointerEvents: "box-none"`), only the child is, so what lies under it stays reachable.

| Prop | Type                                   | Default | Description                                                                                                                           |
| ---- | -------------------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| axis | `"both" \| "horizontal" \| "vertical"` | `both`  | The axis the child is centred on; on the other it keeps its normal place (the start, or the full width of a vertically centred child) |

Plus every `View` prop.

```tsx
<Box height={200} width={360} background="surfaceContainerLow">
  <Typography variant="titleSmall">Quarterly report</Typography>
  <AbsoluteCenter>
    <CircularProgress size={40} />
  </AbsoluteCenter>
</Box>
```

### Break

Lets its child out of the padding of its container: a negative margin of the same size, per edge, so an
image or a divider runs edge to edge inside a padded `Box` or `Paper`. Give each edge the padding it
should cancel.

| Prop        | Type           | Default | Description                                                    |
| ----------- | -------------- | ------- | -------------------------------------------------------------- |
| inline      | `SpacingValue` |         | Breaks out on both horizontal edges: a spacing token or px     |
| block       | `SpacingValue` |         | Breaks out on both vertical edges: a spacing token or px       |
| inlineStart | `SpacingValue` |         | Breaks out at the start edge (left in LTR); wins over `inline` |
| inlineEnd   | `SpacingValue` |         | Breaks out at the end edge (right in LTR); wins over `inline`  |
| blockStart  | `SpacingValue` |         | Breaks out at the top; wins over `block`                       |
| blockEnd    | `SpacingValue` |         | Breaks out at the bottom; wins over `block`                    |

Plus every `View` prop; `style` is merged after the margins.

```tsx
<Box padding={16} gap={8}>
  <Typography variant="bodyMedium">
    Padding keeps the text off the edge.
  </Typography>
  <Break inline="m">
    <Image source={photo} alt="Line 4" />
  </Break>
</Box>
```

### ScrollArea

A scrollable area with scrollbars drawn from the theme instead of the platform's: the native indicators
are hidden and a track and a thumb take their place, on web and native alike. The thumb is as long as
the visible share of the content, follows the scroll offset and can be dragged; a press on the track
scrolls a page. Keyboard, wheel and touch scrolling stay the platform's own, because the content sits
in a real `ScrollView`. The scrollbars are laid over the content, not beside it: pad the content
(`contentContainerStyle`) by `scrollbarSize` where they must not cover it.

| Prop                  | Type                                        | Default    | Description                                                                                                                                                                                                                                                                                                           |
| --------------------- | ------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| orientation           | `"vertical" \| "horizontal" \| "both"`      | `vertical` | The axis that scrolls. `both` nests a horizontal scroll view in a vertical one, so the content may overflow either way                                                                                                                                                                                                |
| type                  | `"auto" \| "always" \| "scroll" \| "hover"` | `auto`     | When the scrollbars show: `auto` whenever the content overflows; `always` even when it does not; `scroll` while scrolling or dragging, and `scrollHideDelay` after; `hover` while the pointer is over the area (web) and while scrolling or dragging. Without a pointer, as on a phone, `hover` behaves like `scroll` |
| scrollbarSize         | number                                      | `10`       | Thickness of the scrollbar, in dp: raise it on touch screens for a bigger grab area                                                                                                                                                                                                                                   |
| scrollHideDelay       | number (ms)                                 | `600`      | How long a `scroll` or `hover` scrollbar stays after the last scroll, drag or hover                                                                                                                                                                                                                                   |
| height                | DimensionValue                              |            | Fixed height of the area. Left out, it sizes to the content, up to `maxHeight`                                                                                                                                                                                                                                        |
| maxHeight             | DimensionValue                              |            | The height at which the content starts to scroll                                                                                                                                                                                                                                                                      |
| width                 | DimensionValue                              |            | Fixed width of the area                                                                                                                                                                                                                                                                                               |
| onScroll              | (event) => void                             |            | Called on every scroll, like `ScrollView`'s. With `orientation="both"` the event carries both axes' offset, content size and layout measurement                                                                                                                                                                       |
| style                 | ViewStyle                                   |            | Style of the outer view; the scrollbars are laid over it                                                                                                                                                                                                                                                              |
| contentContainerStyle | ViewStyle                                   |            | Style of the view wrapping the children inside the scroll view (padding, `flexGrow`)                                                                                                                                                                                                                                  |
| slotStyles            | `{ track?, thumb? }`                        |            | Style overrides for the track and the thumb, merged after their own                                                                                                                                                                                                                                                   |
| ref                   | `Ref<ScrollView>`                           |            | The scroll view (the vertical one, or the horizontal one for `orientation="horizontal"`): `scrollTo`, `scrollToEnd`, …                                                                                                                                                                                                |
| testID                | string                                      |            | The scroll view gets `${testID}-viewport` (`-viewport-x` for the horizontal one of `both`), each scrollbar `${testID}-scrollbar-vertical` or `-horizontal`, its thumb `${testID}-thumb-vertical` or `-horizontal`                                                                                                     |

Plus the other `ScrollView` props, passed on to the scroll view (not `horizontal`, the scroll
indicators, `scrollEventThrottle`, `style` and `contentContainerStyle`, which `ScrollArea` owns). With
`both`, when both scrollbars are drawn each track stops short of the corner they share. The scrollbar
is hidden from assistive technology; the content is scrolled as any `ScrollView`.

```tsx
<ScrollArea
  maxHeight={240}
  type="hover"
  contentContainerStyle={{ paddingRight: 12 }}
>
  {items}
</ScrollArea>
```

### Visible

Shows its children only while every condition holds: your own (`when`) and the window's size class
(`above`, `below`, `only`). The size classes are the M3 window size classes `Grid` also uses, mobile
first: `compact` from 0 dp, `medium` from 600, `expanded` from 840, `large` from 1200 and `extraLarge`
from 1600.

| Prop        | Type                       | Default | Description                                                                                                                                                                         |
| ----------- | -------------------------- | ------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| when        | boolean                    | `true`  | A condition of your own; the children show only while it holds                                                                                                                      |
| above       | `SizeClass`                |         | Shows from this size class up: `"medium"` is medium, expanded, large and extraLarge                                                                                                 |
| below       | `SizeClass`                |         | Shows only on size classes smaller than this one: `"medium"` is compact only                                                                                                        |
| only        | `SizeClass \| SizeClass[]` |         | Shows only on this size class, or on any of these                                                                                                                                   |
| fallback    | ReactNode                  |         | Rendered in place of the children while they are not shown                                                                                                                          |
| keepMounted | boolean                    | `false` | Hides the children with `display: "none"` instead of unmounting them, so their state survives; they are then wrapped in a `View` (laid out as if it were not there while they show) |
| children    | ReactNode                  |         |                                                                                                                                                                                     |

The class is read through `useBreakpoint`, which is safe to prerender: while a static page hydrates the
class is `compact`, then the real one. Under a `ViewportProvider width={360}` it is worked out from that
width instead of the window's.

```tsx
<Visible
  above="expanded"
  fallback={<NavBar items={items} activeId={tab} onClick={setTab} />}
>
  <NavigationRail items={items} activeId={tab} onItemPress={setTab} />
</Visible>
```

#### useBreakpointValue

`useBreakpointValue(values, fallback)` picks a value by size class: the one set for the current class,
or else for the largest class below it that has one (mobile first, like `Grid`). `fallback` is what a
window smaller than every class set gets; without it the result may be `undefined`.

```ts
const columns = useBreakpointValue({ compact: 1, medium: 2, large: 4 }, 1);
```

`useBreakpoint(overrides?)`, which `Visible` uses, returns `{ width, sizeClass, atLeast(size) }`
(`atLeast("expanded")` is true on large windows too); `overrides` is a partial map of where the classes
start, for an app whose desktop layout begins at 1300.

---

## 8b. Drag and Drop

### DragDropProvider / Draggable / Droppable / useDragDrop

Drag and drop by touch and mouse on iOS, Android and the web, built on the responder system (no
gesture or animation dependency). The geometry is pure and tested on its own
(`internal/dragDrop.ts`: the zone under a point, the insertion index, the insertion line).

- **Lifting.** A touch lifts the item after resting 250 ms (moving more than 8 dp first is a
  swipe, left to the scroll view); a mouse lifts it after moving 4 px. A tap that did not lift calls
  `onPress`. The item is the handle, pressable content included: every press inside is watched in
  the capture phase, and a control that took it (a `Card`, a row with `onClick`) is taken over once
  the press rests or moves; the innermost draggable under the press is the one that lifts. With
  `handle` (a node drawn after `children`) only the handle lifts, the same way; a press elsewhere
  in the item is its content's own.
- **While dragging.** The item stays in place at 0.4 opacity; a preview (`preview`, else
  `children`, at the item's size) follows the pointer at the `PortalHost` with a raised shadow,
  its draggables and zones drawn inert. Zones and items are measured when the drag begins, and
  again when one of them lays out anew, unmounts, or scrolls with a `useDragScroll` view.
  The innermost zone under the pointer that `accept`s the item is the target, never a zone inside
  the dragged item; a 2 dp primary line marks the insertion point between its draggables. Escape
  cancels on the web; a touch lift emits `longPress` feedback.
- **The drop.** `onDragEnd({ active, over })`: `over` is `{ id, data, index }` or `null`;
  `index` counts the zone's draggables without the dragged one. With `orientation="wrap"`, for
  items that flow onto several rows, the row is the one nearest the pointer's `y` and the place in it
  comes from `x`; the insertion line is vertical, and at a row break stands at the start of the next row.
- **Scrolling.** On the web each item cancels its own touch moves once lifted, so the page does
  not scroll under it. `useDragScroll()`, spread on the `ScrollView`/`ScrollArea` around the zones,
  locks it while an item is held, scrolls it by itself within 48 dp of its top or bottom edge (up to
  16 dp per 16 ms, faster nearer the edge, stopping at the end of the content) and re-measures the
  zones as it scrolls. A zone or item whose layout changes during a drag is re-measured too
  (coalesced to one pass at a time); the dragged item's own preview keeps its grab point.
- **Position.** `over.rect` is the dragged item's preview relative to the zone's top-left corner
  and `over.zone` the zone's size: what a zone that places by position (a grid) snaps.
  `indicator={false}` turns the insertion line off for such a zone. `useDragState(select)` reads
  `{ active, over }` and re-renders only when `select`'s result changes.

| Component        | Props                                                                                                                                                                            |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DragDropProvider | `onDragEnd` (required), `onDragStart`, `onDragCancel`, `feedback` (`true`)                                                                                                       |
| Draggable        | `id` (required), `data`, `preview`, `handle`, `onPress`, `disabled`, `style`, `accessibilityLabel`                                                                               |
| Droppable        | `id` (required), `data`, `accept`, `orientation` (`"vertical"`, `"horizontal"`, `"wrap"`), `disabled`, `indicator` (`true`), `style`, `children` (node or `({ isOver, index })`) |
| Hooks            | `useDragDrop()` → `{ active }`, `useDragState(select)`, `useDragScroll()` → props for the scroll view                                                                            |

Not yet: horizontal auto-scroll, a keyboard way to move an item (a grid places by `over.rect`).

---

## 9. Component Index

**Foundations**: Typography, Divider, Paper, Card, Card.Title/Content/Cover/Actions, Icon, TouchableRipple
**Layout**: Box, Center, Stack/HStack/VStack, Spacer, Grid, GridLayout, AspectRatio, AbsoluteCenter, Break, Page, PageHeader, PageTransition, ScrollArea, Visible/useBreakpointValue
**Actions**: Button, ProgressButton, IconButton, Link, Clipboard/useClipboard, Download/useDownload, FAB, SpeedDial, ToggleButton, ToggleButtonGroup, ButtonGroup, SplitButton, Chip, ChipGroup, FilterDropdownChip, FilterButton, SortButton
**Inputs**: Input, InputArea, PasswordField, Editable, Select, Autocomplete, PinInput, Upload, Form (FormField, useForm, useFormField, useWatch, useFormState), FormControl, HelperText, Checkbox, CheckboxGroup, RadioButton/RadioGroup, Switch, Slider, NumberField, SearchBar, DateTimePicker/DatePicker/TimePicker, Rating, ChoiceCard/ChoiceCardGroup, WeekdayPicker, RecurrenceEditor, TokenTextEditor, RecipientInput, EmailComposer
**Data display**: Avatar, AvatarGroup, Badge, StatusBadge, Blink, DataGrid, TreeGrid, KanbanBoard, ActivityFeed, DayTimeline, StateMatrix, RecordCompare, RepeatableRows, MessageView, DevicePreview, EmailBlockRenderer, FlowCanvas, Table, ListItem, ListSection/ListSubheader, Tree, Tooltip, Accordion, Carousel, Stat, MetricTile, FunnelSteps, StatusTile, ScorePill, ValueLegend, ContactMethod, SegmentedProgress, StagePath, CaptionValue, Image, IFrame, CodeBlock/HighlightedCode, QrCode
**Feedback & overlays**: Snackbar, ToastProvider/useToast, Banner, Dialog, AlertDialog, Popover, HoverCard, BottomSheet, Menu, Portal/Portal.Host, Skeleton, CircularProgress, LinearProgress, EmptyState, Collapse
**Navigation**: AppBar, NavBar, NavigationRail, Drawer/DrawerItem/DrawerSection, Toolbar, Tabs, Breadcrumbs, Pagination, Stepper
**Drag and drop**: DragDropProvider/useDragDrop, Draggable, Droppable

---

## 10. Framework Selection Notes

Requirements this kit implies for a target framework:

- **Theming**: runtime light/dark token switch, component-level theme access (context/hook or CSS vars).
- **Cross-platform** (if keeping native + web): React Native / Expo, or split web (React/Vue/Svelte) + native.
- **Animation**: springs/timing for Switch, Tabs indicator, SpeedDial, Snackbar, BottomSheet, Carousel.
- **Overlays/portals**: Dialog, Popover, Menu, BottomSheet, Drawer, Tooltip need portal/z-index layering + outside-viewport positioning.
- **Icons**: a Material Community icon set (kebab-case names, outline variants).
- **SVG**: CircularProgress uses SVG stroke animation.
- **Accessibility**: roles + states across all interactive components.

If web-only: React + a headless primitive lib (Radix/Ark) + CSS-vars theming maps cleanly.
If keeping mobile: stay on Expo React Native, or React Native Web for shared code.
