---
"@its/glowup-ui": minor
---

`Drawer` takes `density`: `"dense"` fits a long menu, with a row every 36 px instead of 56 (a 32 px pill with 2 px of space above and below, so a hovered item does not touch the selected one), 20 px icons, tighter section titles and a 56 px rail when `collapsed`. Collapsible sections and groups work as before. Like `Button`, `Input` and `DataGrid`, it follows the `ThemeProvider`'s `density` when left out: an app that sets `density="dense"` on its `ThemeProvider` gets the compact drawer too; pass `density="normal"` on the `Drawer` to keep the old one.
