---
"@its/glowup-ui": patch
---

Fixes found by measuring the CRM on the web:

- **The focus ring shows for the keyboard only.** On the web a clicked `DrawerItem`, `NavigationRail` destination, `IconButton`, `Tree` row, `Slider` or `DataGrid` section header kept a blue ring until the next click elsewhere: they now draw it only when the browser would (`:focus-visible`, reached with Tab). On iOS and Android nothing changes.
- **A `DrawerItem`'s ring is drawn inside the pill**: in a collapsible `DrawerSection` the section clipped it at the sides.
- **A `Drawer` sheet lines up its title, body and buttons.** With `showCloseButton` or `actions` the title started 16px from the edge, the content 24px and the `actions` buttons 28px (a `Button`'s own 4px margin on top of the row's padding): all three now start at 24px.
- **A collapsed `Drawer` centres its icons on the web.** The browser's scrollbar took 10px from the 72px rail and the icons sat 5px left of centre, under a centred logo; collapsed, the list scrolls without drawing a bar.
- **An outlined `Button` is the size of a filled one.** Its 1px outline was added to the padding, so it stood 2px taller (50 against 48, 38 against 36 dense) beside a filled button.
- **Every text uses the palette's font.** With a brand palette (Databeasy's Roboto) a few came out in the system font: `Avatar` initials, a `Badge` count, an `Input`'s `prefix` and `suffix`, a `StatusBadge` label and a `Table` header. Sizes and weights are unchanged, and so is the default palette.
