# Glowup Design Tokens

> **Sync note.** These values are copied from `@its/glowup-ui` **0.16.0**
> (`packages/ui/src/providers/theme.json`, `palettes.ts`, `brandPalettes.ts`, `ThemeProvider.tsx`;
> checked 2026-12-31) for standalone enforcement. If a token in the library source diverges from
> what's here, **the code wins** — update this file. Do not silently follow a stale value.

Colors are never pasted as literals into components. Read them from the theme:

```tsx
const { theme, toggleTheme, mode, setMode, palette, setPalette } = useTheme();
// theme.colors.primary, theme.colors.onSurface, theme.spacing.m, theme.shape.medium, theme.isDark, ...
```

## Color roles (M3)

Each `xxx` role pairs with `onXxx` for content drawn on top of it. Never put text on a
container without using its `on-` pair. The hex values below are the **baseline** palette; another
theme gives the same roles other values (see "Themes"), which is why code names roles, never hexes.

| Role | Light | Dark |
|---|---|---|
| primary / onPrimary | `#6750A4` / `#FFFFFF` | `#D0BCFF` / `#381E72` |
| primaryContainer / onPrimaryContainer | `#EADDFF` / `#21005D` | `#4F378B` / `#EADDFF` |
| secondary / onSecondary | `#625B71` / `#FFFFFF` | `#CCC2DC` / `#332D41` |
| secondaryContainer / onSecondaryContainer | `#E8DEF8` / `#1D192B` | `#4A4458` / `#E8DEF8` |
| tertiary / onTertiary | `#7D5260` / `#FFFFFF` | `#EFB8C8` / `#492532` |
| tertiaryContainer / onTertiaryContainer | `#FFD8E4` / `#31111D` | `#633B48` / `#FFD8E4` |
| error / onError | `#B3261E` / `#FFFFFF` | `#F2B8B5` / `#601410` |
| errorContainer / onErrorContainer | `#F9DEDC` / `#410E0B` | `#8C1D18` / `#F9DEDC` |
| background / onBackground | `#FEF7FF` / `#1D1B20` | `#141218` / `#E6E1E5` |
| surface / onSurface | `#FEF7FF` / `#1D1B20` | `#141218` / `#E6E1E5` |
| surfaceVariant / onSurfaceVariant | `#E7E0EC` / `#49454F` | `#49454F` / `#CAC4D0` |
| outline / outlineVariant | `#79747E` / `#CAC4D0` | `#938F99` / `#444746` |
| surfaceContainerLow/Container/High/Highest | `#F7F2FA`/`#F3EDF7`/`#ECE6F0`/`#E6E0E9` | `#1D1B20`/`#211F26`/`#2B2930`/`#36343B` |
| surfaceDim | `#DED8E1` | `#0F0D13` |
| inverseSurface / inverseOnSurface | `#322F35` / `#F5EFF7` | `#E6E0E9` / `#322F35` |
| inversePrimary / surfaceTint | `#D0BCFF` / `#6750A4` | `#6750A4` / `#D0BCFF` |
| scrim / shadow | `#000000` / `#000000` | `#000000` / `#000000` |

**Status roles** — the same in every palette, so "success" never changes with the brand:

| Role | Light | Dark |
|---|---|---|
| success / onSuccess | `#206C2B` / `#FFFFFF` | `#8DD88E` / `#00390C` |
| successContainer / onSuccessContainer | `#A9F5A8` / `#032100` | `#005316` / `#A9F5A8` |
| warning / onWarning | `#7C5803` / `#FFFFFF` | `#F0BF6D` / `#412D00` |
| warningContainer / onWarningContainer | `#FFDEAE` / `#261A00` | `#5E4100` / `#FFDEAE` |
| info / onInfo | `#00658C` / `#FFFFFF` | `#82CFFF` / `#00344B` |
| infoContainer / onInfoContainer | `#C6E7FF` / `#001E2D` | `#004C6A` / `#C6E7FF` |
| neutral / onNeutral | `#575F68` / `#FFFFFF` | `#BFC7D1` / `#2A3139` |
| neutralContainer / onNeutralContainer | `#DBE3ED` / `#151C23` | `#404850` / `#DBE3ED` |

Components take these as a `color` role name: `primary`, `secondary`, `tertiary`, `error`,
`success`, `warning`, `info`, `neutral` (`<Button color="error">`, `<Chip color="success">`).

**Chart colors** live in `theme.charts`, fixed across palettes: `categorical` (8 colors, used in
order, never cycled), `sequential` (13 steps), `diverging` (`negative`, `neutral`, `positive`).

**Semantic use, not decorative:**
- `primary` = the single most important action per view. Not a brand splash on everything.
- `secondary` / `tertiary` = supporting emphasis; `tertiaryContainer` also marks a selected `Chip`.
- `error` family = failure/destructive only. Never as an accent color.
- `success` / `warning` / `info` / `neutral` = state of a thing (`StatusBadge`, `Snackbar`, `Banner`), not decoration.
- Surface elevation is expressed with `surfaceContainer*` tones (via `Paper elevation`), not with hardcoded shadows.

**Banned regardless of mode:** `#D97757` and any terracotta/warm-clay accent; purple→cyan mesh
gradients; any hex not resolvable to a role above. These are AI-default tells and aren't in the palette.

