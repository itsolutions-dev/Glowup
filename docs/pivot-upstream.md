# Provenienza del codice copiato in `@its/glowup-pivot`

Riguarda `packages/pivot/src/` (`core`, `options`, `localization`, `hooks`, `context`, `utils`). Progetto: `docs/superpowers/specs/2026-10-23-pivot-core-design.md`.
Regole di lavoro: `packages/pivot/CLAUDE.md`.

Il motore del pivot è il sorgente di **AuraPivot** (repo `itsolutions-dev/AuraPivot`), copiato nel pacchetto, non una dipendenza. Licenza **MIT**,
© 2026 IT Solutions S.r.l. La repo AuraPivot non si modifica mai.

## Origine

- **Versione:** AuraPivot **2.6.0**.
- **Dove:** `C:\Users\a.rossi\Documents\Dev\AuraPivot-master\AuraPivot-master`, copiata il 2026-10-23.
- **Commit:** non noto. Quella cartella è un'esportazione senza `.git`. Finché non c'è il commit vero, l'identità della copia è l'hash
  sotto. Se si ritrova la repo con la cronologia, scrivere qui il commit.
- **Hash dei sorgenti** (SHA-256 dell'elenco ordinato degli hash SHA-256 dei 39 file, calcolato **prima** di ogni modifica):

  `c8a85a018979714352e171026e381acd4de891ea00bd1fd6ae38c8af6041c990`

  Si rifà dalla cartella di AuraPivot con:
  `find pivot-core options localization hooks context utils -type f ! -path 'pivot-core/export/*' | sort | xargs sha256sum | sha256sum`.
  L'elenco comprende anche `localization/dictionaries.test.ts`, che non è stato copiato (vedi sotto).

## Cosa si è copiato

| In AuraPivot                                   | In `packages/pivot/src/`       | Note                                             |
| ---------------------------------------------- | ------------------------------ | ------------------------------------------------ |
| `pivot-core/` (senza `export/`)                | `core/`                        | Test compresi.                                   |
| `options/`                                     | `options/`                     | Test compreso.                                   |
| `localization/` (senza `dictionaries.test.ts`) | `localization/`                | `en.json`, `it.json`, `merge.ts`, `types.ts`.    |
| `hooks/`, `context/`, `utils/`                 | `hooks/`, `context/`, `utils/` | Test dell'hook compreso (riscritto, vedi sotto). |

**Non copiati:** `components/` (338 KB: MUI, `react-virtuoso`, DOM; l'interfaccia si riscrive), `AuraPivot.tsx`, `theme/`,
`pivot-core/export/` (esportazione Excel: tornerà nel pezzo 5, solo web), `localization/dictionaries.test.ts`.

## Differenze volute

Tutto il resto è identico all'originale, salvo lo stile (Prettier: doppi apici, virgola finale; nessun cambio di logica).

1. **Niente esportazione Excel nel core.** Non si copia `export/ExcelExporter.ts`; tolti da `core/PivotEngine.ts` l'import e il metodo
   `exportExcel`, da `core/index.ts` l'esportazione di `exportMatrixToExcel`. Motivo: usa `document`, `Blob` e `import("exceljs")`, che
   non devono arrivare nel bundle nativo. Tornerà come entry separata, solo web.
2. **Il locale si passa sempre, `navigator` non si legge.** `formatNumberWithFormat(value, section, locale = "en-US")` ha il terzo
   parametro (l'originale leggeva `navigator.language` per separatori e valuta «System»: su Hermes è sempre `en-US`, quindi un report
   in italiano usciva all'americana). `getSystemSeparators(locale)` e `getSystemCurrency(locale)` ricevono il locale.
   `DateFormatter.resolveLocale` ricade su `en-US` senza guardare `navigator`. Chi chiama passa il locale dell'engine (`PivotEngine.setLocale`). Le intestazioni delle dimensioni di tipo data passano ora `locale: this._locale` (l'originale non lo passava e ripiegava sul browser: `core/PivotEngine.ts`, test `PivotEngine.locale.test.ts`). **Restano al locale del runtime quando `setLocale` non è stato chiamato**, come nell'originale: `formatMeasureValue` (`aggregation/Aggregator.ts`) e gli ordinamenti (`slice/TreeBuilder.ts`, `slice/FilterEngine.ts`); il renderer deve sempre chiamare `setLocale` e passare `engine.getLocale()` a `formatNumberWithFormat`.
3. **Separatori senza `Intl.NumberFormat.formatToParts`** (manca su Hermes per iOS, dove l'originale ricadeva in silenzio su `,` e `.`):
   si ricavano da un campione formattato, `format(12345.6)` con `numberingSystem: "latn"`; il gruppo è il primo segno non cifra, il
   decimale l'ultimo. Se il campione ha un solo segno, il gruppo ripiega su `.` quando il decimale è `,` (l'originale ripiegava sempre su `,`).
4. **Test portati a jest.** `import … from 'vitest'` tolto, `vi.` → `jest.`. `hooks/usePivotMatrix.test.tsx` riscritto con
   `@testing-library/react-native` (`await renderHook`, `await act`) invece di `@testing-library/react` con happy-dom; il test del caricamento differito usa i timer finti di jest (con quelli veri falliva a intermittenza sotto carico).
   `intlCaching.test.ts`: il test dei separatori ora passa `"it-IT"` (leggeva `navigator.language`). Non portati:
   `localization/dictionaries.test.ts` (usa `import.meta.glob` di Vite e legge i componenti, che non copiamo) e
   `export/ExcelExporter.test.ts` (non copiato l'esportatore).
5. **Import:** `../pivot-core` → `../core`.
6. **Dizionari tipizzati.** `localization/dictionaries.ts` (nuovo) esporta `localizationEn` e `localizationIt` come
   `LocalizationDictionary`: tsc non emette i `.json`, e riesportarli da `index.ts` rompeva le dichiarazioni (`attw`).
7. **Tre file nostri:** `src/index.ts` (l'API pubblica del pacchetto), `src/__tests__/` (`exports`, `no-web-apis`) e
   `core/format/locale.test.ts`.
8. **Tre messaggi d'errore dell'esportazione nei dizionari** (3/11): `toolbar.exportUnavailable`, `toolbar.exportNoSharing` e
   `toolbar.exportFailed` in `en.json` e `it.json`, letti dalla barra del `PivotGrid` (`grid/PivotFrame.tsx`) quando un'esportazione
   non riesce. L'originale non li ha (la sua esportazione è solo web, con `exceljs`). Test: `__tests__/pivotToolbar.test.tsx`.
9. **L'intersezione delle righe di una cella** (3/11, `matrix/MatrixComputer.ts`, `intersectIndexes`): l'originale faceva un `Set`
   della lista più corta e scorreva la più lunga a ogni cella, cioè quasi tutto il dataset per ogni cella (la colonna «true» ha due
   terzi delle righe): il costo era righe × gruppi. Ora il `Set` della lista più lunga si fa una volta (`WeakMap` per lista) e si
   scorre la più corta; le liste sono crescenti, quindi il risultato e il suo ordine sono gli stessi. Node, 50.000 righe e 107 sedi:
   da circa 5 s a 1,4 s.
10. **I confronti degli ordinamenti con un `Intl.Collator` riusato** (3/11, `format/intlCache.ts` `getCollator`, usato da
    `slice/TreeBuilder.ts`, `slice/FilterEngine.ts` e `matrix/MatrixComputer.ts` al posto di `localeCompare(b, locale, { numeric: true })`):
    su Hermes per Android ogni `localeCompare` con un locale crea un collator, circa 10 ms a chiamata (misurato sull'emulatore: 10.000
    chiamate 103 s), quindi ordinare qualche centinaio di gruppi richiedeva secondi. Stesso risultato: `localeCompare` è definito come
    il `compare` di quel collator. Emulatore, 5.000 righe e 107 sedi: da 12 s a 0,6 s; aprire o chiudere un gruppo da 12 s a 0,1 s.
    Resta da evitare nel core qualunque `localeCompare` o `toLocaleString` con un locale (6 ms a chiamata il secondo).
11. **Il pannello dei campi e la barra dei filtri, portati dai componenti** (25/11, `src/fields/`, non dal core): `sliceEdits.ts` è
    `components/FieldList/sliceEdits.ts` dell'originale (le zone, `ensureMeasuresAnchor`, `stripFromSlice`, `applyZoneDrop`) senza il
    trascinamento HTML5 (`DRAG_TYPE`, `startDrag`, `readDragPayload`): il trascinamento è il `DragDropProvider` della libreria e il carico
    viaggia come `data` del `Draggable`; `dropTarget` (nuovo) converte l'indice di rilascio della libreria nell'indice di chip che
    `applyZoneDrop` riceve. `FieldPanel.tsx` riscrive `FieldList.tsx` sulla libreria: tutti i campi (le parti di una data sotto la data),
    le quattro zone, aggregazione e «nascondi» di un valore, «Mostra totali» per riga o colonna, Applica/Annulla; un tocco su un campo o
    su una chip apre un menu con gli stessi spostamenti. Lasciati fuori: rinomina, formati data, colonne del
    drill-through (i campi calcolati: punto 14). `FilterBar.tsx` riscrive `FilterBar/FilterBar.tsx` (stesse modalità per tipo; l'elenco dei valori è
    `shared/MemberChecklist.tsx` rifatto con `SearchBar` e `Checkbox`; le date con il `DatePicker`). Le voci dei dizionari sono quelle
    dell'originale (`fieldsList`, `filterBar`, `filterEditor`). Test: `fields/sliceEdits.test.ts`, `__tests__/pivotFields.test.tsx`.
12. **Le didascalie date dai metadati alle parti di una data restano** (26/11, `core/data/DateHierarchyExpander.ts`): l'originale
    scriveva sempre `«campo» («parte»)` per `campo.Year`, `campo.Month` e le altre parti, anche quando i metadati ne davano una
    (`"callDate.Year": { caption: "Anno" }`), sicché un report italiano mostrava «Data chiamata (Year)». Ora una didascalia dei metadati
    per la parte vince; le altre restano `«campo» («parte»)`, con le parole di `hierarchyParts`. Le otto parti sono in un elenco
    (`DATE_SUBPARTS`) invece di otto blocchi uguali. Test: `core/data/DateHierarchyExpander.test.ts`.
13. **«Formato» nella barra** (26/11, `src/fields/FormatPanel.tsx`, non dal core): la parte «Formato numero» del dialogo di formato
    dell'originale (decimali, separatori, valuta e suo allineamento, valore nullo, percentuale), scritta con `setFormat({ values })`.
    Lasciati fuori: carattere, colori, regole condizionali, posizione dei totali, densità, titolo e nota. La riga del totale
    complessivo si chiama `grid.grandTotal` («Totale complessivo»), non `grid.total`, con i valori in colonna e con un solo
    valore in riga (`grid/model.ts`); con più valori in riga porta le loro didascalie.
    Test: `__tests__/pivotToolbar.test.tsx`, `grid/model.test.ts`.
14. **Valori calcolati nel pannello, configurazioni salvate e voci proprie nella barra** (non dal core, salvo `formulaError`):
    `core/matrix/MatrixComputer.ts` esporta `formulaError(formula, campi)` (il messaggio che una cella mostrerebbe, o null), usato dal
    pannello per rifiutare una formula rotta. `FieldPanel.tsx` aggiunge, con le voci `calculatedField` dell'originale, «Aggiungi valore
    calcolato», modifica e rimozione sulla riga del campo calcolato e la chip con l'icona `function-variant`; il valore va al motore al
    salvataggio del suo dialogo, non con Applica. `grid/ConfigurationBar.tsx` (nuovo, sezione `configurations` dei dizionari, nostra):
    il select delle configurazioni con «Crea nuova», Rinomina, Elimina e Salva, per `PivotGridProps.configurations`; `toolbar` può
    essere `{ leading }`. Test: `__tests__/pivotConfigurations.test.tsx`, `__tests__/pivotFields.test.tsx`.

15. **L'ordine dei membri come nei dati** (`core/slice/TreeBuilder.ts`, nel core): un campo con `fieldSort: { mode: 'source' }` non
    riordina i suoi membri per ordine alfabetico, che restano nell'ordine in cui compaiono nei dati (di default l'originale li ordina,
    qui come prima). Serve a un report le cui righe sono già in un ordine scelto (squadre, pipeline, listini). Test: `grid/model.test.ts`.

Una prova (`src/__tests__/no-web-apis.test.ts`) fallisce se `exceljs`, `document.` o `navigator` rientrano nel core.

## Come si aggiorna

A mano e di rado: prendere la versione nuova di AuraPivot in una cartella a parte, rifare la copia degli stessi file, riapplicare le
differenze sopra, far girare i test e aggiornare versione, commit e hash di questa pagina. Le differenze dal punto 2 in poi sono quelle
che si rompono in silenzio se si dimentica una riga: i test `locale.test.ts` e `no-web-apis.test.ts` le coprono.
