---
"@its/glowup-ui": patch
---

`Select`: on iOS and Android the arrow sat on the field's right border, past its padding, because the value's block took the whole row. The block now shares the row with the arrow, keeps 8 dp from it, and a long value ends in "…" instead of pushing the arrow out.
