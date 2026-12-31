# Project status: done, left, and what not to redo

Last updated **2026-12-31** (an audit of every library component, changeset `library-audit`: see "Library hardening" and the
last section of the handoff of 31/12). The same day the `glowup` skill moved into the repository, `plugins/glowup`, with `npm run check:skill`. Before that, 2026-12-02: the CRM web fixes of 1/12 under Library hardening;
the handoff of 1/12 has the rest.

As of **2026-11-26**, at the commit that carries this file (the `claude/appshell` branch adds to `dev` of 5/11 the
navigation links and the CRM's gaps G2–G6, see the handoff of 25/11; `fix-g` adds the fixes from the CRM's first
checklist run, see the handoff of 26/11; `claude/appshell-sync-master` adds `master` on top — the scanner and RFID
vendor packages, the Bluetooth/RFID/scanner pages and `@its/glowup-ui` 0.12.0 — so it can go into `dev` whole, see the same
handoff). Built from the handoffs of 19 October–4 November and
As of **2026-11-09**, `dev` at the commit that carries this file. Built from the handoffs of 19 October–4 November and
`solaris-native.md`. Since 5/11 it also holds the decisions (once `decisions.md`, now "Decisions taken" below) and the
library's backlog (once `library-roadmap.md`, now "Library hardening" and "Library: what is left to build"). **Update it
at the end of every session, in the same change as the handoff**, so the next session starts from here and not from
re-reading seven handoffs.

## How to read the percentages

- A percentage is the share of the items **the plan itself lists** for that workstream, not hours of work. They
  are estimates rounded to 5; the basis is under each section.
- "Done" means built, tested in jest and looked at on the web. Native proof is a separate column, because almost
  everything native has been seen only on CI simulators and emulators.
- **Overall** weights each phase by its size in the plan (S = 1, M = 2, L = 3). Phase 9 is not counted (it is
  future work by decision D12), nor, since 3/11, Phase 5 (left out; with it the overall is ~75%).
- **Nothing has ever run on a real phone.** iOS means the iPhone 17 Pro simulator in CI; Android means the API 34
  and 35 emulators in CI plus the local Pixel 8 emulator (API 35).

## At a glance

| Workstream                                | Done | Progress     | Main thing left                               | Web | iOS (CI) | Android |
| ----------------------------------------- | ---- | ------------ | --------------------------------------------- | --- | -------- | ------- |
| Phase 0: spikes                           | 90%  | `█████████░` | 0.6: run the whole playground on simulators   | yes | yes      | yes     |
| Phase 1: native readiness, web, stability | 60%  | `██████░░░░` | VoiceOver pass, iOS pages by hand, 1.7–1.9    | –   | –        | partly  |
| Phase 2: theme tokens and hooks           | 100% | `██████████` | nothing                                       | yes | yes      | yes     |
| Phase 3: specialised props (3A/3B/3C)     | 65%  | `██████▌░░░` | the matrix's other gaps, when a screen asks   | yes | partly   | partly  |
| Phase 4: charts (`packages/charts`)       | 90%  | `█████████░` | the CRM's bar charts, native timings, release | yes | yes      | yes     |
| Phase 5: `composite-ui`                   | 5%   | `▌░░░░░░░░░` | left out (3/11), see Phase 5 below            | –   | –        | –       |
| Phase 6: PDF (`packages/pdf`)             | 95%  | `█████████▌` | release; native checks on a device            | yes | yes      | yes     |
| Phase 7: pivot (`packages/pivot`)         | 95%  | `█████████▌` | use in the CRM, parity test                   | yes | yes      | yes     |
| Phase 8: CRM pilot screens                | 100% | `██████████` | nothing (iPhone and a real phone are Stage 6) | yes | –        | yes     |
| Library hardening                         | 90%  | `█████████░` | the limits listed under Library hardening     | yes | –        | partly  |
| Releasing the new packages (A9)           | 90%  | `█████████░` | the consumer smoke installing the three       | –   | –        | –       |
| **Overall (phases 0–8 but 5, weighted)**  | ~85% | `████████▌░` |                                               |     |          |         |

Phase 7 is 95% of the scope decided on 27/10 (a table that shows data and exports it). Against the original four
layers of the plan (grid, field panel, calculated fields and drill-through, export) it is about 50%.
Since 25/11 the field panel is built too (G4: zones, aggregations, totals, per-field filters, drag or menu), so
against the original layers it is about 75%; calculated fields, renaming, date formats and drill-through are left.

**Built for the CRM on 25/11** (on `claude/appshell`, with tests, docs and changesets): `DayTimeline`
`layout="grid" | "month"` with drag to move and resize (G3); `GridLayout` edit mode, with `GridCells` and
`GridResizeHandles` public and the playground using them (G5); `DataGrid` `sections`, `rowActions`, `renderRow`, `%`
widths and `minWidth` with flex (G2); the pivot's field panel and filter bar (G4); `ScatterChart`, `TimelineChart`
and `tableLabels` in `packages/charts` (G6). The CRM's open proposals for the library are in
[`crm-proposals.md`](crm-proposals.md); on 26/11 P2 (`ThemeProvider` `initialMode` / controlled `mode`), P8 (`DataGrid`
filled after an empty mount) and P12 (`testID` on six more components) were built and taken off it, P5 rejected and
P28 parked.

**Fixed for the CRM's first checklist run on 26/11** (on `fix-g`): every `Modal` window of the library (`Dialog`,
`BottomSheet`, side sheets) is a `PortalHost`, and the web date picker's popover is a `Modal`, so overlays opened inside
them are drawn above them; `Pagination` `labels`, `SpeedDial` `openLabel` / `closeLabel` / `openOnHover`, `Snackbar` and
`ToastProvider` `closeLabel`, `ToastProvider` `duration`; `aria-disabled` on disabled `Select` options and `Menu` items, and
both draw up to 100 entries at once; `DayTimeline` `completed` and per-event `editable`; the date fields' typing hint in
the locale's letters, the app's `placeholder` winning over it; a portalled `Tooltip` flips at the window's edge; the
pivot's Format panel, Fields and Format in full screen, "Grand Total" for the grand-total row and date-part captions from
the metadata. Then, for the CRM's F1 track: `Link` an `<a href>` on the web, a `Dialog` scrim that does nothing never
takes focus, `BottomSheet` / `Drawer` `closeText`, `Breadcrumbs` `separatorText`, a `Select` named by its label and value.

## Per workstream

### Phase 0: spikes, 90%

- **Done:** 0.1 pivot core on Hermes, 0.2 CRM desktop density, 0.3 PDF, 0.4 bar chart, 0.5 CRM → Glowup matrix.
- **Left:** 0.6 (run the playground on an iOS simulator and an Android emulator and list what breaks). Partly
  covered by the native CI, which runs `/native-check`, not every page.

### Phase 1: native readiness, web, stability, 60%

