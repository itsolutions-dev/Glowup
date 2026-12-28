---
"@its/glowup-ui": minor
---

For the operations screens of the mockup (pipelines, scheduled sends, ERP sync), all opt-in and drawn as before without them.

`Menu` items take `iconTone` (a colour role: the icon alone in the role's accent, the label unchanged). `Select` options take `dot` (a colour role: an 8 px dot before the label, in the list and on the closed field).

`ChoiceCard` takes `onDisabledPress` (a disabled card reports its press and still chooses nothing). `Chip` takes `note` (a small caption after the label, not drawn for `xs`). `WeekdayPicker` takes `compact` (28 px circles; a disabled day in the outline colours instead of faded).

`StatusTile` takes `look="compact"` (a tile for a row of several, flush to its edges, its state chip tinted or, with the new `status.solid`, in the role's own colour), `onPress` (the whole tile pressable) and `selected` (a 2 px primary outline), and its action takes `brand` (the palette's gradient).
