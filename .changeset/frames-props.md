---
"@its/glowup-ui": minor
---

New props on the frames of a screen, all optional and defaulting to today's look: `Tabs` items take `badge` (a count pill after the label) and `Tabs` takes `trailing` (content at the end of the bar); `PageHeader` takes `subtitle` and `tags`; `Dialog` takes `subtitle`, `headerActions`, `maxWidth`, `position="bottomEnd"` (a non-modal corner card: no `Modal`, no focus trap) and `scrim` (`"normal"`, `"light"` or `"none"`, which leaves the page usable around the card); `Banner` takes `items` (lines under the message, links when they have `onPress`), `dense` and `surface="primary"`. The `TabItem`, `DialogPosition`, `DialogScrim` and `BannerItem` types are exported.
