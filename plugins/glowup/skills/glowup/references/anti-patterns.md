# Anti-patterns & Gates

The failure modes this skill exists to stop, with before/after. Run all three before delivery.

---

## Gate 1 — No reinvention

**FAIL** — hand-rolled list rows where `ListItem` exists:
```tsx
{items.map((it) => (
  <TouchableOpacity key={it.id} style={{ flexDirection: "row", padding: 12 }} onPress={...}>
    <Image source={...} style={{ width: 40, height: 40, borderRadius: 20 }} />
    <View style={{ marginLeft: 12 }}>
      <Text style={{ fontSize: 16 }}>{it.title}</Text>
      <Text style={{ fontSize: 13, color: "#666" }}>{it.subtitle}</Text>
    </View>
  </TouchableOpacity>
))}
```
Three violations at once: reinvented `ListItem`, hardcoded values, hardcoded color.

**PASS:**
```tsx
{items.map((it) => (
  <ListItem
    key={it.id}
    primaryText={it.title}
    secondaryText={it.subtitle}
    icon={<Avatar source={it.avatar} />}
    onClick={() => open(it.id)}
  />
))}
```

**FAIL** — custom confirm dialog, built on React Native's own `Modal`:
```tsx
<Modal visible={open}>
  <View style={{ padding: 24 }}>
    <Text>Eliminare l'intervento?</Text>
    <View style={{ flexDirection: "row" }}>
      <Pressable onPress={cancel}><Text>Annulla</Text></Pressable>
      <Pressable onPress={confirm}><Text>Elimina</Text></Pressable>
    </View>
  </View>
</Modal>
```
**PASS:**
```tsx
<AlertDialog
  visible={open}
  title="Eliminare l'intervento?"
  message="L'operazione non è reversibile."
  actionText="Elimina"
  cancelText="Annulla"
  destructive
  onAction={confirm}
  onCancel={cancel}
/>
```

**Escape hatch** — allowed only with an explicit one-liner, e.g.:
`// No Glowup primitive for a signature pad; DateTimePicker/Input can't compose to this. Custom.`

---

## Gate 2 — Token discipline

**FAIL:**
```tsx
<View style={{ padding: 20, borderRadius: 10, backgroundColor: "#F3EDF7", marginBottom: 13 }}>
  <Text style={{ fontSize: 18, fontWeight: "600", color: "#1D1B20" }}>Riepilogo</Text>
</View>
```
`20`, `10`, `13`, two literal hex, raw `fontSize`+`fontWeight` — four violations.

**PASS:**
```tsx
const { theme } = useTheme();
<Paper elevation={1} style={{ padding: theme.spacing.l, marginBottom: theme.spacing.m }}>
  <Typography variant="titleLarge">Riepilogo</Typography>
</Paper>
```
`Paper` handles surface tone + radius from the system; spacing from the scale; type from a variant;
color inherits from theme via `onSurface`.

**Checklist:** no literal hex in styles · spacing ∈ {4,8,16,24,32} · radius ∈ {8,12,16,28} ·
no raw `fontSize` (use `Typography variant`) · colors via `useTheme()` · no `#D97757`/terracotta,
no purple-cyan gradient.

---

## Gate 3 — No card-dump / flat hierarchy

**FAIL** — every section is a `Card`, all equal weight (the single most common slop here):
```tsx
<ScrollView>
  <Card><Typography variant="titleMedium">Cliente</Typography>...</Card>
  <Card><Typography variant="titleMedium">Dettagli</Typography>...</Card>
  <Card><Typography variant="titleMedium">Attività</Typography>
    {tasks.map(t => <Card key={t.id}>...</Card>)}  {/* list rendered as cards */}
  </Card>
  <Card><Typography variant="titleMedium">Note</Typography>...</Card>
</ScrollView>
```

**PASS** — one primary element, sections via headings + dividers, list via `ListItem`:
```tsx
<ScrollView contentContainerStyle={{ padding: theme.spacing.m, gap: theme.spacing.l }}>
  {/* primary element: the intervention itself, elevated and dominant */}
  <Paper elevation={2} style={{ padding: theme.spacing.l }}>
    <Typography variant="headlineSmall">{intervento.titolo}</Typography>
    <StatusBadge label={intervento.stato} type="info" />
  </Paper>

  {/* sections are headings + spacing, not cards */}
  <View>
    <Typography variant="titleMedium">Cliente</Typography>
    <Divider style={{ marginVertical: theme.spacing.s }} />
    ...
  </View>

  <View>
    <Typography variant="titleMedium">Attività</Typography>
    <Divider style={{ marginVertical: theme.spacing.s }} />
    {tasks.map(t => <ListItem key={t.id} primaryText={t.nome} secondaryText={t.durata} />)}
  </View>
</ScrollView>
```

**Rules:**
- `Card` = a discrete entity the user acts on as a whole (an intervention tile in a grid, a
  selectable client). NOT "a section of this screen" and NOT "each row of a list."
- Homogeneous list → `ListItem` / `DataGrid`. Never N cards.
- Page sections → `Typography` (title variant) + `Divider`/spacing.
- Exactly one primary element per screen, visually dominant (elevation, size, or position). If
  everything reads as equal weight, hierarchy is missing — fix before shipping.
- Nested cards (card inside card) are almost always a FAIL.

---

## Secondary check — states
Data-backed surfaces need: loading (`Skeleton`), empty (`EmptyState`), error path. Interactive
controls need `disabled`. A screen that only renders the happy path is incomplete.