## Typography scale

`fontFamily: System` in the baseline palette (a brand theme names its own font). Size is chosen by
the `variant` prop on `<Typography>`, never by a raw `fontSize`.

| Variant | Size/Line (weight) | Use |
|---|---|---|
| displayLarge/Medium/Small | 57/64, 45/52, 36/44 (400) | Hero numerals, splash — rare in an app |
| headlineLarge/Medium/Small | 32/40, 28/36, 24/32 (400) | Screen title, section opener |
| titleLarge/Medium/Small | 22/28 (400), 16/24 (500), 14/20 (500) | Card/section titles, list headers |
| bodyLarge/Medium/Small | 16/24, 14/20, 12/16 (400) | Running text, descriptions |
| labelLarge/Medium/Small | 14/20, 12/16, 11/16 (500) | Buttons, chips, captions, data labels |

`Typography variant` also takes aliases: `h1`–`h3` = display Large/Medium/Small, `h4` =
headlineLarge, `h5` = headlineSmall, `h6` = titleLarge, `subtitle1`/`subtitle2` = title
Medium/Small, `body1`/`body2` = body Large/Medium, `caption` = bodySmall, `button` = labelLarge,
`overline` = labelSmall. The default is `body1`.

Hierarchy comes from *variant choice*, not from bolding body text or bumping raw sizes.

## Spacing

`xs:4  s:8  m:16  l:24  xl:32`. Every `padding`, `margin`, `gap` uses one of these (via
`theme.spacing.*`). No `13`, no `20`, no `10`. Default gutter is `m` (16); section separation `l` (24).

## Shape (corner radius)

`small:8  medium:12  large:16  extraLarge:28` (via `theme.shape.*`). `Card` uses `medium`, `Paper`
`large`, `Dialog` and `BottomSheet` `extraLarge`. No arbitrary radii.

## Themes

A theme is a **palette** passed to the provider. Light/dark is a separate axis (`mode`).

- **Which exist** (`palettes`): `baseline` ("Velvet violet", the table above), the two brand
  palettes `databeasy` and `inxpire`, and 19 Material hues (`red`, `pink`, `purple`,
  `deepPurple`, `indigo`, `blue`, `lightBlue`, `cyan`, `teal`, `green`, `lightGreen`, `lime`,
  `yellow`, `amber`, `orange`, `deepOrange`, `brown`, `grey`, `blueGrey`). A custom one:
  `createPalette(seed, { id, name, chroma })`.
- **How it is applied**: `<ThemeProvider initialPalette={palettes.inxpire}>` at the app root
  (read once on mount); switch at runtime with `useTheme().setPalette(palettes.databeasy)`.
  Light/dark: `initialMode` (`"system"` by default) or controlled `mode` + `onModeChange`;
  `toggleTheme()` / `setMode()` at runtime. Check the scheme with `theme.isDark`.
- **Fonts to load** — the library only *names* the font faces; the app loads them with
  `expo-font` under exactly these names, and on iOS/Android **before the first render** (render
  nothing until they are loaded), otherwise Android keeps the widths measured with the stand-in
  font and labels come out cut.
  - `databeasy` → Roboto: `Roboto_400Regular`, `Roboto_500Medium`, `Roboto_700Bold`
  - `inxpire` → Geist: `Geist_400Regular`, `Geist_500Medium`, `Geist_600SemiBold`
  - `baseline` and the Material hues → the system font, nothing to load.
- **What a theme changes**: every color role except the status roles (a brand palette also has
  its own `error`); the type scale where the palette overrides it (font family; `databeasy`:
  headlineLarge/headlineSmall bold, titleLarge medium; `inxpire`: displayLarge 56/67,
  displayMedium 40/48, display/headline medium with tighter tracking, titleLarge 20/28 semibold);
  the icon set (`inxpire` draws Eva icons where one is mapped, Material otherwise).
- **What it does not change**: spacing, shape, the status roles, `theme.charts`, shadows.
  A layout built on tokens needs no change when the palette changes.

Consequences for code: never compare against a hex from the table (it is baseline only); never
set `fontFamily` or `fontWeight` by hand (in a brand theme the weight is a font face); draw icons
through the library (`Icon`, `iconName`, `icon` props) so the theme's icon set applies.

## Utilities (use instead of rolling your own)

- `useTheme()` → `{ theme, toggleTheme, mode, setMode, palette, setPalette }`. `theme.isDark` is
  the scheme showing; `mode` is the one chosen (`"light"`, `"dark"` or `"system"`).
- `getStateColor(bg, on, state)` → hover/focus/press state-layer over a base (8% / 10% / 12%). Use
  for custom interactive surfaces instead of hand-mixing opacity.
- `getGlowStyles(theme, isActive, error?)` → the M3 focus glow for a control that has a border
  (pass the error message as third argument for the error color).
- `getFocusRing(theme, error?)` → a focus ring that does not change layout, for borderless
  controls (buttons, chips, tabs).
- `Box` / `Stack` / `Spacer` / `Grid` take token names directly (`spacing="m"`, `radius="medium"`,
  `background="surfaceContainer"`), so layout code needs no `StyleSheet` numbers.
