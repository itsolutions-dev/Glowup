# Platform differences (totem / mobile / web)

One codebase (Expo RN + react-native-web) renders on three targets. Don't design for only one.

## Interaction model
- **Hover** is web-only. Never gate essential info or actions behind hover (a `Tooltip` is an
  enhancement, not the only path to something). On totem/mobile there is no hover.
- **Press/ripple** is the native feedback; `getStateColor` handles the state layer. Don't hand-roll
  opacity-on-press.
- **Keyboard** matters on web and on totem-with-keyboard: interactive components already expose
  roles/focus; preserve visible focus (`getGlowStyles` on bordered controls, `getFocusRing` on
  borderless ones), don't strip outlines.

## Touch targets
Totem and mobile are touch-first. Minimum ~48px target. `Chip size="small"` (24px) is a label, not
a comfortable touch target — don't use small chips as the primary tap area on touch surfaces.
`Button`, `FAB`, `ListItem` are already sized correctly; custom pressables must meet the minimum.

## Layout width
- **Totem**: large fixed viewport, viewed at distance → larger type (lean toward `title`/`headline`),
  generous spacing, fewer items per view. Don't port a phone layout unchanged.
- **Mobile**: single column, `fullWidth` inputs, `NavBar` for top-level nav, `BottomSheet`
  for actions (reachable), `FAB` for the primary action.
- **Web**: can use width — multi-column, `NavigationRail` or a static `Drawer` for top-level nav,
  `Tabs`, `Breadcrumbs`, `DataGrid` with more columns, `Menu`/`Popover` anchored to their trigger.

## Safe area
`FAB` already respects safe-area insets. Custom absolutely-positioned elements must account for
insets on mobile — prefer the components that handle it.

## What NOT to do
- One layout that only works on the target you tested. Check narrow (mobile) and wide (web/totem).
- Hover-only affordances as the sole way to reach an action.
- Fixed pixel widths that break the shared codebase across viewports.
