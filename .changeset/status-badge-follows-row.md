---
"@its/glowup-ui": patch
---

`StatusBadge` follows the alignment of the row or column it is in. It set `alignSelf: "flex-start"` so it would not stretch in a column, which also beat a row's `align="center"`: next to a taller button the badge sat at the top. The pill now sits in a slot without `alignSelf`; it still keeps its own width in a column (on the left, as before) and is centred in a tall row.
