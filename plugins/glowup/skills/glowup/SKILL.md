---
name: glowup
description: Use when building, editing, reviewing, or scaffolding any frontend UI on the Glowup component library — Expo React Native + react-native-web, Material Design 3 (Material You). Triggers on Glowup, ANT frontend, totem/mobile/web screens built on this kit, or any request to write .tsx that renders app UI in these projects. Enforces the existing design system instead of inventing style: reuse existing components, derive every value from design tokens, and compose real hierarchy instead of stacking cards.
---

# Glowup

> Describes `@its/glowup-ui` **0.16.0** — last aligned with the library source on 2026-12-31. If the installed version is newer, the library's `packages/ui/src/index.ts` is the list of record.

You are working inside an **existing** design system. Your job is NOT to invent an aesthetic — palette, typography, spacing, and shape are already fixed (see `references/tokens.md`), and 127 components already exist (see `references/components.md`; props and defaults in `references/glowup-spec.md`). Slop here does not look like "generic startup landing page"; it looks like **a developer reimplementing what the kit already provides, with hardcoded values, laid out as an undifferentiated stack of cards.** Those three failures are the whole target of this skill.

## When this applies

Any task that produces or edits `.tsx` rendering UI in a Glowup project (ANT, the industrial totem/kiosk, inXpire web/mobile), or any review/audit of such code. If the task is backend, data, or non-UI, this skill does not apply.

## Modes

- **build** (default): compose new UI. Follow the flow below.
- **audit**: given existing `.tsx`, report violations against the three gates. Do not rewrite unless asked; list findings with file/line and the fix.
- **map**: given a requirement/screen description, output which Glowup components to use and how they compose — no code. Useful before writing anything.

## Build flow

1. **Map before writing.** For each piece of the UI, name the Glowup component that covers it (`references/components.md`). Do not open the editor until every element maps to a component or is explicitly justified as a genuine gap.
2. **Compose hierarchy, not a card pile.** Decide the ONE primary element of the screen and the reading order. Sections are made with `Typography` variants + `Divider` + spacing, not by wrapping everything in `Card`. See `references/composition.md`.
3. **Derive every value from tokens.** Colors from the theme via `useTheme()`, spacing/shape from the token scale. Zero literal hex, zero magic numbers. See `references/tokens.md`.
4. **Cover the real states.** Any data-backed surface needs loading (`Skeleton`), empty (`EmptyState`), and error paths. Interactive controls need `disabled`.
5. **Run the gates** (below) before delivering. Any FAIL → fix, don't ship.

## The three gates (hard, pass/fail)

These are the reason the skill exists. Full detail and examples in `references/anti-patterns.md`.

### Gate 1 — No reinvention
A hand-rolled component is a FAIL when Glowup already covers it. Before writing a custom `View`+`Pressable`+styles block, check `references/components.md`. Common violations: custom pressable where `Button`/`Card onClick` exists; custom dialog where `Dialog`/`AlertDialog`/`BottomSheet` exists; hand-built table where `Table`/`DataGrid` exists; mapped `<View>` rows where `ListItem` exists; custom dropdown where `Select`/`Menu` exists; custom pill where `Chip`/`StatusBadge` exists.
**Escape hatch:** a custom component is allowed ONLY after you state, in one line, which Glowup primitive is missing and why the existing ones can't compose to cover it.

### Gate 2 — Token discipline
Every color, spacing, radius, and type size comes from the system. FAIL on: any literal hex in styles; `padding`/`margin`/`gap` values outside `{4,8,16,24,32}`; `borderRadius` outside `{8,12,16,28}`; font sizes set by hand instead of a `Typography variant`. Colors are read from `theme` (via `useTheme()`), never pasted. Specifically banned: `#D97757` and warm-clay/terracotta accents, purple-cyan mesh gradients — these are AI-default tells and are not in the palette anyway.

### Gate 3 — No card-dump / flat hierarchy
FAIL when the screen is a vertical stack of `Card`s of equal visual weight, or when a homogeneous list is rendered as N cards. Rules: `Card` is for a **grouped, actionable entity** (a discrete unit the user acts on as a whole), not for "a section of the page" and not for "each row of a list." Homogeneous lists → `ListItem`, `Table` or `DataGrid`. Page sections → heading (`Typography` title variant) + `Divider`/spacing. Every screen has exactly one primary element that is visually dominant; if everything has equal weight, hierarchy is missing.

## Notes

- Theme access is runtime and reactive: `const { theme, toggleTheme, mode, setMode, palette, setPalette } = useTheme()`. The scheme showing is `theme.isDark`; `mode` is the one chosen (`"light"`, `"dark"` or `"system"`). Never branch on a hardcoded light/dark value, and never on a palette: the same screen must hold under every theme (`references/tokens.md`, "Themes").
- Web-only affordances (hover) vs native (press/ripple) — see `references/platform.md` for totem/mobile/web differences (touch targets, hover, keyboard).
- Product copy is Italian, in the product voice — see `references/copy.md`. This is secondary to the three gates but checked before delivery.
