---
"@its/glowup-ui": minor
---

The pieces a branded app needs to look and move like a Material 3 product:

- **Motion tokens and `useMotion()`.** The theme carries `theme.motion` with the Material 3 durations (`short1` to `long2`) and easing curves (`standard`, `standardDecelerate`, `standardAccelerate`, `emphasizedDecelerate`, `emphasizedAccelerate`). `useMotion()` returns `duration(name)` in milliseconds (`0` while the OS asks for reduced motion), `easing(name)` as an `Easing` function for `Animated.timing`, and `reduced`. Exported with the `MotionDuration`, `MotionEasing` and `ThemeMotionTokens` types.
- **Overlays use the motion tokens and honour reduce motion.** `Dialog`, `Drawer` (sheet), `BottomSheet`, `Popover`, `Snackbar`, `Accordion` and `Collapse` animate with `theme.motion` instead of fixed numbers, and open and close instantly when the OS asks for reduced motion. A leaving overlay takes no presses.
- **New component `PageTransition`.** Fades and raises its content in when `transitionKey` changes (usually the pathname); reduce motion shows the new page at once.
- **Palette `shape` and `gradient`.** A `ThemePalette` can set `shape` (corner radii merged per token over the defaults) and `gradient` (`[from, to]`, read as `theme.gradient`, `null` without one). `Button` takes `brand` to fill a `filled` button with the gradient, and `Drawer` takes `selectedStyle="brand"` to draw the selected item with it; without a gradient both stay as they were. The Databeasy brand palette sets both.
- **Named icon sizes.** `Icon` `size` takes `"small"`, `"medium"`, `"large"` or `"xlarge"` (`theme.iconSize`, exported as `IconSize`) as well as pixels. `colorRoleTokens(theme, role)` and its `ColorRoleTokens` type are exported, the four tokens (`main`, `onMain`, `container`, `onContainer`) a control paints a colour role with.
- **New components `Page` and `PageHeader`.** `Page` is the root of a screen on the `background` colour (`scroll`, `padding`). `PageHeader` is its title row: `title`, `overline`, `status`, `avatar`, `onBack` and `backLabel`, `actions`, `toolbar`, and `hero` for a detail page's elevation-2 header; the actions wrap and a long title is ellipsized.
