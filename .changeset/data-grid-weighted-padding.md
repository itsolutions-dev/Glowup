---
"@its/glowup-ui": patch
---

DataGrid: a column with a `flex` weight takes its width from its weight alone, as its header does. The body cell's own padding used to add to its share, so with unequal weights the cells ended a few px off the header above them; the padding now goes round the content.