Basis: of the 13 items of the phase, 1.1, 1.2, 1.3, 1.5, 1.6 and 1.12 are closed (1.6 and 1.12 on 30/10, the rest
on 2/11), 1.4, 1.10, 1.11 and 1.13 partly; the native CI (in the phase's "what to add" list) is done.

- **Done:**
  - Native CI: `native.yml` on iPhone and Android 14 and 15, `/native-check` (measurements, charts, PDF, pivot),
    `scripts/android-interact.mjs` (16 steps), iOS screenshots on a cycle (`ios-seq-*.png`, 22/10).
  - Local Android emulator that builds and runs the playground (22/10, recipe in memory).
  - Native fixes found by that CI: `Select` height, `Input` iOS padding, focus ring `elevation` (20/10),
    `Collapse` that did not open on native (26/10, `0ede135`).
  - Web: hover and focus no longer shift the layout (23/10); the theme's scrollbars on web (26/10).
  - Screen readers: TalkBack tried for real on the pivot grid (26/10) and on text fields (30/10: a filled field
    was read without its label; fixed with `accessibilityLabelledBy`, heard on the emulator).
  - 1.6 keyboard avoidance (30/10): `Dialog`, `BottomSheet` and side sheets give up the keyboard's room inside
    their `Modal` (`internal/KeyboardFrame`); seen on the Android emulator with a full-screen dialog.
  - 1.12 safe area (30/10): nothing throws without a `SafeAreaProvider` (`internal/useInsets`); `NavBar` pads the
    bottom inset.
  - Android labels cut ("Sav", "Dai…", 30/10): the app must register brand fonts before the first render; the
    playground does, and the library docs say so.
  - 2/11 (details under Stage 4): 1.1 jest as iOS, Android and a web set; 1.2 the consumer bundles for iOS and
    Android; 1.3 `docs/device-testing/native-verification.md`; 1.5 `Select` and `Menu` virtualized; 1.6 `Autocomplete` above the
    keyboard; 1.10 the TalkBack half; 1.13 a draft in `docs/release-1.0.md` (its questions are the release owners').
- **Left:**
  - 1.4 `DataGrid` without the `FlatList` inside a horizontal `ScrollView` (B5). The pivot avoided it by writing
    its own grid. The contacts pilot (29/10) found it **working** on the Android emulator: it loads more as it
    scrolls down and scrolls sideways with the header lined up. Rows are memoised since 30/10: a re-render with
    the same rows draws no cell; since 2/11 a sort redraws a custom cell only if its `renderCell` reads the index.
    Not re-measured in the browser.
  - 1.7 date pickers on a real Hermes; 1.8 animations; 1.9 RTL.
  - 1.10 the VoiceOver half (needs the Mac); the required-field name (open, see Stage 4).
  - 1.13 the release owners' answers to `docs/release-1.0.md`.

### Phase 2: theme tokens and hooks, 100%

- **Done:** 2A hooks (`useDebouncedValue`, `useDebouncedCallback`, breakpoints), 2B-a/b status roles (`success`,
  `warning`, `info`, `neutral`), `toneFrom` (16/10).
  - 2B-c, the chart palette (B0, B2; 28/10): `theme.charts` with `categorical` (8), `sequential` and `diverging`,
    light and dark, fixed under every brand palette; validated with the `dataviz` skill's script against the light
    and dark surfaces and containers of every built-in palette (all hard checks pass; aqua, yellow, magenta below
    3:1 on light, so labels or a table view are required, which the charts have). The charts take
    `categorical` in order; checked on the web Charts page in light and dark, and in `/native-check` on iPhone
    and Android 14 and 15 (CI on `596dfb5`, 29/10).
  - The brand gradient (29/10), asked for by the report pilot: `gradientStyle(from, to, angle?)`, no theme token and
    no package. React Native 0.86 draws it itself on iOS and Android (`experimental_backgroundImage`), CSS on the web;
    the start colour is the fallback. Brand = `primary` into `tertiary`: the `databeasy` palette gives the CRM's
    `#1D5B9D → #61B340`. Seen on the web and the local Android emulator in both palettes, and on iPhone in CI (`2de68fb`: the bar at
    the end of `/native-check`).

### Phase 3: specialised props, 65%

Basis: the "Fatto" column of `crm-component-matrix.md` (filled in 28/10 from the props types, updated 3/11) and
the three rename batches. Of the matrix's 30 rows that propose something, 16 are done, 8 partly and 6 not (67%,
a partial row counting half; 13, 7 and 10 on 3/11); the rename batches are at 2 of 3. Together: 65%.

- **Done:**
  - 3A first pieces (16/10): `density` and `DensityProvider`, `ListItem` slots, `Input` `decimalSeparator`,
    `Autocomplete` `onSearch`.
  - 3B first round: `Dialog` size, `BottomSheet` actions, `Tabs`, `Snackbar`.
  - 3C: `CaptionValue`.
  - Rename batch 1 (19/10: actions, display, form fields, date pickers) and batch 2 (22/10: overlays,
    navigation, layout, `Table` driven by data).
  - 16 new components and the `Form` engine (23/10).
  - The decisions of 23/10 applied: `Typography` defaults to `body1`, `Select multiple` takes `value[]`,
    `ConfirmDialog` is merged into `AlertDialog`, a `ListItem` row is pressable as a whole.
  - `Input` / `InputArea` split (26/10).
  - 3/11, each test first (changeset `select-strings-badge-stat-colours.md`): `Select` takes plain strings as
    options and `reserveHelperText`; `StatusBadge` `type` `info` and `neutral`; `Stat` `valueColor` (the CRM's
    name, like `trendColor`, rather than the matrix's `valueTone`). New component `WeekStrip` (changeset
    `week-strip.md`), the CRM mobile agenda's week row: seen on the Android emulator (press, swipe both ways).
  - 4/11, B3 and B4, each test first (spec and plan in `docs/superpowers/`), one changeset each:
    `ToggleButtonGroup` values of any type (`null`/`true`/`false`, the CRM's tri-state filter) and a `tooltip`
    per option that names an icon-only segment (`Tooltip` gains `style`); `Skeleton preset="list"`; new
    `DayTimeline` (the mobile agenda's day list, `layout="list"` only); `Stepper variant="dots" | "progress"`
    with Back/Next, `submitStep`, `onCancel`; `Dialog` `overline`, `leadingActions`, `dividers`. A fresh review
    found two real defects, fixed test first: `initialFocus="actions"` landed on a leading "Delete" (web), and the
    stepper drew a button with no handler. Not built (no evidence): `DataGrid` row actions and group rows (only
    `GrantMatrix`, deferred), `DayTimeline` hour grid, `Skeleton` `card`/`table`. Afternoon: `WeekStrip`
    `arrows` (on by default on the web, where a mouse cannot swipe); the review's minors, test first: `Stepper`
    dots wrap within half the row, and outside a `Form` the `submitStep` button calls `onNext`. CI on the pushed
    commit: Android 14 16/16, iPhone 13/13, Android 15 16/16 on its third run (the first two stopped on the
    runner: adb dropped, then the emulator's launcher "isn't responding").
  - 1/12: new component `PrevNext` (changeset `prev-next.md`), the label between two arrows the CRM app hand-builds
    in five places (birthday filter, agenda month, report period, activity week); `IconButton` gains `hitSlop`, which
    takes its arrows to 48 dp on native. Jest only (iOS, Android, web): not yet seen in a browser or on a device.
- **Left:**
  - The matrix's other gaps, built only when a pilot screen asks: `DataGrid` `renderRow`, `rowGap`,
    `rowActions`, `sections`, `%` widths; `Select` `renderOption`; `Input` `type` phone/email; the hooks `useAbortEffect` and `useInfiniteList`.

### Phase 4: charts, 90%

- **Done:**
  - Steps 0–9 of `charts-package-plan.md`: `BarChart`, `LineChart`/`AreaChart`, `DonutChart`/`PieChart`,
    `StackedBar`, `Sparkline`, `ChartLegend`, the `Chart` facade.
  - Dense mode (10,000 bars: 8.2 s → 74 ms on the web), table mode for screen readers, donut labels outside the
    ring.
  - In `/native-check`, green on all three devices.
  - The theme's chart palette (28/10), seen on iPhone and Android 14 and 15 in CI (29/10).
  - 27/10: bar `column`/`columnMode`, a target per category, an outcome `marker`, `dimmed`. Proven in CI
    (Android 15/15, iPhone 13/13).
  - 4/11, the 27/10 review's minors, test first: a table column whose `target`/`marker` is empty everywhere is left
    out, and past 12 categories the text for a screen reader sums targets (range) and outcomes (count) up. Documented
    instead: markers assume values ≥ 0; a column id must not be another series' key.
- **Left:**
  - Rebuild the CRM's four bar charts with the new props, starting with Inbound.
  - Horizontal scrolling (`minTickWidth` in the CRM).
  - Dense-mode timings on native.
  - Changeset and trusted publisher when the package leaves `private`.
  - `ScatterChart`, `AreaRange`, `TimelineChart` only if the CRM asks for them.

### Phase 5: `composite-ui`, 5%, left out

- **Left out for now (Alice, 3/11):** a colleague is building a drag-and-drop way to make complex components, and
  the four pilot screens needed no composite. Not counted in the overall. The plan's list below stays as reference.
- **Done:** only the playground's example pages (Sign in, Dashboard, Inbox, Settings), which the phase reuses.
- **Left:** the whole subpath (B7): `AppShell`, `ListPage`, `FormDialog`/`FormPage`, `DetailPage`, `WizardPage`,
  `ReportPage` (charts and pivot as slots), `OptionPicker`, `ActivityTimeline`, `AgendaPage`.

### Phase 6: PDF, 95%

- **Done:**
  - Steps 0–6 and 8–14 of `pdf-package-plan.md`. There is no third-party library.
  - Web: an iframe on `blob:`, print, open in a tab.
  - iOS: PDFKit. Android: `PdfRenderer`, with search from API 35 and `PdfRendererPreV` below.
  - Render queue, two-finger zoom, search page by page, download through `.part`, save to Downloads.
  - The password error, tried on Android (23/10). Web print, tried in Chrome (23/10).
  - 300 pages: fast everywhere (23/10).
  - Each optional `import()` in `adapters.ts` has its own `.catch`, so an app without `expo-print` or
    `expo-sharing` still builds; `optionalPeers.test.ts` asks Metro (28/10).
- **Left:**
  - Changeset and trusted publisher when it leaves `private`.
  - **Not verified:** a real download on a device, the password on iPhone, pinch on iOS, saving on Android 10, 12–14.
    **Seen on a real phone (6/11, ZTE Blade A51, Android 11):** open, pinch zoom, print and save work; the 300-page
    file opens in 848 ms; search is off (no SDK extension 13 on that phone, as designed).

### Phase 7: pivot, 95% of the decided scope

- **Done:**
  - Piece 1 (23/10): the AuraPivot 2.6.0 core copied in, 180 tests.
  - Piece 2 (23/10): the read-only web grid, sticky header and label columns.
  - Piece 3 (23–26/10): the iOS and Android grid on the native driver, plus four "Important" fixes from the
    review. CI green: 14/14 on Android, 12/12 on iPhone.
  - Toolbar (27/10): our own `.xlsx` export on web, iOS and Android, fullscreen, reset. Export proven on
    Android's share sheet in CI.
  - Script fix (28/10): the toolbar had moved a text field onto the Android script's swipes; CI back to 16/16 on
    Android 14 and 15, every native check PASS (PDF search PENDING on 14, as designed), iPhone all PASS.
- **Left (decided scope):**
  1. Open `pivot-sample.xlsx` in real Excel (Google Sheets reads it right, 28/10: sheet name, styles, numbers).
  2. Use `<PivotGrid toolbar />` in the CRM's WaveActivitiesReport.
  3. A parity test against a real CRM report (needs a `WavePerformance` response and the CRM's export of it). ~~50k
     rows on the web and 5k on native~~: done 3/11 on `samplePivotRows(count)` (the shape of the backend's
     `usp_WaveImport_Report`), with a temporary page, deleted after. Found and fixed two engine costs
     (`pivot-upstream.md` 9 and 10): a cell walked the longer of its two row lists (cost rows × groups), and
     every sort comparison built an `Intl` collator, about 10 ms each on Hermes for Android. Results:

     | Where                         | Rows   | Engine + model    | Open/close a group       | Grid painted |
     | ----------------------------- | ------ | ----------------- | ------------------------ | ------------ |
     | Chrome (Alice's laptop)       | 50,000 | 79 ms             | 53–57 ms                 | 129 ms       |
     | Android emulator, debug build | 5,000  | 637 ms (was 12 s) | 115–168 ms (was 10–12 s) | 2.1 s        |
     | Android emulator, debug build | 50,000 | 1.2–2.6 s         | 0.8–2.2 s                | 2.0 s        |

     Reset's copy of the rows: 1–3 ms, so no change. Not measured: iPhone, a release build, a real phone.
     `__tests__/no-web-apis.test.ts` now fails if `.localeCompare(` or `.toLocaleString(` comes back.

  4. ~~The minors deferred by the 27/10 review~~: done 3/11, each test first (the download link kept 40 s,
     one export per double tap, safe file and sheet names, the error in the toolbar row, announced and in the
     dictionaries, tooltips, the buttons in the full-screen header, no fixture types in the build, the
     Android script's late share sheet and ANR). Left on purpose: the full-screen height on phones, still a
     guess (the package cannot read the insets). Seen by Alice on the web (3/11).
- **Out until needed (27/10):** field panel, filters, calculated fields, conditional formats, drill-through,
  saved configurations.

### Phase 8: CRM pilot screens, 100%

- **Done (29/10):** the report (CRM `WaveActivitiesReport`) as a temporary page on invented data, on the web and
  the local Android emulator. Its gaps, fixed in `ui` without changing anything that exists: `Card selected`,
  `Select` options without `id`, `Tooltip` with a node as content, `gradientStyle`. Not gaps: the narrow `Table`
  scrolls sideways by design; an `IconButton` on a coloured bar takes `variant="tonal"`; the month filter is a
  `Select` of 12 months, as in the CRM.
- **Done (29/10):** sign-in with 2FA (CRM `Login`, `FirstLogin`, `Verify2FA`, `Setup2FA`) as a temporary page:
  login, expired password, 6-digit code, 2FA setup with QR code, on the web (1440 and 390 px) and the local Android
  emulator. Three bugs found and fixed in `ui` (see Library hardening). Not gaps: `Input` takes `autoComplete` and
  `autoCapitalize` through `inputProps`; each step needs its own `Form` (one reused keeps its first
  `initialValues`); the CRM's reCAPTCHA is a third-party widget, the app's.
- **Done (29/10):** the contacts list (CRM `AllCustomers` → `PageWrapper`) as a temporary page: 2,000 invented
  contacts loaded 50 at a time, `DataGrid` with custom cells on wide screens and `ListItem` cards on a phone, search,
  a filters dialog with a count badge, a sort menu, stats tabs, a "New customer" FAB with a form; on the web and
  the Android emulator. Four `DataGrid`/`Table` fixes (Library hardening). Found, not fixed: tab labels cut off on
  Android with room to spare; no range slider (the CRM's distance filter is from–to); no Excel export for a list;
  `DataGrid` re-rendering every row on a sort. Not gaps: on a phone the list must be the only vertical scroller (React
  Native warns otherwise); the labelled FAB is `variant="extended"`. Screenshots in `docs/pilots/2026-10-29/`.
- **Done (30/10):** customer detail with outcome (CRM `CustomerSectionPage`, the outcome flow, `OutcomeDialog`, the
  mobile page and `OutcomeScreen`) as a temporary page: three columns on the web, bottom tabs on a phone, the
  whole outcome flow (Risposto/Non risposto, tiles, recall/appointment form, summary, toast), the history with
  filters and the outcome dialog, the phone popover, the two-step edit dialog with the unsaved-changes guard. On
  the web (1440 and 390 px) and the Android emulator. Five fixes in `ui` (keyboard in modals, `NavBar` inset,
  digits-only dates, `Select` error, `ToggleButtonGroup` width). No `DetailPage` or `FormDialog` composite was
  needed: `Card`, `CaptionValue`, `Dialog` with `Form` and `Stepper` did it. Screenshots in
  `docs/pilots/2026-10-30/`; page deleted.
- **Left:** nothing for Phase 8. The four screens on iPhone and a real phone belong to Stage 6.

### Library hardening, 90%

Basis: the 22/10 review of all 85 components (three read-only reports, re-checked against the source on 23/10)
gave two lists of defects, §1 (breaks an app or accessibility) and §2 (second tier). Every item of both is fixed
(30/10), plus what the pilots found; what is left are the limits under "Left" below. The API work and the builds are
not hardening: they are in "Library: what is left to build".

- **Done (23/10 afternoon):** 7 items. Hover and focus no longer shift the box, `Tabs` hover, `Slider`, the
  `Switch` thumb, the picker popover scrollbar, `useToast` identity and `maxVisible`, `DataGrid` column order.
- **Done (28/10), the ones that broke an app:** 11, each in a failing jest test first; the web ones also driven in
  Chromium (and Escape seen failing there on the old code). Escape closing every stacked dialog, twice; the picker
  portal in a static render; `NumberField`'s hidden 0..100 range and integer-only input; `Select` tick for falsy
  values; `PinInput` completing with blanks; `ProgressButton type="submit"`; Enter submitting a disabled form;
  `Table` rows keyed by index; `Alert()` lost before the provider, overwritten by a second one, Escape skipping
  cancel. Changeset `app-blocking-fixes.md` (minor: `NumberField` no longer clamps to 0..100 by default).
- **Done (29/10), found by the sign-in pilot:** 3, each in a failing test first (the focus ring in Chromium, since
  jest takes the native branch). `PasswordField showStrength` crashing on the `undefined` a `FormField` hands a
  field its form starts without; a second, black browser focus ring inside `Input`, `PasswordField` and `PinInput`
  on keyboard focus (`outlineWidth: 0` is ignored by Chrome; now `outlineStyle: "none"`); `PinInput` overflowing a
  phone-wide card (cells now narrow to fit). Changeset `sign-in-field-fixes.md` (patch).
- **Done (29/10), found by the contacts pilot:** 4 in `DataGrid` (and `Table`'s header), each in a failing test
  first. Rows have a minimum height, not a fixed one (a name with a chip under it spilled out); columns without a
  `width` share the free width, never under 150 (an empty band was left on the right); the list's scrollbar is
  hidden as in `Table` (on the web it made the header and the rows drift apart); an unsorted sortable column shows an
  up-and-down icon, not a faint arrow. Changeset `data-grid-rows-and-width.md` (patch).
- **Done (30/10):** all of §1 and §2, in seven commits (`28f3855`, `2d20efa`, `07c26cf`, `513d86a`, `70ee95d`,
  `6cbdb05`), each defect reproduced in a failing test first (jsdom or headless Chrome for the web ones, the local
  Android emulator with TalkBack for the native ones); changesets `accessibility-and-keyboard-fixes`,
  `web-aria-state-and-card-actions`, `second-tier-fixes`, `toasts-above-overlays`, `data-grid-row-memo`. Details in
  the handoff of 30/10.
  - §1: toasts above an open `Dialog`, `BottomSheet` or side sheet (the topmost overlay draws them in its own
    window); the current `Pagination` page focusable, `aria-current`, a `navigation` landmark; every control's state
    reaches the DOM through one helper, `internal/a11yState`, in 38 components; `SpeedDial` and its actions named,
    closed actions hidden and out of the tab order; a pressable `Card` with `Card.Actions` is an action area plus an
    actions row; `Snackbar` and `Banner` announced on iOS, `Banner` a polite `status` on the web; `Input` submits its
    `Form` on the return key; one Escape closes a popover inside a `Dialog`, not both.
  - §2: `Table` header `aria-sort`, named sort and reorder buttons, clickable rows stay rows on the web; `Snackbar`
    with `duration={0}` closable; `Carousel` re-snaps on resize; `Collapse` teaser readable; `Image` takes its
    natural ratio; `Grid` leaves padding and border out; light default theme outside a provider; elevation 5 no
    longer `surfaceDim`; light `surfaceContainerHighest` `#E6E0E9`; `Pagination` keeps its width; `Breadcrumbs` a
    `navigation` with `aria-current`; no `SafeAreaProvider` needed (`internal/useInsets`); a collapsed `Drawer`'s
    group is a plain item; `Link`'s external icon for http(s) only; `StatusBadge` read as its label; `FormControl
disabled` blocks touches; `Avatar` dots and `Popover`/`BottomSheet` shadows from the theme.
  - Found on the way: text fields named for TalkBack (`accessibilityLabelledBy`, no value copied into
    `accessibilityValue`); `FormField`'s function child typed; `DataGrid` rows memoised.
- **Done (1/12), found by measuring the CRM on the web** (`3316906`, changeset `crm-web-alignment`, patch; tests in
  `__web_tests__/focus-visible` and `crm-alignment`): on the web the focus ring of `DrawerItem`, `NavigationRail`,
  `IconButton`, `Tree`, `Slider` and the `DataGrid` section header shows only for the keyboard
  (`internal/focusVisible`), and `DrawerItem`'s is drawn inside the pill; a `Drawer` sheet's title, body and buttons
  start at 24px; a collapsed `Drawer` hides its scrollbar so the icons are centred; an outlined `Button` is as tall as a
  filled one; `Avatar`, `Badge`, `Input` affixes, `StatusBadge` and the `Table` header use the palette's font.
- **Done (31/12), the `glowup` skill lives here:** `plugins/glowup` is the source of the Claude plugin, realigned to
  `@its/glowup-ui` 0.16.0 (127 components, the removed names gone, tokens re-read from `theme.json`, themes).
  `npm run check:skill` fails on a cited name the library does not export, and gates CI. Not regenerated at a release
  yet. The four places where the library's `components.md` disagreed with the source (`surfaceContainerHighest`,
  `getGlowStyles`, `NumberField` limits, `StatusBadge` types) are corrected, in the README too (changeset
  `readme-glow-styles-status-badge`, patch).
- **Done (31/12), the skill names 0.16.1:** the version the `glowup` skill declares follows the two patches of today
  (README, `Paper elevation={5}`); to merge after the "Version Packages" PR, or `check:skill` warns in the meantime.
- **Done (31/12), the plugin has a version:** `plugins/glowup/.claude-plugin/plugin.json` carries `version` 1.0.0, its
  own and not the library's (the rule on when to raise it is in `CLAUDE.md`), and a whole `description`;
  `npm run check:skill` works on Windows too. Published to the organization's library on 31/12, from claude.ai (the
  old item deleted, 1.0.0 uploaded). `.claude-plugin/marketplace.json` lists the plugin for Claude Code; the
  organization's library cannot sync from this repository while it is public. The plugin is at 1.0.1 since it names
  its author; the organization's library still holds 1.0.0. The private `itsolutions-dev/claude-plugins` now holds the
  marketplace the library can sync from, pointing back to `plugins/glowup` here. The library is connected to it
  since 31/12, on claude.ai. Left: a Re-sync there after each change to the skill, to confirm at the first one.
- **Done (31/12), `Paper elevation={5}`:** the fix of 30/10 ("elevation 5 no longer `surfaceDim`") had reached
  `internal/elevation.ts` but not `Paper`, which kept its own table of levels. `Paper` now reads tone and shadow from
  `elevationStyle`; a failing test first (`theme-tones.test.tsx`). Changeset `paper-elevation-5.md` (patch).
- **Done (31/12), an audit of every component** (changeset `library-audit`, minor; 41 new test files): two security
  fixes (`highlight()` froze on long unclosed code, `Download` let a path through in a file name) and own-properties
  only in the form store; 90 props added beside their siblings', none removed; defects in keyboard, screen reader and
  touch behaviour, most in overlays, pickers, `Autocomplete` and `DataGrid`. `npm audit` from 34 to 25, no critical: the
  rest waits for Expo SDK 58. **The web Jest project found no test on Windows** under a `.claude` worktree (`testMatch`
  with `<rootDir>`): fixed, so older "web green" runs from such a checkout prove nothing. Not run on a device. What is
  left is in the handoff.
- **Left, with their limit:** a standalone `FAB` without `label` is still named after its icon (the app must pass
  `label`; it warns in development since 2/11); on iOS a toast over a dialog is announced but its action button is
  out of VoiceOver's reach until the dialog closes (`accessibilityViewIsModal`); the calendar's own Escape (keyboard
  inside the grid) is fixed but was not driven in a browser; a sort still redraws the `DataGrid` rows that moved; a
  disabled `FormControl` blocks touches but not Tab, unless its child gets `disabled` (as `FormField` hands it).

### Library: what is left to build

Not hardening and not blocking: built when a screen or a user needs it (see "Deferred"). Effort: **S** under a
day, **M** a few days, **L** a week or more.

- **API.** One option type for `Select`, `Autocomplete` and the choice groups (`Select multiple` is `value[]` and
  `onChange(values)`; `Autocomplete` keeps `selected` / `onSelectedChange` on purpose). `ReactNode` labels on
  `Checkbox`, `RadioButton`, `Switch` ("I accept the Terms" with a link inside). Rename batch 3 and the one field
  contract are dropped (see "Do not redo").
- **Builds, in order of value:**

  | Item                                                                                                                                                                                  | Why                                                                                     | Effort |
  | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------ |
  | **`useConfirm()` / `Alert.confirm()`** returning a promise, on top of the single `AlertDialog`                                                                                        | The most common dialog; today every call site keeps `visible` state                     | S      |
  | **Theme mode**: `mode` / `setMode` / `defaultMode`, system option, nested provider inherits                                                                                           | A settings screen cannot be built; `toggleTheme` has no "system"                        | M      |
  | The shared `Column` type and ids for `Table` and `DataGrid`                                                                                                                           | Next in the roadmap's suggested order (23/10)                                           | M      |
  | **`AppShell`, `Container`, `Screen`** (safe-area scroll, pull to refresh): **on hold**, see below; nav items with `href` done 24/11                                                   | Every app, and the playground itself, hand-builds its shell and cannot use router links | M-L    |
  | **Toast v2**: `toast.promise` / `update`, exit animation (`maxVisible` and drawing above native modals are done)                                                                      | Promises (saving…, saved) and a soft exit                                               | M      |
  | **Motion layer**: `Fade` / `Grow` / `Slide` + one reduced-motion rule; `Backdrop`, `LoadingOverlay`                                                                                   | Four copies of mount-until-exit; only 9 files honour reduced motion                     | M      |
  | **Input family**: `type` (email, tel, url), `clearable`, `showCount`, masks (`PhoneInput`, `CurrencyInput`), slider range, `Tabs` scroll and keyboard model, `Stepper` per-step state | The basics of a business form and of a wizard                                           | M each |

- **`AppShell` on hold (24/11).** The user wants the CRM to compose its frame from the existing components first, and
  is deciding whether Glowup needs a shell component at all. Do not build it until they say so. Its first half, the
  navigation items that take an `href` (`LinkProvider`), is built.
- **Docs gaps:** the `Input` tables in `packages/ui/README.md` and `components.md` lack `density`, `decimalSeparator`,
  `allUpperCase` and `reserveHelperText`; `Upload.maxFiles` has no "needs `multiple`" rule in the playground.
- **Playground limit, by design:** the Properties panel covers props the library declares or inherits from its own
  types; `ScrollView`/`View` props are left to the platform.

## Do not redo: already settled or already fixed

- **No rename batch 3, no "one field contract"** (Alice, 28/10). The field family keeps `onPress`, `mode`,
  `onValueChange`, `multiSelect`, `Banner.type` and the rest: they were named that way on purpose. Do not
  propose renaming them again.

- **Overlays inside a `Modal` window** (26/11): the window's root (`internal/KeyboardFrame`) is a `PortalHost`, so a
  portalled overlay opened in a `Dialog` or a sheet is drawn in that window. A web popover that is not portalled must be a
  `Modal` of its own (as `Popover` and the date picker's), never `createPortal` to `document.body` with a z-index:
  react-native-web's modals sit at z-index 9999 in the order they open, and only the topmost takes Escape and focus.
- **A web focus ring follows `:focus-visible`** (1/12): a new focusable control draws its ring with
  `focusVisible(focused) && getFocusRing(theme)` (`internal/focusVisible.ts`), never on `focused` alone, or a click
  leaves it lit. Inside a `Collapse` (a `DrawerSection`) draw it inset: the section clips anything outside the item.
- **`aria-disabled` on a `Pressable` that must stay enabled** (26/11): react-native-web overwrites it with `disabled`, and a
  `disabled` Pressable lets the click through to its parent; use `ariaDisabledRef` (`internal/a11yState.ts`).
- **Checked 4/11, not defects:** a `Dialog` without `testID` names its parts `dialog-…` (the default is `"dialog"`),
  never `undefined-…`; the `Tooltip` wrapper around a `ToggleButton` segment not stretching in height shows nothing
  (segments and group are 40 high).
- **`packages/ui` fixes are ours** (30/10, green light): bugs found in `ui` are fixed here, test first, with a
  changeset. No messages or reports to colleagues: the work is shippable code.
- **No merge or rebase of any branch without Alice's OK** (29/10). On 29/10 no other branch had a `ui` change that
  `dev` lacks, except Gabriele's `DragDrop`/`GridLayout` work and Adriano's audit on `master` (left out on 16/10).
- **The pilot screens are temporary** (29/10): built to find gaps, then deleted. Rebuilding the CRM is not Alice's
  job.
- **A narrow `Table` scrolls sideways**; it is not cut off (checked on Android, 29/10). Phones show no scrollbar
  until you scroll.

Check here before starting something that feels familiar.

**CI and tooling**

- **Android 15 stopping after the first screenshot** is a runner problem: `adb logcat -d` gets cut off. It has
  happened three times. Re-run the job, don't debug the app. Since `59893fb` that dump no longer stops the script.
  Again on 6/11 (the log cut at 4 KB right after the launch); the re-run was 16/16.
- **Two iOS charts checks PENDING** ("chart box shrinks", "outcome marks") on one run of 6/11, PASS on its re-run and
  on every run before: the simulator, not the code. Re-run before looking at the charts.
- **The Editable page opens the keyboard on a phone**: its gallery mounts fields already editing, and an open field
  takes focus. Known and kept (6/11); not a library defect.
- **Search PENDING on Android 14** is expected: the emulator lacks SDK extension 13. Not a bug.
- **iOS screenshots** come from the `ios-seq-*.png` cycle. `ios-check/charts/pdf.png` no longer exist.
- **"Unable to resolve module ./generated"**, or a stale example or gallery, is Metro's cache: `npx expo start -c`.
  **Metro with `CI=1`** disables reloads.
- **Pinch on the emulator** works only through the emulator's gRPC, not `adb input` or `sendevent` (recipe in
  memory). `input text` does not reach the PDF search field; send `input keyevent` one key at a time.
- **Look at the screenshots, not only the `NATIVECHECK` lines.** The iOS PDF half-scale bug passed every line.
- **A drag that starts on a text field doesn't scroll the page** on the emulator, focused or not. The script's
  `swipe` starts beside any field (28/10). If steps fail "not on screen" with the page stuck, look for a field
  under the swipe's start, not at the app.
- **Never merge `master` into `dev`** (16/10).

**Library**

- **Navigation links (24/11): the router comes in as a function, not as its `Link`.** `DrawerItem` and the
  `NavBar` / `NavigationRail` items take `href`; `LinkProvider navigate={(href) => router.push(href)}` plugs the
  router in. Not `Link asChild` around the item: expo-router's merges the child's style into a plain object (a
  `Pressable`'s state style function is lost) and passes `onClick`, which react-native-web's `Pressable` overrides,
  so the anchor would reload the page. A group `DrawerItem` opens and closes rather than navigating, unless the drawer
  is `collapsed`. No base-URL mapping: the CRM serves from the root (add one to `LinkProvider` when an app does not).
- **`Collapse` on native is fixed** (26/10, `0ede135`, changeset `collapse-opens-on-native.md`). The colleague
  still has to be told.
- **The component and API decisions** (`Typography`, `Select multiple`, `ConfirmDialog`, `InputArea`, what was not
  built…) are under "Decisions taken" below.
- **Plan questions Q1–Q6 are closed** with the defaults.

**Overlays and fields (31/12)**

- **An overlay's backdrop is a sibling behind the card** (`Backdrop` in `internal/KeyboardFrame`), never its parent, and
  on the web it takes no focus. One Escape goes to the newest active `useEscapeKey` only.
- **A closing sheet or drawer answers no drag and no press**, or an invisible layer stays over the app.
- **`Autocomplete` highlights nothing until an arrow key** while free text is allowed: Enter must keep what was typed.
  Its key listener is on the capture phase because react-native-web's `TextInput` stops the event.
- **`RadioGroup` still calls `onValueChange` on the selected option**: an app may use it to take the choice back.

**PDF**

- **JPEG at 90%** stays (21/10, checked at 4× zoom).
- **Abandoned or out of scope:** the PdfBox fallback (step 7), in-page PDF on mobile browsers (§12, only if CRM
  users open PDFs in a phone browser), the "visible region" for high zoom, asking for a password.
- **300-page PDFs are not slow** (23/10: 16–834 ms to open on emulators).
- **There is no download cache.** If one is ever added, its key must include the headers.

**Charts**

- **d3 is copied in** (`src/vendor/d3`), not a dependency. The x axis is categorical, not dates. A `Gauge` is a
  `DonutChart` with `total`.
- **`dense` is automatic** (400 bars, 200 line points); `dense={false}` above the threshold is allowed.

**Pivot**

- **The grid is written inside `packages/pivot`**, not on `ui`'s `DataGrid`. Native uses `Animated` with the
  native driver, not Reanimated.
- **The header and the label column don't start a drag**, by design. Only the numbers area scrolls.
- **Scope = show and export** (27/10). The `.xlsx` writer is ours; no `exceljs`.

## Decisions taken (do not re-propose)

Moved here from `decisions.md` on 5/11. The master plan (`solaris-native.md`) keeps Q1–Q6 and D1–D17 in full.

**Scope and structure** (master plan, closed 15/10)

- Web is the first target. `/dnd` is deferred. Expo SDK current and previous.
- Charts, pivot and PDF are three separate packages. CRM-specific components live in the CRM repo and link
  through npm. The composite components were to get a `composite-ui` subpath; Phase 5 is left out since 3/11.

**Components**

- `decimalSeparator` is a prop of the app, never taken from the device language; default `"."`.
- `BottomSheet` takes `actions`, not `footer`, like `Dialog`.
- `CaptionValue` stays. There is no `FilterButton` (use `badge`); the hover "×" that clears filters is the app's.
- Not built for lack of evidence in the CRM: `multiple` and `uppercase` on `Autocomplete`, `BottomSheet` snap
  points, `DataGrid` percentage widths, row actions, group rows and `renderRow`. (`Dialog` `overline` and `dividers`
  were on this list until the CRM showed them: built 4/11.)
- `Calendar`, `ClockPicker` and `ClockDial` are internal; the public ones are `DatePicker`, `TimePicker`,
  `DateTimePicker` with `variant="static"` for the inline surface.

**API migration** (rename batches 1 and 2, `.changeset/component-api-batch-*.md`; batch 3 dropped 28/10)

- `onClick`, `variant`, `color`, `onChange`, `multiple` are the vocabulary of the migrated components.
- `Typography` keeps the Material 3 names as aliases next to `h1`…`caption`.
- `Autocomplete.onSelect` is folded into `onSelectedChange`; `fullWidth` is `true` by default on `Input`,
  `Select`, `Autocomplete`.
- `IconButton.title` and `Avatar.name` use the library `Tooltip` (hover and focus on web, long press on
  native), not the browser `title`.
- `SideSheet` is `Drawer position="right"`; `TopAppBar` is `AppBar`; `Modal` is `Dialog`.

**Answered on 23/10**

- `Typography` without a `variant` is `body1`, not `h1` (breaking, `typography-default-body1.md`).
- `Select multiple` takes `value[]` and `onChange(values)`; `selectedValues` and `toggleOptions` are gone
  (`select-multiple-value.md`). `Autocomplete` is not part of it: its `onChange` is the typed text and its picks go
  through `selected` / `onSelectedChange`, arrays when `multiple`.
- `ConfirmDialog` is fused into `AlertDialog` and removed (`alert-dialog-replaces-confirm-dialog.md`):
  `confirmText`/`onConfirm` are `actionText`/`onAction`, `dismissable` is `disableBackdropClick` and
  `disableEscapeKeyDown`, and `AlertDialog` gained `icon`.
- `Center` stays (a thin `Box` wrapper).
- A `ListItem` with `onClick` is pressable as a whole row; a press on its `action` never also presses the row
  (`list-item-pressable-row.md`).
- Kept as they are: the `Dialog` header close icon and the pickers' native-style dialog on mobile; the rounded
  square `Pagination`; the `Stat` trend colours (`success` up, `error` down).
- `density` stays a choice of the app, not set from the window width inside the library.
- No rename to Solaris UI for now.
- Hooks (`useInfiniteList`, `useActiveFilters`, where they live and how they are documented) are decided later,
  with a dedicated hooks section in the docs.

**Applied on the afternoon of 23/10** (changes the maintainer found by hand)

- `Table` and `DataGrid` stay two separate components; `DataGrid` takes `Table`'s props (`tableTitle`, `width`,
  `height`, `rowsPerPage` with a pager, `hover`, `selected`, `onClick`). `selected` is indices into `data` only.
- The date and time pickers take `showOkButton` (default `true`). Off: the time picker sets and closes after the
  minute, `datetime` after day, hour and minute, a range after its second end. Multiple selection and typed entry
  keep OK; `variant="static"` ignores it.
- `ListItem` has `variant`: `standard` (transparent), `outlined`, `contained` (the default). `ListSection` takes
  `gap` and `showDividers`.
- `ToastProvider` takes `maxVisible` (default `1`): that many toasts show together, the rest queue.
- `Slider` takes `interaction` (`both` default, `drag`, `click`) and the keyboard.
- Hover, press and focus feedback never changes a control's box: a halo (`getFocusRing`) replaces the border that
  used to appear on hover.
- `Editable` keeps its width between display and edit mode, `fullWidth` fills the container in both.

**Applied on 26/10**

- `Input` is single-line; multi-line text is its own component, `InputArea`. `rows` is a fixed height with a
  scrollbar and wins over the rest; `minRows` / `maxRows` make it grow with its text (no `maxRows`: without limit;
  no `minRows`: from one line); nothing given is 4 fixed lines. `InputArea` has no prefix, suffix or uncontrolled
  mode.

**Pivot, 27/10**

- For now the pivot is a table that shows the data and exports it (`<PivotGrid toolbar />`: Export to Excel,
  Fullscreen, Reset). The field panel, formats, calculated fields, drill-through and saved configurations stay out
  until they are needed.
- The export is always an .xlsx, on iOS and Android too, written by the package itself: no `exceljs`, no SheetJS,
  no CSV. On the phone it goes through the share sheet (`expo-file-system` + `expo-sharing`, optional peers).

**Documentation site** (playground)

- A component page is **one** example bound to its props: the Properties panel reads and writes a `const props`
  literal in the example's code. No separate stage, usage block or list of examples.
- The library's `PortalHost` is mounted at the site root, as the library asks of an app.
- Generated files (`docgen`, variants, templates, examples, inventory) are committed and never hand-edited.
- Component code is collapsed to the component's own lines with "Show full code"; the page has a sticky "On this
  page" list and a back-to-top button.

## Road to done

Agreed on 2026-10-28, and reordered the same day: **publishing comes after the library is fixed** (Stage 5), since
nobody needs the packages in the CRM before then and `release.yml` cannot publish from `dev` anyway. **The CRM
pilot screens decide what gets built next**: the plan put `composite-ui`
(Phase 5) before the pilot screens (Phase 8), this order flips it, so a composite is built when a pilot screen
needs it. Tick a box when it is done **and** its verification is noted in the handoff.

**Done means:** the four pilot screens work on web, the iOS simulator, the Android emulator and one real Android
phone; `pdf`, `charts` and `pivot` are published on npm; `docs/device-testing/native-verification.md` and the 1.0 criteria
exist. Work that serves none of these waits (see "Deferred" below).

### Stage 0: close what is already diagnosed (Alice, 1–2 days)

- [x] Android script regression: fixed, 16/16 in CI on Android 14 and 15 (run on `4075ab5`, 28/10).
- [x] A `.catch` on each optional `import()` in `packages/pdf/src/adapters.ts`, with a test like the pivot's
      `optionalPeers.test.ts`.
- [ ] **Alice, not blocking:** open `pivot-sample.xlsx` in Excel when a machine with it is at hand. Google Sheets
      done (28/10); Excel is stricter (the repair prompt). Export it from `/pivot` on the web.
- [x] Tell Gabriele about the `Collapse.tsx` change and its changeset (28/10).
- [x] Fill in the "Fatto" column of `crm-component-matrix.md` (28/10): Phase 3 stays at 55%, now counted.
- [ ] **Alice, not blocking:** say yes to deleting `backup/dev-before-rebase` and `backup/dev-before-ui-integration`
      (checked 28/10: everything in them is in `dev`).

### Stage 1: freeze the API

- [x] ~~Rename batch 3 and the one field contract~~: **dropped by Alice (28/10)**. The current names stay; see
      "Do not redo".
- [x] The chart palette type and values (B0, B2) and the charts' default (28/10). The brand gradient waits for a
      pilot screen that draws it.

### Stage 2: harden the library (in parallel with Stage 3)

- [x] **Alice:** the bugs that break an app (the review's §1 and §2, see "Library hardening"), each reproduced in a test first
      (28/10: 11 fixed).
- [x] The rest of §1 and §2, accessibility included, and toasts above dialogs (30/10).

### Stage 3: the pilot screens, cheapest first

Every gap a screen exposes becomes the next library task, with a general name (D4). `composite-ui` gets only
what these screens use.

- [ ] **Ask the CRM side now** for real report definitions and anonymised data for the screens, so this
      stage does not stall.
- [x] Report (charts and pivot): built 29/10 as a temporary page, gaps fixed (Phase 8 above), page deleted after
      the CI on `2de68fb`.
- [x] Sign-in with 2FA: built 29/10 as a temporary page, three bugs fixed (Phase 8 above), page deleted after the CI
      on `51b873f` (green; field heights unchanged on iPhone). No `OtpVerify` composite needed: `PinInput` +
      `Button` + `Banner` do it.
- [x] Contacts list with filters: built 29/10 as a temporary page, four `DataGrid` fixes (Phase 8 above). No
      `ListPage` or `AppShell` needed for it. Page deleted after the CI on `a830808` (green).
- [x] Customer detail with outcome: built 30/10 as a temporary page, five fixes (Phase 8 above); keyboard
      avoidance (1.6) found and fixed; no `DetailPage` or `FormDialog` needed. Page deleted.

### Stage 4: the minimum of Phase 1 for a 1.0

The task list agreed on 2026-11-02 ("part 1": prove the library works on phones). Who does what and where:

- [x] Check the CI of 30/10's commits (run of 2/11): iPhone 13/13 PASS, screenshots right. Android 14 and 15 at
      14/16: the two text-field steps looked a field up by `content-desc`, which the library's fields no longer have
      since the TalkBack fix (they are named by their label). `scripts/android-interact.mjs` now finds the label's
      text and the field under it; 16/16 on the local emulator at the CI's screen size (2/11). CI confirmed it:
      16/16 on Android 14 and 15 (run of 2/11, 17:49).
- [x] `docs/device-testing/native-verification.md`, the component × platform matrix (A7, 2/11), filled for the pilot screens'
      components and the add-ons (42 rows), every cell with its source. Web and the local Android emulator are covered
      (the pilots); iPhone only for what `/native-check` draws (about a third, nothing tapped); **no real phone and
      no VoiceOver anywhere**. The file says what each empty column needs.
- [x] jest on three platforms in `packages/ui` (B1, 2/11). The whole suite runs as iOS and as Android (194 suites
      then 197 with the web ones, 3,374 tests); 24 tests failed as Android at first, all test-side (a required
      field is "Email *" there, ids, an iOS-only shadow, react-native-svg's Android root) except **one library
      bug**: `inputProps.accessibilityLabel` lost to the label tie on Android (fixed, changeset
      `field-own-accessibility-label-android.md`). Web: `@testing-library/react-native` cannot read the DOM, so
      the suite is not run there; a small web set (`src/__web_tests__`, `@testing-library/react`, 18 tests)
      covers roles and `aria-*`, Escape in dialogs, Enter in a form, the focus ring, no button in a button. Each
      web test was seen failing with the code it guards broken.
- [ ] **Open:** a required field's name on Android is its label view: TalkBack's text is "Edit box for Work email
      \*" (heard 2/11; whether the voice says "star" depends on the user's punctuation setting). iOS says "Work
      email" and nothing about required. Proposal: announce "required" in words on both platforms; not done (it
      changes every required field's name and the tests that look fields up by it).
- [x] `expo export -p ios` and `-p android` in `examples/consumer` (1.2, 2/11): added to `consumer-smoke.yml` and the
      app's `smoke` script. Run locally on a copy of the app without `device` (see below): `@its/glowup-ui@0.12.0`
      from npm type-checks and bundles for web (510 modules), iOS (850) and Android (848).
- [ ] **Found 2/11: `@its/glowup-device` and `@its/glowup-notifications` are not on npm** (404 without a login;
      Alice confirmed logged in on npmjs.com: they do not exist; only `ui` 0.12.0 is). Their first publish is
      Stage 5 work, like `pdf`, `charts` and `pivot`. The Release of 22/10 on `master` (`956a46b`, PR #108) failed in "publish": `ui`
      0.12.0 went out, `device` 0.12.0 did not. Consumer smoke has failed since ("`@its/glowup-device@0.12.0`
      never became resolvable": 22/10, 26/10, 2/11), unnoticed because it runs on `master` only. Likely cause: no
      trusted publisher for those packages on npmjs.com (each needs its own, see `release.yml`). Belongs to the
      Stage 5 release work; until then the smoke job cannot install.
- [x] No `SafeAreaProvider` needed (1.12, 30/10): the insets are zero without one.
- [x] TalkBack pass on the pilot screens' components (1.10, 2/11, local emulator, TalkBack 15). Method: the
      accessibility tree of 35 component pages (`uiautomator dump`), then TalkBack's own speech ("Display speech
      output") for each finding, before and after the fix. Touches go through the emulator's gRPC (`sendTouch`):
      `adb input` taps and keys are injected and TalkBack ignores them. Found and fixed (changeset
      `talkback-pass-names.md`): **icons read as a stray character** in every pressable row, card, grid row,
      breadcrumb and badge (`Glyph` now hidden from screen readers; heard "Roadmap 2027.pdf, Edited yesterday ·
      2.4 MB. Button"); **a `Switch` without `label` had no name** (new `accessibilityLabel` prop; the playground's
      33 such switches named); **`Avatar` without `onClick` was "Image. disabled"** (now "Image"); **`StatusBadge`
      read twice** in a row. Not reached by the tree (a spinner keeps the page busy): `IconButton`, `Autocomplete`.
- [x] **Component fixes after the pass (2/11, changeset `long-lists-and-keyboard.md`, each test first, seen on the
      local emulator):** the endless calendar no longer warns "VirtualizedLists should never be nested" inside a
      page that scrolls, and keeps the finger on Android (a drag moved June to July, the page stayed); `Select`
      and `Menu` are virtualized (`FlatList`; on the device a `height: "100%"` in `Select`'s rows stretched
      each row to 144 dp inside the list: removed, rows back to 52 dp); `Autocomplete`'s suggestions open above
      the field when the keyboard takes the room below (seen); a `DataGrid` sort no longer redraws custom cells
      whose `renderCell` declares one or two parameters (and an `id` of 0 is keyed by id); `FAB` without
      `label` and icon-only `Button` warn once in development (`internal/devWarning`). The Card page overflow
      was the galleries' fixed 380-px frames: the variants generator turns a frame of 320 px or more into
      `width: "100%", maxWidth` (44 galleries; Card checked on the Pixel 8).
- [ ] VoiceOver pass on the same components (1.10). **Needs an iPhone or a Mac**, see "iPhone" below.
- [ ] The playground's pages on iOS by hand (0.6). CI covers `/native-check` on the simulator; the rest needs the
      iPhone or the Mac.
- [ ] The playground's web build in Safari on Alice's iPhone (GitHub Pages), with VoiceOver: the library in a phone
      browser. **Alice**, no setup.

**iPhone (2/11).** Alice has an iPhone but no Mac. A custom native app on an iPhone needs Xcode on a Mac or a paid
Apple Developer account. Expo Go (App Store) runs every module the playground uses except the PDF viewer's own
(`requireOptionalNativeModule`, so the PDF page fails softly), but: the App Store Expo Go is on SDK 57 only until the
SDK 58 version ships ("within a few weeks" of 15/10), after which it no longer opens our SDK 57 playground; it needs
login to an Expo account in both the CLI and the app; and Expo's docs disagree on whether an EAS Update (the way
around the office network, which blocks the iPhone from reaching Metro) loads in Expo Go. **Checked 2/11: Alice's
Expo Go is already on SDK 58.0.0, so it cannot open the playground (SDK 57). Expo Go is out**; the native iPhone
checks (VoiceOver, the pages by hand) wait for the colleague's Mac, unless the repo moves to SDK 58.

**The colleague's Mac (plan of 4/11).** Not the pilot pages (deleted): the playground itself, built with
`npm ci --ignore-scripts`, then `npx expo run:ios` in `apps/playground` (simulator) or `npx expo run:ios --device` (an
iPhone on the Mac, a free Apple ID in Xcode: the app lasts 7 days). What to check is the iPhone column of
`device-testing/native-verification.md`, every "–" and "◐", in this order: fields and the keyboard; dialogs, sheets and menus; lists
and data (with `WeekStrip`, `DayTimeline`, `Skeleton`); buttons and navigation (safe areas); the PDF, pivot and chart
gestures; then dark mode and rotation on every page. VoiceOver only on a real iPhone (the simulator's Accessibility
Inspector reads names and roles, not speech). Results go back into that table. **Since 5/11 the steps are written for the colleague in `docs/device-testing/README.md`**, with the table in the same folder. **Since 9/11 every check has written steps: `docs/device-testing/testbook.md`**
(144 cards, ~800 steps with stable IDs and the expected result: every library component, every chart, the device
pages, notifications, the native hooks, drag and drop, and the layout editor's 18 steps, moved there). A test
(`testbook-coverage.test.ts`) fails if an inventory component has no card. Results still go to `native-verification.md`. Not written yet: an iOS counterpart of
`android-interact.mjs` in `native.yml`, which would tap and type on the CI simulator (optional, about one session).

### Stage 5: publish (last, after Stages 4 and 6)

The branch decision can be taken any time before this. Before the first publish, `dev`'s `ui` (0.11.1) must move past
npm's 0.12.0 (`master`'s), or the next minor bump collides with it.

- [x] **Alice:** the release pipeline for `pdf`, `charts`, `pivot` (A9): trusted publishers, `release.yml`,
      `ci.yml`, changesets. 0.x while the API settles. **Done 30/11:** trusted publishers for all nine packages, first
      publishes by hand (npm runs them as staged: a `0.0.0-stage` placeholder, then the version), then PR #110 published
      `ui` 0.13.0, `device` 0.12.1, `notifications` 0.3.3, `pdf`/`charts`/`pivot` 0.1.0, `rfid-honeywell` 0.1.3 from CI.
- [x] **Alice + Adriano + Gabriele: which branch publishes** (28/10). **Settled 30/11:** `dev` reached `master` through
      `claude/appshell` (PR #115, which had merged `master` and `dev`), and `dev` = `master` since PR #110. `release.yml` publishes from `master` only, and
      `dev` and `master` have split (140 and 105 commits). `@its/glowup-ui@0.12.0` on npm is `master`'s, without
      `dev`'s library work, and `pdf`, `charts`, `pivot` are built against `dev`'s `ui`. Options: `dev` into
      `master` through a PR (the one published line 1.0 needs); a `next` pre-release from `dev`; or postpone.
      Nothing can be published until this is decided.
- Before the first publish of `pdf`, `charts`, `pivot` (checked 28/10; `publint` and `attw` are clean on all three):
  - [x] `pdf` no longer packs `android/build/` (213 files of local Gradle output); `pivot` no longer packs the
        test helper `export/__fixtures__`.
  - [x] A `LICENSE` in each of the three (MIT, IT Solutions S.r.l., the text of AuraPivot's, whose engine `pivot`
        copies). `ui`, `notifications` and `device` still have none: tell their owners.
  - [x] The `@its/glowup-ui` peer range: `changeset version` rewrites it to the `ui` version it produces (`>=0.13.0`
        with the changesets pending on 30/11), so it is not set by hand.
  - [x] READMEs as npm pages (4/11): install with the optional peers, a usage example (the `pdf` and `pivot` ones
        type-checked against the source, the pivot one also run through the engine), the props, where it works and what was
        checked, limits, license; no links into `docs/`. "Not on npm yet" deleted from `charts` and `pivot` (30/11);
        `pdf`'s on 30/11, when it left `private` (0.0.0 published by hand from a terminal, as were `device` and `notifications`).
  - [x] `private: false`, a first changeset for each, `release.yml`'s comment (30/11).
  - [x] `examples/consumer` on `ui` 0.13's API (1/12: `Switch`, `variant`, `onClick`, `onChange`; the smoke had
        stopped at the type-check after PR #110).
  - [ ] `examples/consumer` plus `consumer-smoke.yml` installing the three.

### Stage 6: one real phone, then 1.0

- [ ] An `arm64` build from CI on one real Android phone, through the pilot screens. iPhone only if an Apple
      Developer account becomes available.
  - **5/11: the phone is a ZTE Blade A51** (Android 11, 32-bit `armeabi-v7a` only, 2 GB, `low_ram`), so the build
    is a local Release for `armeabi-v7a`, not CI's `arm64`. Connected over USB (the first cable carried nothing).
    On Windows the C++ part overflows the 260-character path limit: built with a short CMake staging dir (one local
    line in the generated `android/app/build.gradle`; the full recipe, written for a Claude to follow, is
    `docs/device-testing/android.md`).
  - **6/11, on the ZTE:** `/native-check` all PASS (PDF search off on Android 11, as designed); Alice by hand: PDF
    (pinch, print, save), charts (taps), pivot (both scrolls). Every one of the 104 component pages opened in turn:
    two broke (Editable closed the app, Portal logged an error, both browser globals in the generated galleries),
    fixed with a test (`7929afb`). The components gallery took 5.6 s to appear: now 1.8 s, previews mounted as the
    reader scrolls, native only (`80e8121`). `android-interact.mjs` cannot run past step 1 on a phone (it needs a
    hardware keyboard). With the fixed app, all 139 playground pages four times (light, dark, landscape, font
    at 130%): no crash, no log error; 4,000 random `monkey` events: no crash. The accessibility dump flags empty
    fields as unnamed, a false alarm (Android ties them to their label with `accessibilityLabelledBy`). Left: the table row by row, TalkBack on the phone, a recent Android (a colleague's
    Android 17), the layout editor's checklist (Gabriele's).
- [ ] The 1.0 criteria, deprecation and Expo support policy, adoption guide (1.13); release. **Drafted 2/11 in
      `docs/release-1.0.md`**, with six open questions for whoever owns the releases, not Alice (which packages, which Expo SDKs, deprecation length,
      which branch, real phones, B3/B4); in force once decided.

### After publishing: the CRM (Alice, 2026-11-02)

**The CRM is built only after everything above is ready and published**, installing from npm. Nothing CRM-side
blocks or comes before publishing: no `next` pre-release, no tarballs to feed it early. When it starts, the pivot in
WaveActivitiesReport (also the parity test against a real report) and the four bar charts with `column`, `target`,
`marker`, `dimmed` (Inbound first) are its first pieces.

### Deferred until a pilot screen or a CRM user asks

Phase 9; the pivot's field panel, filters, calculated fields, conditional formats, drill-through and saved
configurations; `ScatterChart`, `AreaRange`, `TimelineChart`; chart horizontal scrolling; RTL (1.9); animation
work without a seen defect (1.8); rounded icon glyphs; the PDF inside a phone browser and its "visible region";
the rename to Solaris UI; the "Library: what is left to build" items no screen needs.

**Expo SDK 58 (note, 2/11; left out for now by Alice).** SDK 58 is out (15/10: React Native 0.88.1, React 19.3,
Reanimated 4.7.1, react-native-svg 15.16); the repo is on 57 (0.86.3, 19.2.3, 4.5.1, 15.15.4). Our peer ranges
accept 58's versions, so an SDK 58 app installs the packages, but nothing has been run on it. To know: a branch that
moves the repo to 58 (all native versions together), the tests and the native CI. It belongs with the 1.0 rules'
Expo support policy (57, 58 or both); the App Store's Expo Go already runs only 58.

## Open questions

- Waiting for a yes or no, each with the default if nobody answers:
  - Rounded icon glyphs through a second icon set (Material Icons Rounded) via the palette's `iconSet`, like Eva?
    Default: not started.
  - `QrCode` uses fixed colours in the example rather than theme tokens (a light code on dark scans badly). Default:
    keep.
  - `Autocomplete` follows `Select` (`value` and `onChange(selected)`, the typed text moving to `inputValue` and
    `onInputChange`)? It would break its current `onChange(text)`. Default: leave as is.
- Which Android versions do the CRM's users have? Do they open PDFs in the app or in a phone browser?
- Charts (27/10, to confirm): the "Status" header in the table, and `BarMarker.icon` as an `IconSource`.
- Testing on a real phone. Android needs an `arm64` build in CI; iPhone needs an Apple Developer account and an EAS
  build. Alice said "not for now".
