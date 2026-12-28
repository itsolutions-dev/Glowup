---
"@its/glowup-ui": minor
---

For the priorities and the incoming-call card of the mockup, both opt-in and drawn as before without them.

`Button` takes `surface="primary"` (a `text` button on a primary-coloured parent reads in `onPrimary`, its hover and press layers drawn over the primary instead of a light surface that hid the label; `getButtonColors` takes it as a fifth argument). `Dialog` takes `headerRule` (`false` leaves out the rule under the header and the room above it), and `slotStyles.overlay` (the layer holding the card, whose padding is its room from the window's edges). `StatusBadge` takes `look="pill"` (the pill of a list row: 11/3 padding, the label in the state's own colour at a medium weight). `Banner` takes `iconTone="soft"` (on a primary surface, the icon in the type's container colour, a tint that reads on the primary).
