---
"@its/glowup-ui": minor
---

`Banner` takes `emphasis`: the first occurrence of that text in the message is drawn in bold (a figure in a sentence). `Select` takes `fieldTrailing`: the selected option's `trailing` (a currency chip, a count) is drawn on the closed field too, before the arrow. `ChoiceCard` takes `look="tile"`: a short centred tile for a few options side by side, title over note with no check or icon, the chosen one outlined at 2 px in primary over a faint primary tint with its note in primary. `NumberField` takes `prefix` and `suffix`: quiet text before and after the number inside the field (a currency sign, a unit). `ListItem` takes `hoverActionsLayout="stacked"`: the hover actions over the `action` in a column at the row's end instead of beside it. Each is opt-in: without it the component is drawn as before. The `Banner`, `Select`, `ChoiceCard`, `NumberField` and `ListItem` entries in `components.md` have the new rows.
