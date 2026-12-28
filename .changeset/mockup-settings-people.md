---
"@its/glowup-ui": minor
---

For the people and permissions screens of the mockup, all opt-in and drawn as before without them.

`Avatar` takes `initials` (the text drawn in place of the initials of the name); `AvatarGroup` people take `initials` too, and the group takes `showMore` (`false` draws no "+k" bubble for the people over `max`).

`Menu` items take `tone` (a colour role: the label and icon in the role's colour; `destructive` wins and a selected item keeps its own colour).

`DataGrid` takes `striped` (default `true`; `false` draws no zebra stripe).

`ListItem` takes `dense` (the 4 px the row keeps around its box are left out: a row 8 px shorter, flush with its list).

`StateMatrix` takes `variant="compact"` (30 px cells with a 6 px corner and 12 px between them, filled with 14% of the state's colour or its `fill`, a hairline under every row and a rule at the start of its key, medium column names, group headers in small spaced capitals, a warned row lightly tinted) and `inert` (cells drawn as they are but not pressable); `StateMatrixLegend` takes `variant="compact"` (bare tinted squares).
