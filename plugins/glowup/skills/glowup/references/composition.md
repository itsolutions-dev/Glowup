# Composition

How to assemble screens so they read as intentional M3, not a card stack.

## Decide hierarchy first
Before any JSX, answer: **what is the ONE primary element of this screen?** (the intervention
being edited, the list being scanned, the form being filled). Everything else is secondary and
must look secondary. Techniques, in order of preference:
1. **Type scale** — primary gets a `headline*` variant, sections `title*`, content `body*`.
2. **Elevation** — primary in a `Paper elevation={2}`, context flat on `background`.
3. **Position & space** — primary first, with more surrounding space (`spacing.l`/`xl`).
Use color (`primary` role) for the primary *action*, not to paint the primary *region*.

## Sections without cards
A section = heading + separation, not a container:
```tsx
<View>
  <Typography variant="titleMedium">Sezione</Typography>
  <Divider style={{ marginVertical: theme.spacing.s }} />
  {/* content */}
</View>
```
Separate sections with `gap: theme.spacing.l` on the scroll container. Reach for `Paper`/`Card`
only when the block is a genuine grouped entity, not merely "the next part of the page."

## When Card IS right
- A grid/list of discrete entities the user picks or acts on as a unit (client tiles,
  intervention tiles). Use `Card variant="filled"` default, `outlined` for lower emphasis,
  `elevated` when it floats over content.
- A single hero entity summary at the top of a detail screen (often `Paper` is enough).
Not right: page sections, list rows, wrapping a form, wrapping another card.

## Density
This kit runs on totem (large, far viewing), mobile (thumb), and web (mouse). Default density is
comfortable: gutter `m` (16), section gap `l` (24). Don't cram; don't inflate everything to `xl`.
Lists use `ListItem`'s own spacing — don't add extra padding around each row.

## Forms
Group with headings + `Divider`, not nested cards. One `Input`/`Select`/etc. per line, full width
(`fullWidth`, the fields' default). Values, validation rules and submit go through `Form` +
`FormField`, not hand-rolled state. Actions (`Button`) go at the end, primary action `filled`,
secondary `text`/`outlined`. Validation surfaces inline (the field's `error` text) + a `Banner`
for form-level errors — not an `alert()`.

## Overlays — pick the right one
- Quick confirm → `AlertDialog`. Rich modal content → `Dialog`. Contextual actions off a control
  → `Menu`. Mobile action list / rich picker → `BottomSheet`. Small anchored info → `Popover` /
  `Tooltip`. Don't reach for `Dialog` for everything.

## Signature restraint
The kit's "glow" (`getGlowStyles`, `Card variant="glow"`, `Paper glow`) is the memorable accent.
Use it on the one element that deserves focus, not everywhere — spent everywhere it reads as noise.
