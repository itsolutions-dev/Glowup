---
"@its/glowup-ui": patch
---

`Paper elevation={5}` is `surfaceContainerHighest`, as every other elevated surface has been since 0.13.0. `Paper` kept its own table of levels, where level 5 was still `surfaceDim`: darker than the page in dark mode, so the highest level looked like the lowest. It now reads the tone and the shadow from the same table as `Drawer` and `HoverCard`; the shadows are unchanged. A fractional `elevation` is rounded to the nearest level (it used to fall back to level 0 with no shadow).
