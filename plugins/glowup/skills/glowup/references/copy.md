# Product copy (Italian)

Secondary to the three gates, checked before delivery. UI text is **Italian**, in the product
voice. Code, prop names, and identifiers stay English.

## Voice
- Concise, direct, no filler. No exclamation-mark cheer ("Fatto!", "Perfetto!").
- Sentence case (Italian): "Salva modifiche", not "Salva Modifiche".
- Name things by what the user controls, not by the system internals: "Notifiche", not "Webhook".
- An action keeps the same word through the flow: button "Pubblica" → toast "Pubblicato".

## Buttons / actions
Active, specific verbs, not generic ones:
- `Button` label → "Salva modifiche", "Crea intervento", "Assegna tecnico" — not "Invia", "OK".
- Destructive `Menu`/`AlertDialog` → name the object: "Elimina intervento", not "Elimina".
- `AlertDialog` pairs: `actionText` = the verb ("Elimina"), `cancelText` = "Annulla". Pass both:
  `actionText` defaults to "OK" and without `cancelText` there is no cancel button.

## States — write them, don't skip them
- **EmptyState**: title = plain fact, description = what to do, action = the way to do it.
  e.g. title "Nessun intervento", description "Non ci sono interventi per questo periodo.",
  action { label: "Crea intervento" }. An empty screen is an invitation to act, not a dead end.
- **Errors** (`Banner type="error"`, `Snackbar severity="error"` or `useToast().error(…)`): say what happened + how to fix, in the product's
  voice, no apology, never vague. "Impossibile salvare: connessione assente. Riprova." — not
  "Si è verificato un errore" and not "Ops! Qualcosa è andato storto".
- **Success** (`Snackbar severity="success"` or `useToast().success(…)`): confirm the specific thing: "Intervento salvato".

## Labels & data
- Field labels short and recognizable: "Cliente", "Data intervento", "Tecnico assegnato".
- Don't restate the label in helper text; helper text adds constraint/format info only.
- Dates/numbers per Italian locale (handled via i18next — don't hardcode formats).

## Library defaults are English
The kit's built-in strings are English and must be passed in Italian where they show: `Select`
`placeholder` ("Select an option") and `emptyMessage` ("No options"), `SearchBar` `placeholder`
("Search"), `Table` `emptyMessage` ("No data"), `Dialog` `closeText` ("Close"),
`ProgressButton` `successLabel`/`errorLabel`, `Stepper` `backLabel`/`nextLabel`, and the date
pickers' `labels` (month and weekday names come from the `locale`, the buttons do not).
From the release after 0.16.1 the words only a screen reader says can be translated too: `Table` and
`DataGrid` `labels`, `Carousel` `labels`, `Stepper` `stepLabel`, `CodeBlock` `copyLabel` / `copiedLabel`,
`Banner` `closeLabel`, and `accessibilityLabel` on `Rating` and `Breadcrumbs`.
