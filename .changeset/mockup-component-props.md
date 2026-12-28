---
"@its/glowup-ui": minor
---

New props on existing components, all optional and defaulting to today's look: `Chip` takes `count`, `dot`, `tone` and `size="xs"` (a tag pill), and `ChipGroup` options pass the first three; `StatusBadge` takes `icon={false}` and `tabular`; `Avatar` takes `placeholder`; `ListItem` takes `selected` and `hoverActions` (shown on hover or focus, held while a menu opened from them is open, always shown on touch); `Stat` takes `onPress` and `tone`; `Button` takes `variant="dashed"`, and `brand` is allowed once per row of a list; `Slider` takes `color` and `valueLabel`; `NumberField` takes `format`; `Select` options take `description`, `trailing` and `tone`.
