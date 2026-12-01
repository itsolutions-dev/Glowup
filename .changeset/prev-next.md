---
"@its/glowup-ui": minor
---

New component **`PrevNext`**: a label between a "previous" and a "next" arrow, the day, week or month a screen steps back and forth (the CRM hand-built it five times). A string `label` is drawn in `labelVariant` (default `labelLarge`), any other node as given; each side is disabled on its own (`previousDisabled`, `nextDisabled`) and named for screen readers (`previousLabel`, `nextLabel`, default "Previous" / "Next"); `size` (`small` | `medium`) sizes the two `IconButton`s, `fullWidth` puts them at the edges with the label centred. On iOS and Android the arrows reach the 48 dp touch target through their hit area, without growing the row; the label is a polite live region (Android, web) and a new string label is announced on iOS. `IconButton` gains `hitSlop`, passed to its `Pressable`.
