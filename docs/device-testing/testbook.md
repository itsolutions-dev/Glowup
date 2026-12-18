# Testbook

**Come** si prova ogni componente e ogni funzione del telefono, e **cosa deve succedere**. Qui non ci sono risultati: quelli
vanno in [`native-verification.md`](native-verification.md), che dice dove una cosa è già stata provata. Per installare
l'app: [`README.md`](README.md) (Mac e iPhone) e [`android.md`](android.md) (telefono Android).

## Da dove parto

Dipende dal telefono che hai in mano. Le tre strade non provano le stesse cose.

| Telefono                             | Cosa ti serve                                                                                                                                                       | Cosa puoi provare                                                                                                                                   |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Android**, con l'app installata    | L'app "Glowup" sul telefono. Se manca o è vecchia, la compila e la installa Claude seguendo [`android.md`](android.md): tu colleghi il cavo e accetti sul telefono. | **Tutto il testbook.**                                                                                                                              |
| **iPhone con l'app**, tramite un Mac | Un Mac con Xcode: l'app si compila lì e si installa sul simulatore o sull'iPhone, come in [`README.md`](README.md). Da Windows non si può.                          | **Tutto il testbook.**                                                                                                                              |
| **iPhone senza Mac**, solo Safari    | Niente da installare: apri <https://itsolutions-dev.github.io/Glowup/> in Safari.                                                                                   | Le schede dei **componenti**, ma è la versione **web**: non vale come prova dell'app iPhone. Device, notifiche e i gesti del PDF lì non si provano. |

Quando segni i risultati, scrivi sempre quale delle tre era: "Android, app", "iPhone, app" o "iPhone, Safari (web)".

**L'ordine consigliato**

1. **Priorità 1**: prima [Device](#device) e [Notifiche](#notifiche) (solo con l'app: è dove il telefono conta di più),
   poi i componenti del CRM sezione per sezione.
2. **Priorità 2**, poi **priorità 3**. Per trovarle, cerca nel file "Priorità 2" o "Priorità 3".
3. I controlli comuni C1–C6 si possono fare in blocco: per esempio tutto il tema scuro di una sezione in un colpo solo.

Ogni scheda richiede 2–5 minuti. Non serve finire in un giorno: segna l'ultima scheda fatta e la volta dopo riparti dalla
successiva.

## Come si usa

1. **Apri la pagina** indicata sotto il titolo della scheda: il pulsante ☰ in alto apre il menu, la lente cerca per nome.
2. **Fai i passi della scheda**, nell'ordine, sull'**esempio in cima alla pagina** e sul suo pannello **Properties**. Le
   anteprime della sezione "Variants", più sotto, sono solo da guardare: non reagiscono ai tocchi. Il **primo** cambio
   in Properties ridisegna l'esempio da zero, quindi quello che avevi scelto o scritto lì si perde: è normale, non è un
   difetto. I cambi successivi lo tengono.
3. **Poi i controlli comuni** (C1–C6, qui sotto) sulla stessa pagina.
4. **Segna l'esito** di ogni ID: _ok_, oppure _non va_ con una foto e una frase su cosa hai visto.

**Le schede**

- **ID**: tre lettere del componente e un numero (`SEL-03`). Un ID non cambia mai: se un passo si toglie, il suo numero
  resta vuoto. Così "SEL-03 non va" vuol dire la stessa cosa oggi e fra un anno.
- **Priorità**: **1** = lo usa il CRM, oppure dipende dal telefono (device, notifiche); **2** = comune; **3** = raro. Si
  prova prima tutta la priorità 1.
- **Prima di iniziare**: cosa preparare prima del primo passo (un'impostazione, un permesso da azzerare). `—` se niente.
- **Da guardare**: i rischi già noti per quel componente sul telefono.

**Mandare i risultati.** Un messaggio o un file con il telefono (modello e versione di iOS o Android), se è un
simulatore o un telefono vero, e poi una riga per ID:

```text
iPhone 13, iOS 18.1, telefono vero
SEL-01 ok
SEL-02 ok
SEL-03 non va: l'elenco si chiude da solo mentre scorro (foto 1)
SEL C1–C6 ok
```

Le tabelle in `native-verification.md` le aggiorniamo noi. Un componente prende ✅ su una piattaforma quando **tutti** i
suoi passi sono _ok_ lì; ◐ se solo una parte.

**Aggiungere una scheda.** Ogni componente della libreria, ogni pagina del device e le notifiche hanno una scheda qui.
Un componente nuovo ne prende una nello stesso cambio, nella sua sezione, con un prefisso di tre lettere non ancora usato. Un test
(`apps/playground/__tests__/testbook-coverage.test.ts`) fa fallire la CI se un componente dell'inventario non ha una
scheda o se un ID compare due volte.

## Controlli comuni

Si fanno su **ogni** pagina, dopo i passi propri della scheda. Non si ripetono nelle schede.

| ID  | Controllo       | Come                                                                                          | Atteso                                                                                |
| --- | --------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| C1  | Tema scuro      | L'icona con la luna in alto                                                                   | Si legge tutto: niente testo chiaro su fondo chiaro, niente bordi spariti             |
| C2  | Rotazione       | Gira il telefono in orizzontale e poi di nuovo in verticale                                   | Niente tagliato o fuori schermo; quello che era aperto resta com'era                  |
| C3  | Testo grande    | Impostazioni del telefono → Display (Android) o Schermo e luminosità (iOS) → testo più grande | Il testo va a capo o si accorcia con "…"; niente si sovrappone                        |
| C4  | Tastiera        | Tocca ogni campo di testo della pagina                                                        | La tastiera non copre il campo in cui scrivi; si chiude toccando fuori o con indietro |
| C5  | Lettore schermo | Accendi TalkBack (Android) o VoiceOver (iOS) e scorri con un dito sulla pagina                | Ogni elemento dice nome, ruolo e stato (es. "Ship to, menu a tendina, Italy")         |
| C6  | Nessun errore   | Sviluppatori: il log (Metro o `adb logcat`). Gli altri: nessun riquadro rosso o giallo        | Nessun errore e nessun avviso che si ripete                                           |

TalkBack: Impostazioni → Accessibilità → TalkBack (se manca, "Android Accessibility Suite" dal Play Store). VoiceOver:
Impostazioni → Accessibilità → VoiceOver; comodo metterlo su tre clic del tasto laterale (Accessibilità → Abbreviazioni).

## Indice

| Sezione                                            | Schede       | Passi | Schede per priorità |
| -------------------------------------------------- | ------------ | ----- | ------------------- |
| [Campi e moduli](#campi-e-moduli)                  | 24           | 132   | 1: 6, 2: 14, 3: 4   |
| [Azioni](#azioni)                                  | 17           | 85    | 1: 5, 2: 8, 3: 4    |
| [Visualizzazione](#visualizzazione)                | 43           | 227   | 1: 12, 2: 20, 3: 11 |
| [Finestre e navigazione](#finestre-e-navigazione)  | 14           | 75    | 1: 4, 2: 7, 3: 3    |
| [Drag and drop](#drag-and-drop)                    | 5            | 26    | 2: 4, 3: 1          |
| [Layout, tema e provider](#layout-tema-e-provider) | 16           | 69    | 1: 3, 2: 2, 3: 11   |
| [Grafici, PDF e pivot](#grafici-pdf-e-pivot)       | 12           | 67    | 1: 4, 2: 6, 3: 2    |
| [Device](#device)                                  | 14           | 100   | 1: 14               |
| [Notifiche](#notifiche)                            | 1            | 10    | 1: 1                |
| [Hook nativi](#hook-nativi)                        | 6            | 28    | 2: 6                |
| [Editor di layout](#editor-di-layout)              | 1 (Gabriele) | 18    | 2                   |

Per trovare una scheda, cerca il nome del componente o l'ID (per esempio "SEL-"). Ogni componente della
libreria, ogni grafico, le pagine del device, le notifiche e gli hook nativi hanno la loro scheda.

## Campi e moduli

### Input

`/components/Input` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                                                             | Atteso                                                                                                                                                                  |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| INP-01 | Tocca il campo "Work email" e scrivi `mario`                                                                                       | Si apre la tastiera; sotto il campo compare in rosso "Enter a valid email address."; "Send link" resta grigio                                                           |
| INP-02 | Continua fino a `mario@acme.it`                                                                                                    | Il messaggio rosso sparisce e torna "We'll send a confirmation link."; "Send link" si accende                                                                           |
| INP-03 | Tocca "Send link"                                                                                                                  | Sotto il pulsante compare "Link sent to" seguito dall'indirizzo che hai scritto                                                                                         |
| INP-04 | In Properties accendi "Disabled", poi tocca il campo                                                                               | Il campo è sbiadito; la tastiera non si apre e non compare il cursore                                                                                                   |
| INP-05 | Spegni "Disabled". In Properties metti "Type" su "Number" e "Decimal separator" su "Comma (12,50)"; tocca il campo e scrivi `12,5` | Si apre la tastiera dei numeri, con la virgola; nel campo si legge "12,5", allineato a destra (il messaggio rosso sull'email qui è normale: l'esempio aspetta un'email) |

**Da guardare:**

- Con "Decimal separator" su "Point (12.50)", un telefono in italiano può mostrare solo la virgola sulla tastiera dei numeri: la virgola viene scartata e non si riesce a scrivere un decimale.
- TalkBack legge il campo come "Work email \*", con l'asterisco del campo obbligatorio: problema noto, ancora aperto.

### PasswordField

`/components/PasswordField` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                           | Atteso                                                                                                                    |
| ------ | ------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------- |
| PWD-01 | Tocca "New password" e scrivi `abcdefgh`         | Al posto delle lettere ci sono dei pallini; sotto compare la barra della forza con "Weak"; "Update password" resta grigio |
| PWD-02 | Tocca l'occhio a destra del campo                | Si legge "abcdefgh" e l'occhio diventa barrato; toccandolo di nuovo tornano i pallini                                     |
| PWD-03 | Aggiungi `A1` in fondo (il campo è `abcdefghA1`) | La barra passa a "Good"; "Update password" si accende                                                                     |
| PWD-04 | Tocca "Update password"                          | Sotto il pulsante compare "Password updated."                                                                             |
| PWD-05 | In Properties spegni "Show toggle"               | L'occhio sparisce; la password resta a pallini                                                                            |

**Da guardare:**

- iPhone: dopo aver mostrato e poi nascosto la password, scrivere un'altra lettera non deve cancellare tutto il campo.
- iPhone con il Portachiavi attivo: iOS può proporre una "password forte"; se la accetti, il campo si riempie e la barra si aggiorna.

### PinInput

`/components/PinInput` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                                                | Atteso                                                                                                                                        |
| ------ | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| PIN-01 | Tocca la prima casella sotto "Verification code"                                                                      | Si apre la tastiera dei **soli numeri**                                                                                                       |
| PIN-02 | Scrivi `123456`                                                                                                       | Ogni cifra va nella sua casella e il cursore passa da solo alla successiva; alla sesta compare "Phone verified" al posto di "Send a new code" |
| PIN-03 | Premi il tasto cancella (⌫) una volta, poi altre due volte                                                            | Al primo tocco si svuota l'ultima casella e torna "Send a new code"; poi il cursore torna alla casella prima e la svuota                      |
| PIN-04 | Tocca "Send a new code", poi la prima casella, e scrivi `111111`                                                      | Le caselle si svuotano; dopo la sesta cifra compare in rosso "That code is not right."                                                        |
| PIN-05 | Copia `123456` da un'altra app (es. Note). Tocca "Send a new code", tieni premuta la prima casella e scegli "Incolla" | Le sei caselle si riempiono tutte insieme e compare "Phone verified"                                                                          |
| PIN-06 | In Properties metti "Type" su "Alphanumeric" e tocca una casella                                                      | Si apre la tastiera con le lettere                                                                                                            |

**Da guardare:**

- Android: con alcune tastiere (Samsung, SwiftKey) il tasto cancella su una casella già vuota potrebbe non riportare il cursore indietro.
- Il codice che arriva per SMS (riempimento automatico) non è provabile da questa pagina.

### InputArea

`/components/InputArea` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                | Atteso                                                                                                                         |
| ------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| IAR-01 | Tocca il campo "What went wrong?" e scrivi `Non va`                                   | Si apre la tastiera; compare in rosso "Write at least 20 characters."; "Send ticket" resta grigio                              |
| IAR-02 | Premi il tasto Invio (a capo) e scrivi una riga; ripeti per 8–9 righe                 | Invio va a capo, non invia; il campo si allunga riga dopo riga fino a 8 righe, poi smette di crescere e il testo scorre dentro |
| IAR-03 | Con il dito scorri il testo dentro il campo, in su e in giù                           | Scorre il testo del campo, non la pagina                                                                                       |
| IAR-04 | Tocca "Send ticket"                                                                   | Sotto compare "Ticket sent: Non va" (la prima riga); "Send ticket" torna grigio                                                |
| IAR-05 | In Properties scrivi `3` in "Rows (fixed height)", poi aggiungi altre righe nel campo | Il campo resta alto 3 righe e non cresce più; il testo scorre dentro                                                           |

**Da guardare:** mentre il campo cresce, la riga in cui stai scrivendo deve restare sopra la tastiera.

### Select

`/components/Select` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                                                     | Atteso                                                                                                                                   |
| ------ | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| SEL-01 | Tocca il campo "Ship to"                                                                                                   | Si apre sotto il campo l'elenco dei cinque paesi; "Italy" è evidenziato                                                                  |
| SEL-02 | Tocca "France"                                                                                                             | L'elenco si chiude; il campo dice "France"; sotto compare "France: arrives in 2-3 days"                                                  |
| SEL-03 | Apri di nuovo l'elenco e tocca un punto vuoto della pagina, fuori dall'elenco. Su Android riaprilo e fai il gesto indietro | L'elenco si chiude e il paese resta "France"; con il gesto indietro si chiude solo l'elenco, la pagina resta                             |
| SEL-04 | In Properties accendi "Multiple"; apri l'elenco e tocca "Germany" e "Spain"                                                | L'elenco resta aperto, con una casella spuntata per ogni paese; il campo dice "Italy, Germany (+1)"; sotto ci sono tre righe di consegna |
| SEL-05 | Spegni "Multiple" e accendi "Nullable"; tocca la X nel campo                                                               | Il campo torna a "Choose a country"; sotto compare "Pick a country to see the delivery time."                                            |
| SEL-06 | In Properties accendi "Disabled" e tocca il campo                                                                          | Non si apre niente                                                                                                                       |

**Da guardare:**

- Un elenco lungo e un elenco dentro un dialogo con la tastiera aperta (corretti il 2/11): non provabili da questa pagina, qui ci sono 5 paesi e nessun dialogo.

### DatePicker

`/components/DatePicker` · Priorità 1 (CRM)

**Prima di iniziare:** in Properties metti "Locale override" su "it-IT". Il campo dice "24/10/2026" e sopra si legge "Your parcel arrives on sabato 24 ottobre."

| ID     | Azione                                                                                                                            | Atteso                                                                                                                           |
| ------ | --------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- |
| DPK-01 | Tocca l'icona del calendario a destra del campo "Delivery date"                                                                   | Si apre un riquadro con il calendario di ottobre 2026; il 24 è segnato; i giorni prima del 22 e le domeniche sono grigi          |
| DPK-02 | Tocca il 25 (domenica), poi il 27, poi "OK"                                                                                       | Il 25 non si lascia scegliere; il 27 sì. Con "OK" il riquadro si chiude, il campo dice "27/10/2026" e sopra "martedì 27 ottobre" |
| DPK-03 | Riapri il calendario, tocca il 29 e poi la parte scura fuori dal riquadro (su Android anche: riapri, tocca il 29, gesto indietro) | Il riquadro si chiude senza cambiare niente: il campo dice ancora "27/10/2026"                                                   |
| DPK-04 | Tocca il testo del campo, cancellalo, scrivi `28/10/2026` e premi Invio sulla tastiera                                            | Il campo tiene "28/10/2026"; sopra si legge "mercoledì 28 ottobre"                                                               |
| DPK-05 | Allo stesso modo scrivi `25/10/2026` e premi Invio                                                                                | Sotto il campo compare in rosso "Date outside the allowed range"; la frase sopra non cambia                                      |
| DPK-06 | Tocca la X nel campo                                                                                                              | Il campo si svuota e mostra "DD/MM/YYYY"; sopra si legge "Pick the day you will be home."                                        |

**Da guardare:**

- Android: con "it-IT" i nomi di giorni e mesi devono essere in italiano, nel calendario e nella frase sopra (le date passano dal motore JavaScript del telefono).
- Il campo per scrivere la data apre la tastiera normale, non quella dei numeri.

### Autocomplete

`/components/Autocomplete` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                                                         | Atteso                                                                                                                                                                                         |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ACP-01 | Tocca il campo "Assignee" senza scrivere niente                                                                                | Si apre la tastiera; sotto il campo compare un elenco con "Mara Quinn", "Theo Alvarez" e "Priya Nair", ognuno con il ruolo sotto il nome                                                       |
| ACP-02 | Scrivi `eng`                                                                                                                   | L'elenco mostra solo "Theo Alvarez" e "Jonas Weber" (tutti e due "Engineer"): la ricerca guarda anche il ruolo, non solo il nome                                                               |
| ACP-03 | Tocca "Jonas Weber"                                                                                                            | L'elenco si chiude; il campo dice "Jonas Weber"; sopra si legge "Assigned to Jonas Weber."                                                                                                     |
| ACP-04 | Tocca la X nel campo                                                                                                           | Il campo si svuota; sopra torna "Nobody is assigned yet."; il cursore resta nel campo e ricompare l'elenco dei tre nomi                                                                        |
| ACP-05 | Scrivi `zzz`                                                                                                                   | Al posto dei nomi compare "No one on the team matches."                                                                                                                                        |
| ACP-06 | In Properties accendi "Multiple"; tocca il campo, tocca "Mara Quinn" e poi "Priya Nair"; poi tocca la x sull'etichetta di Mara | Ogni nome scelto diventa un'etichetta nel campo e prende una spunta nell'elenco, che resta aperto; sopra "Assigned to Mara Quinn, Priya Nair."; dopo la x resta solo "Assigned to Priya Nair." |

**Da guardare:**

- Un campo nella metà bassa dello schermo deve aprire l'elenco sopra, non dietro la tastiera (corretto il 2/11): non provabile da questa pagina, qui il campo è in alto.
- La rotella che gira nella galleria "Variants" è voluta (la variante "loading"); con il lettore schermo la X nel campo può essere letta solo come "pulsante", senza nome.

### Checkbox

`/components/Checkbox` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                           | Atteso                                                                                                                |
| ------ | ---------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| CHK-01 | Guarda l'esempio senza toccare niente                            | "contract-v2.docx" è spuntato; "Select all" ha un trattino (scelta parziale); il pulsante dice "Download 1 of 4"      |
| CHK-02 | Tocca il testo "invoice-march.pdf" (non la casella)              | La casella si spunta lo stesso; il pulsante dice "Download 2 of 4"; "Select all" ha ancora il trattino                |
| CHK-03 | Tocca "Select all"                                               | Si spuntano tutti e quattro i file; "Select all" passa dal trattino alla spunta; il pulsante dice "Download 4 of 4"   |
| CHK-04 | Tocca di nuovo "Select all"                                      | Tutte le caselle si svuotano; il pulsante dice "Download 0 of 4" ed è grigio                                          |
| CHK-05 | In Properties accendi "Error" e metti "Label Position" su "Left" | La casella di "Select all" diventa rossa e il suo testo passa a sinistra della casella; le altre caselle non cambiano |
| CHK-06 | In Properties accendi "Disabled" e tocca "Select all"            | "Select all" è sbiadito e non cambia; le caselle dei file si toccano ancora (l'esempio spegne solo la prima)          |

**Da guardare:**

- Se in `/device/haptics` hai acceso la vibrazione dei controlli, ogni tocco dà una vibrazione breve.

### CheckboxGroup

`/components/CheckboxGroup` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                          | Atteso                                                                                                                                                                                                                    |
| ------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CKG-01 | Tocca "SMS" e poi "Phone call"                  | Le due caselle si spuntano; sotto si legge "We'll remind you by email, sms, call."                                                                                                                                        |
| CKG-02 | Tocca "Push (not available here)"               | È grigia e non si spunta                                                                                                                                                                                                  |
| CKG-03 | Togli la spunta a "Email", "SMS" e "Phone call" | Il titolo "Remind me by \*" e le caselle diventano rossi; sotto il gruppo compare in rosso "Pick at least one channel." al posto di "You can change this later in Settings."; sotto si legge "No reminders will be sent." |
| CKG-04 | Rispunta "Email"                                | Il rosso sparisce; torna "You can change this later in Settings." e "We'll remind you by email."                                                                                                                          |
| CKG-05 | In Properties metti "Direction" su "Row"        | Le scelte stanno una accanto all'altra e vanno a capo quando non c'è posto; niente tagliato sul bordo destro                                                                                                              |
| CKG-06 | In Properties accendi "Disabled" e tocca "SMS"  | Tutto il gruppo è sbiadito; niente si spunta                                                                                                                                                                              |

### DateTimePicker

`/components/DateTimePicker` · Priorità 2

**Prima di iniziare:** in Properties metti "Locale override" su "it-IT". Il campo "Appointment" mostra il 22 ottobre 2026 alle 10:30; sopra si legge "Choose a day and a time."

| ID     | Azione                                                                                                                          | Atteso                                                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DTP-01 | Tocca il campo "Appointment"                                                                                                    | Si apre un riquadro "Select date" con il calendario di ottobre 2026; il 22 è segnato; i giorni prima del 22 e le domeniche sono grigi; non c'è ancora "OK"                    |
| DTP-02 | Tocca il 25 (domenica), poi il 27                                                                                               | Il 25 non si lascia scegliere. Con il 27 il riquadro passa all'orologio: "Select time", in grande "10:30", in alto un pulsante con la data del 27                             |
| DTP-03 | Sul quadrante tocca il 15 (nel cerchio interno), poi il 45, poi "OK"                                                            | Dopo il 15 le ore diventano 15 e il quadrante passa da solo ai minuti; dopo il 45 si legge "15:45". Con "OK" il riquadro si chiude e il campo mostra il 27 ottobre alle 15:45 |
| DTP-04 | Tocca "Confirm booking"                                                                                                         | Il pulsante diventa "Booked" e grigio; sopra si legge "Booked for" seguito da "martedì 27 ottobre" e "15:45"                                                                  |
| DTP-05 | Riapri il riquadro, tocca il 29 e poi la parte scura fuori dal riquadro (su Android anche: riapri, tocca il 29, gesto indietro) | Il riquadro si chiude senza cambiare niente: il campo mostra ancora il 27 ottobre alle 15:45                                                                                  |
| DTP-06 | Tocca la X nel campo                                                                                                            | Il campo si svuota e mostra "Pick a day and a time"; "Confirm booking" è grigio; sopra si legge "Choose a day and a time."                                                    |

**Da guardare:**

- DTP-06: se sopra compare "Booked for undefined." è un difetto dell'esempio (non della libreria): segnalalo come _non va_ con la foto.
- Android: con "it-IT" giorni e mesi devono essere in italiano, nel calendario, nel campo e nella frase sopra. Con il lettore schermo il quadrante non si gira con i gesti: per le ore c'è "Opens on" → "Typed entry".

### Editable

`/components/Editable` · Priorità 3

**Prima di iniziare:** se all'apertura della pagina compare da sola la tastiera, chiudila: la apre la galleria "Variants" più sotto (noto, non è un difetto).

| ID     | Azione                                                                                                                  | Atteso                                                                                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| EDT-01 | Tocca "Atlas redesign" sotto "Project name"                                                                             | Il testo diventa un campo; si apre la tastiera e "Atlas redesign" è tutto selezionato                                                                            |
| EDT-02 | Scrivi `Atlas 2` e premi Invio sulla tastiera                                                                           | Il campo si chiude e si legge "Atlas 2"; sopra, al posto di "Click a value to edit it.", si legge "Project name saved."                                          |
| EDT-03 | Tocca di nuovo il nome, aggiungi `X` in fondo e tocca un punto vuoto della pagina                                       | Il campo si chiude e tiene "Atlas 2X"                                                                                                                            |
| EDT-04 | Tocca il nome e aggiungi lettere fino a superare 40 caratteri (es. `abcdefghijklmnopqrstuvwxyzabcdefghij`); premi Invio | Sotto il campo compare in rosso "Keep the name under 40 characters."; il campo resta aperto. Cancellando sotto i 40 il rosso sparisce                            |
| EDT-05 | In Properties accendi "Show buttons"; tocca il nome, cambialo e tocca la X accanto al campo                             | Accanto al campo ci sono una spunta e una X; con la X il campo si chiude e torna "Atlas redesign" (il nome di partenza)                                          |
| EDT-06 | Spegni "Show buttons" e metti "Type" su "Select"; tocca "Medium" e poi "High"                                           | Sopra si legge "Priority"; al tocco si apre subito l'elenco "Low", "Medium", "High"; scelto "High" l'elenco si chiude, si legge "High" e sopra "Priority saved." |

**Da guardare:**

- Sul telefono non c'è il tasto Esc: per annullare una modifica servono i pulsanti ("Show buttons").
- Android: chiudendo la tastiera con il gesto indietro il campo può restare aperto; deve salvare al primo tocco fuori.

### Form · FormField

`/components/Form` · Priorità 2 (`FormField` non ha una pagina sua: sono i tre campi di questo esempio)

**Prima di iniziare:** —

| ID     | Azione                                                                    | Atteso                                                                                                                          |
| ------ | ------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| FRM-01 | Tocca "Email" e scrivi `mario`; poi tocca "Website"                       | Mentre scrivi non compare niente in rosso; appena passi a "Website", sotto Email compare in rosso "Enter a valid email address" |
| FRM-02 | Torna su "Email" e completa in `mario@acme.it`                            | Il messaggio rosso sparisce appena l'indirizzo è giusto, senza dover uscire dal campo                                           |
| FRM-03 | In "Website" scrivi `www.acme.it` e premi Invio sulla tastiera            | Sotto Website compare in rosso "Enter a valid URL"; sopra resta "Name and email are required." (non ha salvato)                 |
| FRM-04 | Correggi in `https://acme.it` e tocca "Save profile"                      | Sopra si legge "Saved. We will write to mario@acme.it."; nessun messaggio rosso                                                 |
| FRM-05 | In Properties metti "Validate On" su "Change"; tocca "Email" e scrivi `a` | Il rosso compare subito, già alla prima lettera: "Enter a valid email address"                                                  |
| FRM-06 | In Properties accendi "Disabled"; tocca "Name" e poi "Save profile"       | I tre campi e il pulsante sono sbiaditi; la tastiera non si apre e il pulsante non fa niente                                    |

**Da guardare:**

- Il tasto Invio della tastiera che manda il modulo (FRM-03) è stato visto su Android il 30/10, mai su iPhone.
- I titoli "Name \*" ed "Email \*" hanno l'asterisco: TalkBack lo legge ad alta voce (problema noto, come per `Input`).

### FormControl

`/components/FormControl` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                               | Atteso                                                                                                                                                        |
| ------ | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| FCT-01 | Tocca "The weekly digest"                            | Si spunta; "Incidents and outages" resta spuntato                                                                                                             |
| FCT-02 | Togli la spunta a tutte e due                        | Il titolo "Notify me about \*" diventa rosso; sotto compare in rosso, con un'icona, "Pick at least one topic." al posto di "You can change this at any time." |
| FCT-03 | In Properties spegni "Required"                      | L'asterisco dopo "Notify me about" sparisce                                                                                                                   |
| FCT-04 | In Properties accendi "Disabled" e tocca una casella | Tutto il gruppo, testo sotto compreso, è sbiadito; la casella non cambia                                                                                      |

### HelperText

`/components/HelperText` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                  | Atteso                                                                                                                    |
| ------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| HLP-01 | Tocca "Username" e aggiungi uno spazio e `x` (il campo è `maraquinn x`) | La riga sotto il campo diventa rossa, con un'icona a sinistra: "Use only letters and numbers, 3 to 12."                   |
| HLP-02 | Cancella fino a tornare a `maraquinn`                                   | La riga torna grigia, senza icona: "3 to 12 letters or numbers."                                                          |
| HLP-03 | In Properties spegni "Visible"                                          | Il testo sparisce in dissolvenza; il campo sopra non si sposta                                                            |
| HLP-04 | Riaccendi "Visible"; metti "Type" su "Error" e "Padding" su "None"      | Il testo è rosso con l'icona anche se il nome va bene; la riga parte allineata al bordo sinistro del campo, senza rientro |

### NumberField

`/components/NumberField` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                           | Atteso                                                                                                              |
| ------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| NUM-01 | Tocca il "+" accanto a "Quantity"                                                | Il numero passa da 2 a 3; "Total" dice "€336.00"                                                                    |
| NUM-02 | Tocca il "−" finché puoi                                                         | Si ferma a 1: il "−" diventa grigio e non fa più niente; "Total" dice "€112.00"                                     |
| NUM-03 | Tocca il numero, cancellalo, scrivi `25` e poi tocca un punto vuoto della pagina | Si apre la tastiera dei numeri; uscendo il numero diventa 10 (il massimo), il "+" è grigio, "Total" dice "€1120.00" |
| NUM-04 | Tocca il numero, scrivi `2,5` (con la virgola) e tocca fuori                     | Il campo dice "2.5"; "Total" dice "€280.00"                                                                         |
| NUM-05 | In Properties scrivi `0.5` in "Step"; tocca "+"                                  | Il numero passa da 2 a 2.5 (non a 3)                                                                                |
| NUM-06 | In Properties accendi "Disabled"; tocca "+" e il numero                          | Tutto sbiadito; il numero non cambia e la tastiera non si apre                                                      |

**Da guardare:**

- iPhone: la tastiera dei numeri non ha Invio; il numero si conferma solo toccando fuori dal campo.
- Android: chiudendo la tastiera con il gesto indietro il totale può non aggiornarsi finché non tocchi fuori.

### RadioButton

`/components/RadioButton` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                     | Atteso                                                                                                                |
| ------ | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| RAD-01 | Tocca il cerchio di "Express (€9.00, next day)"                            | Si riempie quello di Express e si svuota quello di Standard; sotto si legge "Your order ships with express delivery." |
| RAD-02 | Tocca il testo "Pick up in store (free, ready in 2 hours)", non il cerchio | Si sceglie lo stesso; sotto "Your order ships with pick up in store delivery."                                        |
| RAD-03 | Tocca "Same day (sold out for today)"                                      | È grigio e non si sceglie; resta "pick up in store"                                                                   |
| RAD-04 | In Properties metti "Label position" su "Left"                             | Il testo passa a sinistra del cerchio, per tutte le righe; toccando una riga si sceglie ancora                        |
| RAD-05 | In Properties accendi "Error"                                              | I cerchi diventano rossi                                                                                              |
| RAD-06 | In Properties accendi "Disabled" e tocca "Express (€9.00, next day)"       | Tutte le righe sono sbiadite; la scelta non cambia                                                                    |

### RadioGroup

`/components/RadioGroup` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                    | Atteso                                                                                                            |
| ------ | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| RDG-01 | Guarda l'esempio, poi tocca "PayPal"                      | All'inizio nessun cerchio è pieno e "Pay €49.00" è grigio; dopo il tocco PayPal è scelto e il pulsante si accende |
| RDG-02 | Tocca "Pay €49.00"                                        | Sotto si legge "Paid with paypal. Thank you!"                                                                     |
| RDG-03 | Tocca "Bank transfer"                                     | Bank transfer è scelto, PayPal no; sotto torna "Choose a method to continue."                                     |
| RDG-04 | Tocca "Wallet (not available in your country)"            | È grigio e non si sceglie                                                                                         |
| RDG-05 | In Properties metti "Direction" su "Row"                  | Le scelte stanno una accanto all'altra e vanno a capo; niente tagliato sul bordo destro                           |
| RDG-06 | In Properties scrivi `Choose a method` in "Error Message" | Sotto il gruppo compare in rosso "Choose a method"; i cerchi diventano rossi                                      |

### Rating

`/components/Rating` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                             | Atteso                                                                                                   |
| ------ | ---------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| RAT-01 | Tocca la seconda stella                                                            | Restano piene due stelle; sopra si legge "Poor, 2 out of 5"                                              |
| RAT-02 | Tocca di nuovo la seconda stella                                                   | Tutte le stelle si svuotano; sopra "Tap a star to rate it."; "Send review" è grigio                      |
| RAT-03 | Tocca la quinta stella e poi "Send review"                                         | Sopra "Excellent, 5 out of 5"; il pulsante diventa "Thanks for your review", con una spunta, ed è grigio |
| RAT-04 | In Properties accendi "Required"; tocca la quarta stella (l'esempio riparte da 4)  | Il voto resta 4: con "Required" non si azzera                                                            |
| RAT-05 | In Properties metti "Interval" su "0.5"; tocca la metà sinistra della terza stella | Si riempie mezza terza stella; sopra "Okay, 2.5 out of 5"                                                |

**Da guardare:**

- Lettore schermo: le stelle vanno lette una per una come pulsanti ("1 star", "2 stars"…) e un doppio tocco deve votare; scorrere su e giù sul gruppo potrebbe non cambiare il voto.

### SearchBar

`/components/SearchBar` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                    | Atteso                                                                                                                                                   |
| ------ | ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SRC-01 | Tocca "Search files" e scrivi `mara`                                                      | Il tasto in basso a destra della tastiera è "Cerca" (o una lente); sopra l'elenco "2 of 5 files": restano "Q3 budget.xlsx" e "Onboarding checklist.docx" |
| SRC-02 | Cancella tutto e scrivi `zzz`                                                             | "0 of 5 files" e sotto 'No file matches "zzz".'                                                                                                          |
| SRC-03 | Tocca la X a destra nel campo                                                             | Il campo si svuota; tornano "5 files" e tutti e cinque i file                                                                                            |
| SRC-04 | In Properties scrivi `1000` in "Debounce (ms)"; tocca il campo e scrivi `theo` di seguito | Il testo compare subito nel campo, ma l'elenco cambia solo circa un secondo dopo che hai smesso di scrivere                                              |
| SRC-05 | In Properties accendi "Show loading"; scrivi una lettera nel campo                        | A destra c'è una rotella che gira al posto della X                                                                                                       |

**Da guardare:**

- Il nome lungo "Customer interviews, round two (raw notes).txt" va a capo o finisce con "…", senza uscire dallo schermo.

### Slider

`/components/Slider` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                                   | Atteso                                                                                                                                                                         |
| ------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| SLD-01 | Trascina il pallino fino in fondo a destra                                                               | Mentre trascini compare sopra il pallino un fumetto con il valore, che sale a salti di 50; la pagina non scorre. Alla fine "500" accanto a "Max price (€)" e "6 of 6 products" |
| SLD-02 | Trascina il pallino fino in fondo a sinistra                                                             | "0", "0 of 6 products" e sotto "Nothing at that price: raise the limit."                                                                                                       |
| SLD-03 | Tocca la barra circa a metà                                                                              | Il pallino salta lì: circa "250" e "5 of 6 products"                                                                                                                           |
| SLD-04 | In Properties metti "Interaction" su "Drag"; tocca la barra lontano dal pallino, poi trascina il pallino | Il tocco sulla barra non fa niente; trascinando il pallino il valore cambia                                                                                                    |
| SLD-05 | Metti "Interaction" su "Click"; prova a trascinare il pallino, poi tocca un punto della barra            | Il trascinamento non sposta il pallino; il tocco sì, lo fa saltare lì                                                                                                          |
| SLD-06 | In Properties accendi "Disabled"; tocca e trascina                                                       | Lo slider è sbiadito e il valore non cambia                                                                                                                                    |

**Da guardare:**

- Con "Interaction" su "Both" (com'è all'inizio), una passata in verticale che parte sulla barra sposta il valore invece di far scorrere la pagina: scrivi se ti è capitato per sbaglio.

### Switch

`/components/Switch` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                             | Atteso                                                                                                                                  |
| ------ | ------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| SWI-01 | Tocca l'interruttore di "Weekly digest"                            | Scivola su acceso; sotto si legge "3 of 3 topics on"                                                                                    |
| SWI-02 | Tocca la scritta "Allow notifications" (non l'interruttore)        | L'interruttore in alto si spegne; le tre righe si sbiadiscono e i loro interruttori diventano grigi; sotto "Notifications are paused."  |
| SWI-03 | Tocca l'interruttore di "Mentions"                                 | Non cambia                                                                                                                              |
| SWI-04 | Riaccendi "Allow notifications"                                    | Le righe tornano normali, con gli stessi interruttori di prima; sotto "3 of 3 topics on"                                                |
| SWI-05 | In Properties metti "Label placement" su "Top" e "Size" su "Large" | La scritta "Allow notifications" sta sopra il suo interruttore; tutti e quattro gli interruttori sono più grandi e niente si sovrappone |

**Da guardare:**

- Se in `/device/haptics` hai acceso la vibrazione dei controlli, ogni tocco dà una vibrazione breve.

### TimePicker

`/components/TimePicker` · Priorità 2

**Prima di iniziare:** in Properties metti "Locale override" su "it-IT". Il campo "Arrival time" dice "19:30"; sopra si legge "Dinner for four, tonight."

| ID     | Azione                                                                                                                     | Atteso                                                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| TIM-01 | Tocca il campo "Arrival time"                                                                                              | Si apre un riquadro "Select time" con "19:30" in grande e un quadrante a due cerchi (1–12 fuori, 13–00 dentro); in basso "OK"             |
| TIM-02 | Tocca il 21 nel cerchio interno                                                                                            | Le ore diventano 21 e il quadrante passa da solo ai minuti                                                                                |
| TIM-03 | Fai girare il dito sul quadrante dei minuti e lascialo vicino al 50; poi tocca "OK"                                        | La lancetta salta solo fra 00, 15, 30 e 45; lasciata vicino al 50 si ferma sul 45. Con "OK" il riquadro si chiude e il campo dice "21:45" |
| TIM-04 | Tocca "Reserve"                                                                                                            | Sopra si legge "Table for four at 21:45."; il pulsante diventa "Reserved" ed è grigio                                                     |
| TIM-05 | Riapri il riquadro, tocca un'altra ora e poi la parte scura fuori (su Android anche: riapri, cambia l'ora, gesto indietro) | Il riquadro si chiude senza cambiare niente: il campo dice ancora "21:45"                                                                 |
| TIM-06 | In Properties metti "Opens on" su "Typed entry"; apri il riquadro, scrivi `8` nelle ore e `15` nei minuti, tocca "OK"      | Al posto del quadrante ci sono due caselle con la tastiera dei numeri; con "OK" il campo mostra le 8:15                                   |

**Da guardare:**

- Con il lettore schermo il quadrante non si gira con i gesti: si usa "Typed entry" (TIM-06).
- Con "Locale override" su "Device" e il telefono in inglese il quadrante ha un solo cerchio e i pulsanti "AM"/"PM": è giusto così.

### Upload

`/components/Upload` · Priorità 2

**Prima di iniziare:** nell'app sul telefono non si apre la galleria: l'esempio "sceglie" sempre lo stesso file finto, `receipt.pdf`. Su iPhone con Safari (sito web) invece si apre la scelta vera dei file.

| ID     | Azione                                                                                 | Atteso                                                                                                                                                                                       |
| ------ | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UPL-01 | Guarda l'esempio                                                                       | Sotto "Attachments" c'è un riquadro con una nuvola, "Choose files" e "Up to 5 MB per file"; sotto "Images or PDF, up to 5 MB each."; "Send request" è grigio; "0 of 0 files uploaded."       |
| UPL-02 | Tocca il riquadro "Choose files"                                                       | Compare "receipt.pdf" con "1.7 MB · Uploading …%" e una barra che si riempie in circa un secondo e mezzo, poi "1.7 MB · Uploaded"; sotto "1 of 1 files uploaded."; "Send request" si accende |
| UPL-03 | Tocca di nuovo il riquadro e, mentre il secondo file carica, tocca la X sulla sua riga | Durante il caricamento "Send request" è grigio; con la X il secondo file sparisce, il primo resta; sotto "1 of 1 files uploaded."                                                            |
| UPL-04 | Tocca "Send request"                                                                   | L'elenco dei file si svuota; sotto si legge "Request sent. We will reply by email."                                                                                                          |
| UPL-05 | In Properties scrivi `1048576` in "Max Size (bytes)"; tocca il riquadro                | Il riquadro dice "Up to 1 MB per file"; nessun file aggiunto; compare in rosso "receipt.pdf is larger than 1 MB"                                                                             |
| UPL-06 | In Properties metti "Variant" su "Button"                                              | Al posto del riquadro c'è un pulsante colorato "Choose files" con l'icona di caricamento; toccandolo succede lo stesso di prima                                                              |

**Da guardare:**

- Il caso "connessione persa" (riga rossa "The connection was lost." e pulsante per riprovare) scatta solo con un file sopra i 2 MB: nell'app non provabile da questa pagina (il file finto è 1.7 MB); su iPhone con Safari sì, scegliendo una foto grande.

### ColorRolePicker

`/templates/editor` · Priorità 2

Non ha una pagina sua: è il campo colore del pannello Properties dell'Editor di layout, per i componenti che hanno una prop di colore.

**Prima di iniziare:** apri `/templates/editor` con il telefono in orizzontale (in verticale l'editor chiede di girarlo).

| ID     | Azione                                                                                     | Atteso                                                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| CRP-01 | Tocca un pulsante sulla pagina, apri Properties, tab "Appearance" e tocca il campo "Color" | Si apre un riquadro con una fila di tondi colorati, uno per ruolo (primary, secondary…)                                                  |
| CRP-02 | Tocca il tondo "error"                                                                     | Il riquadro resta aperto con quel tondo cerchiato; il pulsante sulla pagina diventa rosso; il campo mostra "error"                       |
| CRP-03 | Se il riquadro ha le scelte "Main", "Container" e "Text", tocca "Container" e poi "Text"   | Il colore del componente cambia a ogni scelta: "Main" è l'accento, "Container" il fondo chiaro, "Text" il colore da usare sopra il fondo |
| CRP-04 | Tocca "No colour" nel riquadro                                                             | Il riquadro si chiude, il campo torna vuoto e il componente ritorna al colore di partenza                                                |

**Da guardare:**

- Il riquadro deve stare tutto sullo schermo, anche con il pannello Properties aperto come foglio.
- TalkBack e VoiceOver leggono ogni tondo con il nome del suo ruolo e dicono quale è selezionato.

## Azioni

### IconButton

`/components/IconButton` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                       | Atteso                                                                                                              |
| ------ | ---------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- |
| ICB-01 | Tocca il cuore accanto a "Night Drive"                                       | Il pulsante appare selezionato (colore pieno); sotto si legge "Saved to your favourites."                           |
| ICB-02 | Toccalo di nuovo                                                             | Torna come prima; sotto si legge "Press the heart to save it."                                                      |
| ICB-03 | In Properties scrivi `Save` in "Title (tooltip)", poi tieni premuto il cuore | Compare l'etichetta "Save" vicino al pulsante e sparisce da sola dopo un paio di secondi; la frase sotto non cambia |
| ICB-04 | In Properties accendi "Loading" e tocca il pulsante                          | Al posto del cuore gira una rotellina; il tocco non cambia la frase sotto                                           |
| ICB-05 | Spegni "Loading", accendi "Disabled" e tocca il pulsante                     | Il pulsante è sbiadito; la frase sotto non cambia                                                                   |

### FAB

`/components/FAB` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                 | Atteso                                                                         |
| ------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| FAB-01 | Tocca il pulsante "New note" in basso a destra nel riquadro delle note | In cima all'elenco compare "Untitled note 1"                                   |
| FAB-02 | Scorri l'elenco delle note verso il basso (dentro il riquadro grigio)  | Scorre l'elenco, non la pagina; il pulsante si richiude e resta solo il "+"    |
| FAB-03 | Tocca il "+", poi riporta l'elenco in cima                             | Il pulsante si riapre con "New note"; in cima all'elenco c'è "Untitled note 2" |
| FAB-04 | In Properties accendi "Disabled" e tocca il pulsante                   | Il pulsante è sbiadito; nessuna nota nuova                                     |

**Da guardare:** Android: l'elenco è un riquadro che scorre dentro una pagina che scorre; se il dito muove la pagina invece dell'elenco, FAB-02 non va.

### ToggleButtonGroup

`/components/ToggleButtonGroup` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                          | Atteso                                                                                                |
| ------ | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| TBG-01 | Tocca "Italic"                                                  | "Bold" e "Italic" sono entrambi selezionati; la frase "The quick brown fox…" è in grassetto e corsivo |
| TBG-02 | Tocca "Bold"                                                    | "Bold" si spegne; la frase resta solo in corsivo                                                      |
| TBG-03 | Tocca "Underline"                                               | La frase è anche sottolineata                                                                         |
| TBG-04 | In Properties spegni "Multi select"; tocca "Bold", poi "Italic" | Ogni volta resta selezionato un solo pulsante; alla fine la frase è solo in corsivo                   |
| TBG-05 | In Properties accendi "Disabled" e tocca i pulsanti             | I pulsanti sono sbiaditi; la selezione e la frase non cambiano                                        |

### Menu

`/components/Menu` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                | Atteso                                                                                                             |
| ------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| MNU-01 | Tocca i tre puntini a destra di "Q3 report.pdf"                       | Si apre un menu con "Rename", "Duplicate", "Share" e, sotto una riga, "Delete" in rosso; è tutto dentro lo schermo |
| MNU-02 | Tocca "Share"                                                         | Il menu si chiude; sotto "Q3 report.pdf" si legge "Last action: Share"                                             |
| MNU-03 | Riapri il menu e tocca un punto vuoto della pagina                    | Il menu si chiude; la scritta resta "Last action: Share"                                                           |
| MNU-04 | Solo Android: riapri il menu e fai il gesto indietro                  | Si chiude solo il menu; la pagina resta aperta                                                                     |
| MNU-05 | In Properties spegni "Close On Select"; apri il menu e tocca "Rename" | Il menu resta aperto; dopo averlo chiuso toccando fuori si legge "Last action: Rename"                             |

### Badge

`/components/Badge` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                         | Atteso                                                                                                 |
| ------ | ---------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| BDG-01 | Tocca la campanella accanto a "Notifications"  | Il "5" sulla campanella sparisce; sotto si legge "You are all caught up."; "Mark as unread" si accende |
| BDG-02 | Tocca "Mark as unread"                         | Il "5" torna sulla campanella; sotto si legge "Press the bell to mark them as read."                   |
| BDG-03 | In Properties scrivi `120` in "Count"          | Sulla campanella si legge "99+"                                                                        |
| BDG-04 | Scrivi `0` in "Count", poi accendi "Show Zero" | Con 0 il numero sparisce; con "Show Zero" acceso compare "0"                                           |
| BDG-05 | Metti "Size" su "Small (dot)"                  | Al posto del numero c'è un puntino senza numero                                                        |

### Button

`/components/Button` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                      | Atteso                                                                                                                                                                          |
| ------ | --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BTN-01 | Tocca "Save changes"                                                        | Sotto "Profile" la frase passa da "You have unsaved changes." a "Saved 1 time."; su Android parte un'onda dal punto del dito, su iPhone il pulsante si scurisce mentre lo tieni |
| BTN-02 | Toccalo di nuovo                                                            | Si legge "Saved 2 times."                                                                                                                                                       |
| BTN-03 | In Properties accendi "Loading" e tocca il pulsante                         | Al posto di icona e scritta gira una rotellina; la frase sotto non cambia (che sia tornata a "You have unsaved changes." è il primo cambio di Properties, normale)              |
| BTN-04 | Spegni "Loading", accendi "Disabled" e tocca il pulsante                    | Il pulsante è sbiadito; la frase sotto non cambia                                                                                                                               |
| BTN-05 | Spegni "Disabled". Metti "Icon Position" su "End", poi accendi "Full Width" | Il dischetto passa a destra della scritta; con "Full Width" il pulsante occupa tutta la larghezza del riquadro, scritta e icona restano al centro                               |

**Da guardare:**

- Svuotando "Label" resta un pulsante con la sola icona: con TalkBack o VoiceOver viene letto solo "pulsante", senza nome. È noto: chi lo usa così deve dargli un nome (`accessibilityLabel`).

### ButtonGroup

`/components/ButtonGroup` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                          | Atteso                                                                                                           |
| ------ | --------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| BGR-01 | Tocca "Day"                                                     | "Day" si colora pieno e "Week" torna chiaro; sotto si legge "3 events today"                                     |
| BGR-02 | Tocca "Month", poi tocca di nuovo "Month"                       | Dopo il primo tocco si legge "52 events this month"; il secondo non cambia niente: uno resta sempre scelto       |
| BGR-03 | In Properties accendi "Multi select"; tocca "Day" e poi "Month" | Restano colorati tutti e due; sotto si legge "3 events today · 52 events this month"                             |
| BGR-04 | Tocca di nuovo "Day", poi di nuovo "Month"                      | "Day" si spegne e resta "52 events this month"; spento anche "Month" si legge "Pick a range to see your events." |
| BGR-05 | Metti "Type" su "Standard" e tocca "Week"                       | I tre pulsanti sono staccati, con uno spazio tra loro; quello scelto ha gli angoli meno tondi degli altri        |

**Da guardare:**

- Subito dopo aver acceso "Multi select" nessun pulsante appare scelto, ma sotto c'è ancora "14 events this week"; al primo tocco "Week" si perde. È l'esempio della pagina, non il componente (vedi le note in fondo).

### Chip

`/components/Chip` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                | Atteso                                                                                                                          |
| ------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| CHP-01 | Tocca il chip "Free entry"                                            | Nel chip compare un segno di spunta; restano solo "Open-air cinema", "Farmers market" e "Sunrise run"; in fondo "3 of 5 events" |
| CHP-02 | Toccalo di nuovo                                                      | La spunta sparisce; tornano tutti e cinque gli eventi e "5 of 5 events"                                                         |
| CHP-03 | In Properties scrivi `Marketing` in "Tone from (any text or #RRGGBB)" | Il chip cambia colore; cancellando e riscrivendo `Marketing` torna esattamente lo stesso colore                                 |
| CHP-04 | Metti "Variant" su "Outlined"                                         | Il chip ha solo il bordo; il campo "Tone from" sparisce da Properties                                                           |
| CHP-05 | Accendi "Disabled" e tocca il chip                                    | Il chip è sbiadito; la lista non cambia e resta "5 of 5 events"                                                                 |

### ChipGroup

`/components/ChipGroup` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                                                | Atteso                                                                                                                       |
| ------ | --------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| CHG-01 | All'inizio "Wi-Fi" è scelto. Tocca "Parking"                                                                          | "Wi-Fi" e "Parking" sono tutti e due scelti; sotto resta solo "Harbour View Hotel"                                           |
| CHG-02 | Tocca "Pet friendly", poi tocca "Gym"                                                                                 | Con "Pet friendly" la lista sparisce e si legge "No stay has all of these."; "Gym" è sbiadito e il tocco non fa niente       |
| CHG-03 | Tocca "Wi-Fi", "Parking" e "Pet friendly" per spegnerli                                                               | Nessun chip scelto; tornano tutte e cinque le strutture, l'ultima è "Hilltop Camping" con "No extras"                        |
| CHG-04 | In Properties spegni "Multiple". Tocca "Pool", poi "Parking"                                                          | Si può sceglierne uno solo: con "Parking" si spegne "Pool"; sotto "Harbour View Hotel" e "Lakeside Cabins"                   |
| CHG-05 | Tocca di nuovo "Parking"; poi accendi "Required" (compare solo con "Multiple" spento), tocca "Pool" e di nuovo "Pool" | Senza "Required" "Parking" si spegne e tornano tutte le strutture; con "Required" "Pool" resta scelto anche al secondo tocco |
| CHG-06 | Spegni "Wrap" e trascina la fila dei chip verso sinistra                                                              | I chip stanno su una riga sola e scorrono di lato; la pagina non scorre in su o in giù                                       |

**Da guardare:**

- Subito dopo aver spento "Multiple", "Wi-Fi" non appare scelto ma la lista è ancora filtrata per Wi-Fi: è l'esempio della pagina (vedi le note in fondo). Il primo tocco sistema tutto.

### Clipboard

`/components/Clipboard` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                           | Atteso                                                                                                             |
| ------ | -------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| CLP-01 | Tocca l'icona dei due fogli a destra di "Live API key"                           | L'icona diventa una spunta verde e dopo circa un secondo e mezzo torna come prima; sotto si legge "Copied 1 time." |
| CLP-02 | Toccala di nuovo                                                                 | Si legge "Copied 2 times."                                                                                         |
| CLP-03 | In Properties scrivi `5000` in "Confirmation (ms, default 1500)" e tocca l'icona | La spunta verde resta circa 5 secondi                                                                              |
| CLP-04 | Scrivi `abc123` in "Text to copy"                                                | Sotto "Live API key" si legge "abc123"                                                                             |
| CLP-05 | Accendi "Disabled" e tocca l'icona                                               | L'icona è sbiadita; il contatore sotto non cambia                                                                  |

**Da guardare:**

- Nell'app (iPhone e Android) questo esempio **non** copia davvero: conta solo i tocchi. Incollare altrove non dà la chiave, ed è previsto. La copia vera sul telefono si prova con la scheda `useClipboard`. In Safari (web) invece copia: incollando si legge "sk_live_51Hx9A2eZvKYlo2C".

### Download

`/components/Download` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                     | Atteso                                                                                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| DWN-01 | Tocca "Export CSV"                                                                         | Si apre la condivisione del telefono con un testo che inizia con "id,customer,total"; chiudendola, sotto il pulsante si legge "Saved orders.csv."                        |
| DWN-02 | Tocca di nuovo "Export CSV" e scegli "Copia" nella condivisione; incolla in un'app di note | Si leggono quattro righe: "id,customer,total" e le tre righe "A-1042,Maya Chen,128.50", "A-1043,Tomás Ruiz,54.00", "A-1044,Priya Nair,212.90" (con l'accento su "Tomás") |
| DWN-03 | In Properties scrivi `Scarica` in "Label"                                                  | Il pulsante dice "Scarica", con la freccia in giù                                                                                                                        |
| DWN-04 | Accendi "Disabled" e tocca il pulsante                                                     | Il pulsante è sbiadito; non si apre niente                                                                                                                               |

**Da guardare:**

- Nell'app il telefono **condivide il testo**, non salva un file: il nome "orders.csv" si vede al massimo come titolo della condivisione. È il comportamento previsto senza un "salvatore" di file.
- In Safari (web) invece si scarica un file "orders.csv": Safari chiede "Scaricare?" e il file finisce in File → Download.

### ProgressButton

`/components/ProgressButton` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                                                              | Atteso                                                                                                                                                                                                                  |
| ------ | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PBT-01 | Tocca "Upload report"                                                                                               | La scritta diventa "Uploading…" e un colore più scuro riempie il pulsante da sinistra a destra in circa 3 secondi; poi il pulsante diventa verde con la spunta e "Uploaded"; dopo circa 2 secondi torna "Upload report" |
| PBT-02 | Tocca "Upload report" e, mentre si riempie, toccalo ancora due volte                                                | Il riempimento continua senza ripartire da capo; finisce su "Uploaded" una volta sola                                                                                                                                   |
| PBT-03 | Accendi l'interruttore "Simulate a connection error" (sotto il pulsante, non in Properties) e tocca "Upload report" | Il riempimento si ferma a poco più di metà; il pulsante diventa rosso con un punto esclamativo e "Try again"                                                                                                            |
| PBT-04 | Spegni l'interruttore e tocca "Try again"                                                                           | Riparte da zero e arriva a "Uploaded" verde                                                                                                                                                                             |
| PBT-05 | In Properties metti "Indicator" su "Bar" e tocca "Upload report"                                                    | Invece del riempimento corre una linea sottile lungo il bordo in basso del pulsante                                                                                                                                     |
| PBT-06 | Scrivi `0` in "Success duration (ms, 0 = stay)" e fai un caricamento                                                | Il pulsante resta su "Uploaded" e non torna da solo; toccandolo riparte il caricamento                                                                                                                                  |

**Da guardare:**

- Il primo cambio in Properties rimette a posto anche l'interruttore "Simulate a connection error": prima di PBT-05 controlla che sia spento.

### SpeedDial

`/components/SpeedDial` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                         | Atteso                                                                                                          |
| ------ | -------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| SPD-01 | Tocca il "+" in basso a destra nel riquadro grigio             | Salgono tre pulsanti tondi piccoli con le scritte "New document", "Upload" e "New folder"; il "+" diventa una X |
| SPD-02 | Tocca il pulsante tondo accanto a "New folder"                 | Il menu si chiude; in cima all'elenco compare "New folder 1"                                                    |
| SPD-03 | Riapri il menu e tocca un punto vuoto del riquadro grigio      | Il menu si chiude; nessun file nuovo                                                                            |
| SPD-04 | Riapri il menu e tocca la X                                    | Il menu si chiude e torna il "+"                                                                                |
| SPD-05 | In Properties metti "Position" su "Bottom Left" e apri il menu | Il "+" è in basso a sinistra; le scritte stanno a destra dei pulsanti tondi, tutto dentro il riquadro           |

**Da guardare:**

- Su Android, con il menu aperto, il gesto indietro **esce dalla pagina** invece di chiudere il menu; anche toccare una scritta (es. "Upload") non fa niente, va toccato il pulsante tondo. Segna cosa succede: sono comportamenti da decidere (vedi le note in fondo).
- Con "Top Left" o "Top Right" il "+" può comparire più in basso dell'angolo (sopra ha lo spazio delle azioni nascoste); su iPhone tutto il gruppo può stare un po' più in alto o più in basso rispetto ad Android. Fai una foto.

### SplitButton

`/components/SplitButton` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                                          | Atteso                                                                                                                                            |
| ------ | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| SPB-01 | Tocca "Send" (la parte sinistra)                                                                | Sotto si legge "Sent just now."; non si apre nessun menu                                                                                          |
| SPB-02 | Tocca la freccia (la parte destra)                                                              | Si apre un menu con "Schedule for Monday", "Save as draft" e, sotto una riga, "Discard" in rosso; la freccia punta in su; tutto dentro lo schermo |
| SPB-03 | Tocca "Save as draft"                                                                           | Il menu si chiude; si legge "Saved to drafts."                                                                                                    |
| SPB-04 | Riapri il menu e tocca un punto vuoto della pagina. Su Android riaprilo e fai il gesto indietro | Il menu si chiude e la frase resta "Saved to drafts."; con il gesto indietro si chiude solo il menu, la pagina resta                              |
| SPB-05 | In Properties accendi "Disabled" e tocca le due parti                                           | Tutto il pulsante è sbiadito; nessun menu, la frase non cambia                                                                                    |

### ToggleButton

`/components/ToggleButton` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                | Atteso                                                                                             |
| ------ | ----------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| TGB-01 | Tocca "Mute"                                          | Il pulsante si colora pieno; sotto "Weekly sync" si legge "Your microphone is off."                |
| TGB-02 | Toccalo di nuovo                                      | Torna chiaro; si legge "Everyone can hear you."                                                    |
| TGB-03 | In Properties accendi "Selected check" e tocca "Mute" | Mentre è acceso, al posto del microfono barrato c'è una spunta; spegnendolo torna il microfono     |
| TGB-04 | Spegni "First in a group"                             | Il lato sinistro del pulsante diventa squadrato (e il bordo lì più sottile), il destro resta tondo |
| TGB-05 | Accendi "Disabled" e tocca il pulsante                | È sbiadito; la frase sotto non cambia                                                              |

### TouchableRipple

`/components/TouchableRipple` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                     | Atteso                                                                                                                                                                  |
| ------ | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RIP-01 | Tocca la riga "Wi-Fi"                                                      | L'icona diventa il Wi-Fi barrato e sotto si legge "Off"; ritoccando torna "Connected to Home network"                                                                   |
| RIP-02 | Tieni il dito fermo sulla riga per un secondo, poi alzalo                  | Android: un'onda parte dal punto del dito e resta dentro gli angoli tondi. iPhone: la riga si scurisce finché tieni il dito. Allo stacco lo stato cambia una volta sola |
| RIP-03 | Appoggia il dito sulla riga e trascina subito in su per scorrere la pagina | La pagina scorre; lo stato del Wi-Fi non cambia                                                                                                                         |
| RIP-04 | Solo Android: in Properties accendi "Borderless" e tieni premuta la riga   | L'onda è un cerchio che può uscire dai bordi della riga                                                                                                                 |
| RIP-05 | Spegni "Borderless" e scrivi `0` in "Border radius"; tieni premuta la riga | L'onda (Android) o lo scurito (iPhone) ha gli angoli squadrati                                                                                                          |

### Link

`/components/Link` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                | Atteso                                                                                                     |
| ------ | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| LNK-01 | Tocca "Browse the help centre" (con la freccetta accanto)             | Si apre il browser su example.com ("Example Domain"); tornando all'app sei ancora sulla pagina Link        |
| LNK-02 | In Properties scrivi `tel:0612345678` in "Href" e tocca il link       | La freccetta accanto al link sparisce; si apre il telefono con il numero 0612345678 pronto, senza chiamare |
| LNK-03 | Scrivi `mailto:prova@example.com` in "Href" e tocca il link           | Si apre l'app di posta con un messaggio nuovo per prova@example.com                                        |
| LNK-04 | Scrivi `ftp://example.com` in "Href" e tocca il link                  | Non si apre niente e non compare nessun errore                                                             |
| LNK-05 | Metti "Underline" su "Always", poi accendi "Disabled" e tocca il link | Con "Always" il link è sottolineato; con "Disabled" è sbiadito e non apre niente                           |

**Da guardare:**

- Sul telefono, con "Underline" su "On hover" (il normale) il link non è mai sottolineato: si distingue solo per il colore.
- Simulatore iPhone: non ha l'app Telefono, LNK-02 lì può non aprire niente. Su Safari (web) `tel:` chiede se chiamare.

## Visualizzazione

### Card

`/components/Card` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                | Atteso                                                                                      |
| ------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| CRD-01 | Tocca la scheda "Team offsite"                                        | L'icona del segnalibro in alto a destra si riempie; sotto compare "Saved to your trips"     |
| CRD-02 | Tocca di nuovo la scheda                                              | Il segnalibro torna vuoto; il testo torna "Press the card to save it"                       |
| CRD-03 | Appoggia il dito sulla scheda e trascina in su per scorrere la pagina | La pagina scorre; la scheda non cambia (il testo resta quello di prima, il segnalibro pure) |
| CRD-04 | In Properties, "Variant" → "Outlined", poi tocca la scheda            | La scheda ha un bordo e niente ombra; il tocco salva ancora ("Saved to your trips")         |
| CRD-05 | "Variant" → "Glow", poi tocca la scheda                               | La scheda cambia aspetto (alone colorato) e il tocco funziona ancora                        |

**Da guardare:**

- Un tocco leggero mentre la pagina sta ancora scorrendo non deve salvare la scheda.

### CaptionValue

`/components/CaptionValue` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                          | Atteso                                                                                                                              |
| ------ | --------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| CPV-01 | Tocca il pulsante di copia accanto a "ada.lovelace@example.com" | L'icona diventa una spunta per circa un secondo e mezzo, poi torna com'era; in fondo compare "Copied ada.lovelace@example.com"      |
| CPV-02 | Tocca il pulsante di copia accanto al telefono                  | In fondo compare "Copied +44 20 7946 0101"                                                                                          |
| CPV-03 | Guarda "VAT number" e "Plan"                                    | "VAT number" mostra "Not provided"; né "VAT number" né "Plan" hanno il pulsante di copia                                            |
| CPV-04 | Tieni il dito premuto su "Billing address"                      | Compare una nuvoletta con l'indirizzo intero ("12 Crescent Gardens, Bath BA1 2NB, United Kingdom"); sparisce da sola dopo un attimo |
| CPV-05 | In Properties, "Direction" → "Row"                              | Nel primo elemento "Email" e l'indirizzo stanno sulla stessa riga, affiancati                                                       |
| CPV-06 | In Properties, cancella tutto il campo "Value"                  | Il primo elemento mostra "N/A" e il suo pulsante di copia sparisce                                                                  |

**Da guardare:**

- Su questa pagina il telefono non mette davvero il testo negli appunti (l'esempio lo riporta solo sotto): incollarlo in un'altra app non dà niente, ed è previsto. La copia vera non è provabile da questa pagina.

### ListItem

`/components/ListItem` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                                                | Atteso                                                                                                                                |
| ------ | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| LIT-01 | In Properties, accendi "Disabled", poi tocca la riga "Roadmap 2027.pdf"                                               | La riga è sbiadita e non reagisce; il testo sotto resta "Press the row to open the file, or the arrow to save it without opening it." |
| LIT-02 | Spegni "Disabled", poi tocca la riga                                                                                  | Sotto compare "Opened Roadmap 2027.pdf."                                                                                              |
| LIT-03 | Tocca la freccia di download a destra                                                                                 | La freccia diventa una spunta; sotto compare "Saved to your downloads."                                                               |
| LIT-04 | In Properties, scrivi in "Primary Text" un nome lungo (es. "Verbale della riunione di bilancio trimestrale 2027.pdf") | Il nome va a capo o finisce con "…"; il pulsante a destra resta visibile e non viene spinto fuori dallo schermo                       |

**Da guardare:**

- Il pulsante a destra è un controllo a sé: toccarlo non deve anche "aprire" la riga.

### DataGrid

`/components/DataGrid` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                                       | Atteso                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------- |
| DGR-01 | Scorri la tabella "Invoices" verso sinistra con un dito                                                      | Compaiono le colonne "Status" e "Total"; l'intestazione scorre insieme alle righe e ogni titolo resta sopra la sua colonna             |
| DGR-02 | Tocca il titolo di colonna "Total", poi toccalo ancora                                                       | Prima volta: in cima "Kestrel Foods €72.90" e sopra la tabella "…sorted by total"; seconda volta: in cima "Lumen Logistics €4905.20"   |
| DGR-03 | Sotto la tabella vai alla pagina 2, poi tocca una riga                                                       | Si vedono le altre 5 fatture; la riga toccata resta evidenziata e sopra compare "INV-… is open." con il suo numero                     |
| DGR-04 | Tocca il filtro "Overdue" sopra la tabella                                                                   | Restano solo INV-2049 e INV-2047; il testo dice "2 of 10 invoices…"                                                                    |
| DGR-05 | Tocca il filtro "Void"                                                                                       | Al posto delle righe compare "No invoices with this status."; i numeri di pagina spariscono                                            |
| DGR-06 | Togli il filtro, poi in Properties cancella "Rows per page" e scorri le righe in verticale dentro la tabella | Tutte le 10 fatture in un'unica lista; le righe scorrono sotto l'intestazione, che resta ferma in alto; la pagina intorno non si muove |

**Da guardare:**

- Su Android, uno scorrimento in verticale dentro la tabella che muove tutta la pagina invece delle righe.
- Un tocco su una riga mentre scorri di lato non deve aprire la fattura.

### Table

`/components/Table` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                                                | Atteso                                                                                                    |
| ------ | --------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------- |
| TBL-01 | Scorri la tabella "Orders" verso sinistra                                                                             | Compare la colonna "Total"; l'intestazione scorre con le righe e resta allineata                          |
| TBL-02 | Tocca la riga di "Mara Quinn"                                                                                         | La riga si evidenzia; sotto compare "#4821: Mara Quinn, €129.00"                                          |
| TBL-03 | Tocca la riga #4818 (cliente "Guest checkout")                                                                        | Sotto compare "#4818: Guest, €18.50"                                                                      |
| TBL-04 | Vai alla pagina 2 e tocca "Lena Fischer"                                                                              | Si vedono gli ordini da #4816 a #4812; sotto compare "#4816: Lena Fischer, €42.00"                        |
| TBL-05 | Scrivi "theo" nella ricerca, poi cambia in "zzz"                                                                      | Con "theo" resta solo #4820 Theo Alvarez; con "zzz" compare "No orders match your search."                |
| TBL-06 | Svuota la ricerca; in Properties scrivi 250 in "Height (px)" e cancella "Rows per page"; scorri le righe in verticale | Le righe scorrono dentro la tabella sotto l'intestazione, che resta ferma; la pagina intorno non si muove |

**Da guardare:**

- Su Android, lo scorrimento verticale dentro la tabella che passa alla pagina (TBL-06).

### StatusBadge

`/components/StatusBadge` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                       | Atteso                                                                                                                 |
| ------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------- |
| STB-01 | Guarda il bollino accanto a "INV-2051"                       | Bollino verde con "Paid" e un cerchio con la spunta; sotto: "Nothing to do: the payment cleared on 12 November."       |
| STB-02 | In Properties, "Type" → "Error"                              | Bollino rosso con un cerchio con "!"; il testo sotto diventa "The card was declined. Ask the client for another one."  |
| STB-03 | "Type" → "Warning", poi "Info", poi "Neutral"                | Ogni volta cambiano colore e icona (triangolo, "i", trattino) e il testo sotto                                         |
| STB-04 | In "Label" scrivi "Overdue for three weeks, call the client" | Il testo resta tutto leggibile; il bollino va sotto il nome della fattura se non c'è posto, senza uscire dallo schermo |
| STB-05 | In "Tone from" scrivi "Lombardia", cancellalo e riscrivilo   | Il bollino prende un colore diverso da quello del tipo; riscrivendo la stessa parola torna lo stesso colore            |

### Avatar

`/components/Avatar` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                 | Atteso                                                                                                                               |
| ------ | -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| AVT-01 | Guarda l'avatar accanto a "Mara Quinn" | Un cerchio grande con le iniziali "MQ" e un pallino verde in basso a destra; accanto "Active now"                                    |
| AVT-02 | Tocca l'avatar, poi toccalo di nuovo   | Sotto compare "Choose a new photo from your library.", poi torna "Press the avatar to change your photo."                            |
| AVT-03 | In Properties, "Name" → "Ada Lovelace" | Le iniziali diventano "AL"; il titolo accanto diventa "Ada Lovelace"                                                                 |
| AVT-04 | Cancella tutto il campo "Name"         | Al posto delle iniziali compare l'icona di una persona; il titolo diventa "Add your name"; compare il campo "Fallback icon"          |
| AVT-05 | "Status" → "Busy", poi "None"          | Con "Busy" il pallino cambia colore e il testo dice "In a meeting"; con "None" il pallino sparisce e il testo dice "Presence hidden" |
| AVT-06 | "Variant" → "Square"                   | L'avatar diventa un quadrato; le iniziali restano centrate                                                                           |

### Stepper

`/components/Stepper` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                             | Atteso                                                                                                                         |
| ------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| STP-01 | Guarda l'esempio, poi tocca "Continue"                                             | All'apertura è su "Shipping" con "Cart" già fatto; dopo il tocco è su "Payment" e dice "Card ending in 4242."                  |
| STP-02 | Tocca il passo "Cart" in alto                                                      | Torna a "Cart" ("2 items, EUR 86.00."); il pulsante "Back" è spento                                                            |
| STP-03 | Tocca il passo "Review" in alto                                                    | Non succede niente: un passo non ancora raggiunto non si apre                                                                  |
| STP-04 | Tocca "Continue" fino a "Review", poi "Place order", poi "Start over"              | Su "Review" il pulsante dice "Place order"; dopo compare "Order placed" con tutti i passi fatti; "Start over" riporta a "Cart" |
| STP-05 | In Properties, "Direction" → "Column", poi tocca "Continue"                        | I passi sono uno sotto l'altro con l'etichetta accanto; il passo attivo avanza                                                 |
| STP-06 | "Variant" → "Dots", tocca "Continue"; poi "Variant" → "Progress", tocca "Continue" | Con "Dots" il punto evidenziato passa al successivo; con "Progress" la barra si allunga                                        |

**Da guardare:**

- In riga, sui telefoni stretti, le quattro etichette ("Cart", "Shipping", "Payment", "Review") non devono sovrapporsi.

### Tooltip

`/components/Tooltip` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                                 | Atteso                                                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| TTP-01 | Tieni il dito premuto sul pulsante del grassetto (la "B")                                              | Sotto il pulsante compare una piccola nuvoletta "Bold"; sparisce da sola dopo circa un secondo e mezzo                                              |
| TTP-02 | Tocca brevemente la "B"                                                                                | Nessuna nuvoletta; sotto la barra compare "Bold on."                                                                                                |
| TTP-03 | Tieni premuto il pulsante del corsivo                                                                  | Compare la nuvoletta "Italic"                                                                                                                       |
| TTP-04 | In Properties, "Position" → "Top", poi tieni premuta la "B"                                            | La nuvoletta compare sopra il pulsante, intera, senza uscire dallo schermo                                                                          |
| TTP-05 | "Variant" → "Rich", scrivi "Bold text" in "Title (rich)", tieni premuta la "B", poi tocca "Learn more" | Compare un riquadro con "Bold text", "Bold" e "Learn more" che resta aperto; dopo il tocco si chiude e sotto compare "Opened the formatting guide." |
| TTP-06 | Accendi "Disabled", tieni premuta la "B"                                                               | Non compare niente                                                                                                                                  |

**Da guardare:**

- Mai provato su un telefono: è possibile che la pressione lunga arrivi al pulsante e non alla nuvoletta (TTP-01 e TTP-03 senza nuvoletta). Se succede, segnalalo con il modello del telefono.

### Popover

`/components/Popover` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                                 | Atteso                                                                               |
| ------ | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------ |
| POP-01 | Tocca "Filters"                                                                                        | Sotto il pulsante si apre un riquadro con "Unread only" e "With attachments"         |
| POP-02 | Spunta "Unread only"                                                                                   | Il riquadro resta aperto; nella lista dietro restano solo "Ada" e "Marco"            |
| POP-03 | Tocca un punto vuoto fuori dal riquadro                                                                | Il riquadro si chiude; quel tocco non attiva niente di quello che c'era sotto        |
| POP-04 | Riapri "Filters", spunta anche "With attachments", poi usa il gesto o il tasto indietro (solo Android) | Resta solo "Ada"; l'indietro chiude il riquadro e la pagina resta quella del Popover |
| POP-05 | In Properties, "Anchor Position" → "Top Right", poi tocca "Filters"                                    | Il riquadro si apre sopra il pulsante, allineato a destra con il suo bordo           |
| POP-06 | Scorri la pagina finché "Filters" è in cima allo schermo e riapri                                      | Il riquadro non esce dallo schermo: se sopra non c'è posto si apre sotto il pulsante |

**Da guardare:**

- Dopo aver ruotato il telefono con il riquadro aperto, il riquadro non deve restare lontano dal pulsante.

### QrCode

`/components/QrCode` · Priorità 1 (CRM)

**Prima di iniziare:** serve un secondo telefono con la fotocamera, oppure fai uno screenshot e aprilo con Google Lens (Android) o con Foto (iPhone, tieni premuto sul codice).

| ID     | Azione                                                             | Atteso                                                                                     |
| ------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| QRC-01 | Inquadra il codice sotto "Join Glowup Studio"                      | La fotocamera legge "https://glowup.example.com/join/ab12-cd34" (non serve aprire il link) |
| QRC-02 | In Properties, scrivi "Ciao Glowup" in "Value" e inquadra di nuovo | Il disegno del codice cambia; la fotocamera legge "Ciao Glowup"                            |
| QRC-03 | In "Logo" scrivi "star" e inquadra                                 | Al centro compare una stella; il codice si legge ancora                                    |
| QRC-04 | Passa al tema scuro (la luna in alto) e inquadra                   | Il codice resta scuro su fondo chiaro (non si inverte) e si legge ancora                   |
| QRC-05 | Tocca il pulsante di copia accanto a "Invite link"                 | Sotto compare "Link copied."                                                               |

**Da guardare:**

- Su schermi piccoli il codice deve restare quadrato e intero, senza essere tagliato ai lati.

### Banner

`/components/Banner` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                 | Atteso                                                                                                  |
| ------ | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| BNR-01 | Tocca "Remind me later" nel banner                     | Il banner sparisce, il resto sale; compare il pulsante "Show the banner again"                          |
| BNR-02 | Tocca "Show the banner again", poi la X del banner     | Il banner torna; con la X sparisce di nuovo                                                             |
| BNR-03 | Fai tornare il banner e tocca "Add card"               | Il banner sparisce; "Payment method" diventa "Visa ending 4242" e "Plan" diventa "Team, billed monthly" |
| BNR-04 | Fai tornare il banner; in Properties, "Type" → "Error" | Il banner cambia colore e icona; il testo resta intero                                                  |
| BNR-05 | Spegni "Dismissable"                                   | La X sparisce; "Remind me later" e "Add card" restano                                                   |

**Da guardare:**

- Sui telefoni stretti i due pulsanti del banner non devono essere tagliati: vanno a capo sotto il messaggio.

### Accordion

`/components/Accordion` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                       | Atteso                                                                                                                                               |
| ------ | -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| ACC-01 | Tocca "Where do I find my invoices?"                                                         | Si apre con "Under Settings, then Billing…"; "Can I change my plan later?", che era aperta, si chiude; la freccia della domanda aperta si gira in su |
| ACC-02 | Tocca di nuovo "Where do I find my invoices?"                                                | Si chiude; nessuna domanda resta aperta; "Collapse all" diventa grigio e non risponde                                                                |
| ACC-03 | Apri "What happens when I cancel?", poi tocca "Collapse all"                                 | La risposta si chiude; sotto l'ultima domanda non resta uno spazio vuoto                                                                             |
| ACC-04 | Appoggia il dito su una domanda chiusa e trascina in su per scorrere la pagina               | La pagina scorre; nessuna domanda si apre                                                                                                            |
| ACC-05 | In Properties, "Variant" → "Contained", poi tocca una domanda                                | Le domande perdono il bordo e hanno un fondo colorato; il tocco apre e chiude come prima                                                             |
| ACC-06 | Tocca la lente accanto a "Icon (empty = chevron)", cerca "plus" e sceglilo; apri una domanda | A destra di ogni domanda c'è un "+" al posto della freccia; aprendo, il "+" non gira                                                                 |

**Da guardare:**

- Mai visto su un telefono. Ha la stessa correzione di Collapse (26/10): se una risposta si apre ma resta vuota o tagliata a metà, è quel difetto.

### Blink

`/components/Blink` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                                                                                                                            | Atteso                                                                                                         |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| BLK-01 | Guarda l'etichetta "Recording" sulla riga "Front door"                                                                                                                            | Sbiadisce e torna piena di continuo, circa una volta ogni secondo e mezzo; "Online" e "Unstable" restano ferme |
| BLK-02 | In Properties scrivi 2000 in "Interval (ms)"                                                                                                                                      | "Recording" lampeggia molto più lentamente                                                                     |
| BLK-03 | Scrivi 0 in "Min Opacity (0 to 1)"                                                                                                                                                | Nel punto più basso "Recording" sparisce del tutto, ma la riga non si sposta e non si stringe                  |
| BLK-04 | Spegni "Active"                                                                                                                                                                   | "Recording" resta fermo e ben visibile                                                                         |
| BLK-05 | Riaccendi "Active". Accendi "Riduci movimento" (iOS: Impostazioni → Accessibilità → Movimento; Android: Impostazioni → Accessibilità → "Rimuovi animazioni") e torna sulla pagina | "Recording" resta fermo e pieno. Poi rispegni l'impostazione                                                   |

### Carousel

`/components/Carousel` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                     | Atteso                                                                                                                 |
| ------ | -------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| CRS-01 | Scorri col dito verso sinistra sulla schermata "Plan your week"            | Arriva "Stay in the loop", intera (non a metà fra due); il secondo pallino è lungo e colorato; sotto c'è "Step 2 of 3" |
| CRS-02 | Tocca la freccia a destra                                                  | Arriva "See your progress" e "Step 3 of 3"; la freccia a destra sparisce, quella a sinistra resta                      |
| CRS-03 | Tocca il primo pallino                                                     | Torna "Plan your week" e "Step 1 of 3"; la freccia a sinistra sparisce                                                 |
| CRS-04 | Appoggia il dito sulla schermata e trascina in su                          | Scorre la pagina; la schermata del carosello non cambia                                                                |
| CRS-05 | In Properties scrivi 2000 in "Auto-play (ms, 0 = off)" e aspetta 7 secondi | Ogni 2 secondi passa alla schermata dopo; dopo la terza torna alla prima. Mentre tieni il dito sopra, non va avanti    |
| CRS-06 | Scrivi 0 in "Auto-play (ms, 0 = off)", spegni "Show Arrows" e "Show Dots"  | Frecce e pallini spariscono; con il dito si scorre ancora da una schermata all'altra                                   |

**Da guardare:**

- Ruotando il telefono sulla seconda schermata, dopo la rotazione deve esserci ancora la seconda, intera.

### CellText

`/components/Table` · `/components/DataGrid` · Priorità 3

Non ha una pagina sua: è il testo dentro le celle di Table e DataGrid.

**Prima di iniziare:** —

| ID     | Azione                                                                | Atteso                                                                                                                                           |
| ------ | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| CTX-01 | Su `/components/Table` guarda le colonne "Order" e "Total"            | Ogni numero ("#4821", "€129.00") è su una riga sola, della stessa grandezza degli altri testi; gli importi sono allineati a destra               |
| CTX-02 | Su `/components/DataGrid` guarda la colonna "Status"                  | Le etichette colorate ("Paid", "Due", "Overdue") sono disegnate intere, non trasformate in testo semplice                                        |
| CTX-03 | Ingrandisci il testo del telefono (come in C3) e riapri le due pagine | I testi delle celle restano su una riga: se non ci stanno finiscono con "…" (es. "Brightside Studio" in "Client"); le righe non si sovrappongono |

### CircularProgress

`/components/CircularProgress` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                            | Atteso                                                                          |
| ------ | --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| CPR-01 | Guarda l'anello accanto a "Profile completeness"                                  | L'anello è pieno per circa quattro quinti; al centro c'è "80%"                  |
| CPR-02 | In Properties scrivi 0.25 in "Progress (0-1, empty spins)"                        | L'anello scende fino a un quarto con un breve movimento; al centro c'è "25%"    |
| CPR-03 | Cancella il numero in "Progress (0-1, empty spins)"                               | L'anello gira su se stesso senza fermarsi; al centro non c'è più la percentuale |
| CPR-04 | Con l'anello che gira, scrivi 3000 in "Duration (ms)"                             | Gira più lentamente                                                             |
| CPR-05 | Scrivi 0.5 in "Progress (0-1, empty spins)" e scegli "Bottom" in "Label Position" | L'anello è pieno a metà; "50%" è sotto l'anello, non al centro                  |
| CPR-06 | "Track" → "None"                                                                  | La parte vuota dell'anello non si vede più: resta solo l'arco colorato          |

**Da guardare:**

- Con "Riduci movimento" acceso il cambio di percentuale è immediato, senza movimento: è voluto.

### LinearProgress

`/components/LinearProgress` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                       | Atteso                                                                                                        |
| ------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
| LPR-01 | Guarda la barra sotto "Invoice-2041.pdf"                     | La barra è piena per due terzi; a destra c'è "66%"                                                            |
| LPR-02 | In Properties scrivi 0.9 in "Progress (0-1)"                 | La barra cresce da sinistra fino a quasi piena; a destra c'è "90%"                                            |
| LPR-03 | "Label Position" → "Top Right"                               | "90%" va sopra la barra, allineato a destra; la barra prende tutta la larghezza                               |
| LPR-04 | "Label Position" → "Inside" e cancella il numero in "Height" | La barra diventa più alta; "90%" è al centro della barra e si legge sia sulla parte piena sia su quella vuota |
| LPR-05 | Accendi "Indeterminate"                                      | Un tratto colorato scorre da sinistra a destra di continuo, senza fermarsi dopo un giro                       |
| LPR-06 | Spegni "Indeterminate", scrivi "50%" in "Width (e.g. 50%)"   | La barra è larga metà; la percentuale resta attaccata alla barra                                              |

**Da guardare:**

- In Safari (web) un difetto vecchio faceva fare un solo giro alla barra di LPR-05: deve continuare.

### CodeBlock

`/components/CodeBlock` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                                                   | Atteso                                                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| CBK-01 | Scorri il codice verso sinistra con un dito                                                              | Le righe lunghe (es. "return <Button…") si leggono fino in fondo; la testata "Quick start" resta ferma; la pagina non scorre in verticale |
| CBK-02 | Tocca il pulsante di copia in alto a destra                                                              | L'icona diventa una spunta verde per un secondo e mezzo, poi torna com'era; sotto compare "Snippet copied."                               |
| CBK-03 | In Properties, "Language" → "JSON"                                                                       | Il codice diventa un JSON ("name": "my-app"…); i testi tra virgolette hanno un colore diverso dal resto; i numeri di riga vanno da 1 a 5  |
| CBK-04 | Accendi "Wrap"                                                                                           | Le righe lunghe vanno a capo; il codice non scorre più di lato; il numero di riga resta accanto all'inizio della riga                     |
| CBK-05 | Spegni "Wrap", "Language" → "TSX", scrivi 100 in "Max Height (px)"; scorri in verticale dentro il codice | Il riquadro è più basso e il codice scorre al suo interno; la pagina intorno non si muove                                                 |
| CBK-06 | Spegni "Copyable"                                                                                        | Il pulsante di copia sparisce; il titolo "Quick start" resta                                                                              |

**Da guardare:**

- Nell'app il pulsante di copia **non** mette il codice negli appunti (l'esempio non gli dà un modo per farlo): è previsto, conta solo "Snippet copied.". In Safari (web) invece incollando altrove esce il codice.
- Su Android, lo scorrimento dentro il codice (CBK-05) che fa scorrere tutta la pagina.

### HighlightedCode

`/components/CodeBlock` · Priorità 3

Non ha una pagina sua: colora il codice dentro CodeBlock e si vede da solo nell'ultima anteprima della sezione "Variants" ("Just the text").

**Prima di iniziare:** —

| ID     | Azione                                            | Atteso                                                                                                                                                                                         |
| ------ | ------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| HLC-01 | In Properties spegni "Show Line Numbers"          | Spariscono i numeri di riga; restano i colori: "import", "export", "function", "return" in corsivo colorato, "@its/glowup-ui" di un altro colore, il commento "// Runs when…" grigio e corsivo |
| HLC-02 | Tieni il dito premuto su una riga del codice      | Compare il menu del telefono per copiare (Android: maniglie di selezione e "Copia"; iPhone: "Copia")                                                                                           |
| HLC-03 | Scorri fino a "Variants" e guarda "Just the text" | Codice colorato senza bordo, senza testata e senza pulsante di copia                                                                                                                           |

### Collapse

`/components/Collapse` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                 | Atteso                                                                                                                                    |
| ------ | ---------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| CLL-01 | Tocca "Show details"                                                   | La scheda si allunga con un movimento morbido e mostra "Carrier", "Tracking number" e "Delivery address"; il pulsante dice "Hide details" |
| CLL-02 | Tocca "Hide details"                                                   | I dettagli si richiudono; la scheda torna alta come all'inizio, senza spazio vuoto in fondo                                               |
| CLL-03 | In Properties scrivi 1500 in "Duration (ms)", poi tocca "Show details" | L'apertura dura circa un secondo e mezzo; il testo non esce dalla scheda mentre si apre                                                   |
| CLL-04 | Scrivi 40 in "Collapsed Height" e chiudi i dettagli                    | Da chiusa resta visibile una striscia alta circa un dito con l'inizio dei dettagli; "Show details" li apre tutti                          |
| CLL-05 | Scrivi 0 in "Collapsed Height", spegni "Fade" e apri i dettagli        | I dettagli compaiono già pieni mentre la scheda si allunga, senza dissolvenza                                                             |

**Da guardare:**

- Il difetto corretto il 26/10: un Collapse che parte chiuso si apriva ma restava alto zero. Se CLL-01 non mostra niente, è quello.

### DayTimeline

`/components/DayTimeline` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                    | Atteso                                                                                                                                                                                |
| ------ | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DTL-01 | Guarda gli impegni di martedì 3           | Tre schede in ordine di ora: 09:30 "Brightside Studio" (barra blu, "09:30 – 10:00 · Contract review"), 11:00 "Northgate Ltd" (barra verde), 15:00 "Riverside branch" grigia e barrata |
| DTL-02 | Tocca "Brightside Studio"                 | Sotto compare "Opened: Brightside Studio"                                                                                                                                             |
| DTL-03 | Nella striscia dei giorni tocca giovedì 5 | Resta solo "Harbour & Co", 10:00 – 11:00                                                                                                                                              |
| DTL-04 | Tocca mercoledì 4                         | Al posto delle schede compare un'icona di calendario e "Nothing scheduled"                                                                                                            |
| DTL-05 | In Properties accendi "Loading"           | Al posto degli impegni ci sono quattro righe grigie che pulsano                                                                                                                       |
| DTL-06 | Spegni "Loading"                          | Tornano le schede del giorno scelto                                                                                                                                                   |

**Da guardare:**

- Con il tema scuro (C1) le schede cambiano tono: il titolo e gli orari devono restare leggibili sul loro fondo.

### EmptyState

`/components/EmptyState` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                            | Atteso                                                                                                                      |
| ------ | ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| EMP-01 | Guarda il riquadro sotto "Inbox"                                  | Al centro un'icona di busta, "You're all caught up", una riga di spiegazione e il pulsante "Check for new mail"             |
| EMP-02 | Tocca "Check for new mail"                                        | Il riquadro sparisce; compaiono tre messaggi ("Invoice for March", "Design review moved", "Welcome aboard") e "Archive all" |
| EMP-03 | Tocca "Archive all"                                               | Tornano l'icona, "You're all caught up" e il pulsante                                                                       |
| EMP-04 | In Properties scrivi un titolo lungo in "Title" (due o tre righe) | Il titolo va a capo, centrato, intero; il pulsante scende sotto                                                             |
| EMP-05 | Cancella "Description"                                            | La riga di spiegazione sparisce; titolo e pulsante restano                                                                  |

### HoverCard

`/components/HoverCard` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                 | Atteso                                                                                                                                         |
| ------ | ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| HVC-01 | Tocca brevemente il nome blu "Ada Lovelace", poi tienici sopra il dito | Il tocco breve non apre niente; con il dito premuto si apre sotto il nome una scheda con l'avatar, "Staff engineer, design systems" e "Follow" |
| HVC-02 | Tocca "Follow"                                                         | Il pulsante diventa "Following" (con il bordo); la scheda resta aperta                                                                         |
| HVC-03 | Tocca un punto vuoto fuori dalla scheda                                | La scheda si chiude; quel tocco non attiva niente di quello che c'era sotto                                                                    |
| HVC-04 | Riaprila e usa il gesto o il tasto indietro (solo Android)             | Si chiude solo la scheda; la pagina resta quella di HoverCard                                                                                  |
| HVC-05 | In Properties, "Placement" → "Top", poi tieni premuto il nome          | La scheda si apre sopra il nome, intera, senza uscire dallo schermo                                                                            |
| HVC-06 | Accendi "Disabled" e tieni premuto il nome                             | Non si apre niente                                                                                                                             |

**Da guardare:**

- Mai provato su un telefono (sul telefono non c'è il passaggio del mouse, si apre con la pressione lunga). "Open Delay (ms)" e "Close Delay (ms)" valgono solo col mouse: non provabili da telefono.
- In Safari (web) la pressione lunga non è prevista: scrivi cosa succede toccando il nome.

### IFrame

`/components/IFrame` · Priorità 3

**Prima di iniziare:** per IFR-03 e IFR-04 serve Safari (web) e la connessione a internet.

| ID     | Azione                                              | Atteso                                                                                                                         |
| ------ | --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| IFR-01 | Nell'app guarda il riquadro sotto "What is new"     | Un riquadro con il bordo tratteggiato, un'icona del mondo barrata e "Embedded pages are not available here"                    |
| IFR-02 | Nell'app, in Properties scrivi 120 in "Height (px)" | Il riquadro si abbassa; icona e testo restano al centro, interi                                                                |
| IFR-03 | In Safari guarda lo stesso riquadro                 | Dentro c'è una paginetta bianca con "Release notes" e "Version 2.4 makes exports twice as fast."; sotto "The page has loaded." |
| IFR-04 | In Safari scrivi "https://example.com" in "Src"     | Nel riquadro compare la pagina "Example Domain"; il testo sotto torna a "The page has loaded."                                 |

**Da guardare:**

- Nell'app una pagina incorporata non c'è per scelta: il riquadro di IFR-01 è il risultato giusto, non un difetto.

### Image

`/components/Image` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                                              | Atteso                                                                                                                                                                                                |
| ------ | ------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| IMG-01 | Guarda l'immagine sotto "Lake cabin"                                                                                | Nell'app: un riquadro grigio con gli angoli arrotondati e al centro l'icona di un'immagine rotta (il disegno dell'esempio il telefono non lo sa leggere). In Safari: un lago con il sole e le colline |
| IMG-02 | Accendi "Photo unavailable", poi spegnilo                                                                           | Acceso: l'icona dell'immagine rotta al centro del riquadro (in Safari il disegno sparisce). Spento: torna com'era in IMG-01                                                                           |
| IMG-03 | In Properties, tocca la lente accanto a "Fallback icon", cerca "camera-off" e sceglila; accendi "Photo unavailable" | Al centro del riquadro c'è la macchina fotografica barrata                                                                                                                                            |
| IMG-04 | Scrivi 1 in "Aspect Ratio (width / height)"                                                                         | Il riquadro diventa quadrato                                                                                                                                                                          |
| IMG-05 | "Radius" → "None"                                                                                                   | Gli angoli diventano dritti                                                                                                                                                                           |
| IMG-06 | Scrivi 150 in "Width (px)"                                                                                          | Il riquadro è largo circa metà schermo, resta quadrato e allineato a sinistra                                                                                                                         |

**Da guardare:**

- Se nell'app al posto dell'icona resta un riquadro grigio che pulsa per sempre, è un difetto: l'immagine che non si carica deve finire sull'icona.
- Una foto vera (png o jpg) che si carica non si può vedere da questa pagina.

### Skeleton

`/components/Skeleton` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                               | Atteso                                                                                                                        |
| ------ | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| SKL-01 | Guarda la lista sotto "Inbox"                        | Tre righe finte: un cerchio grigio e due barre grigie (la prima più corta), che pulsano piano                                 |
| SKL-02 | Tocca "Finish loading"                               | Al posto delle righe finte ci sono i tre messaggi con avatar; il pulsante dice "Load again"; la pagina non fa un salto grande |
| SKL-03 | Tocca "Load again"                                   | Tornano le righe grigie che pulsano                                                                                           |
| SKL-04 | In Properties, "Variant" → "Rect"                    | Il cerchio diventa un rettangolo arrotondato, stretto e alto quanto la riga                                                   |
| SKL-05 | Spegni "Animate"                                     | Le forme grigie restano ferme                                                                                                 |
| SKL-06 | Riaccendi "Animate" e scrivi 3000 in "Duration (ms)" | Pulsano di nuovo, più lentamente                                                                                              |

### Stat

`/components/Stat` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                             | Atteso                                                                                                                                                                                                 |
| ------ | ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| STA-01 | Guarda i quattro riquadri          | Uno sotto l'altro: "Revenue" "€48,230" con freccia in su verde "12.5%"; "Refund rate" con freccia in giù **verde**; "Open tickets" con freccia in su **rossa**; sotto ognuno "vs. the previous 7 days" |
| STA-02 | In Properties, "Trend" → "Down"    | Nel riquadro "Revenue" la freccia va in giù e freccia e "12.5%" diventano rosse                                                                                                                        |
| STA-03 | "Trend Color" → "Warning"          | Freccia e "12.5%" di "Revenue" cambiano colore (arancio); gli altri riquadri non cambiano                                                                                                              |
| STA-04 | "Direction" → "Row"                | In tutti e quattro i riquadri etichetta e numero stanno sulla stessa riga, con la variazione subito dopo il numero; niente esce dal riquadro                                                           |
| STA-05 | Cancella "Delta"                   | In "Revenue" spariscono freccia e percentuale; in Properties spariscono "Trend" e "Trend Color"                                                                                                        |
| STA-06 | Scrivi "€1,248,230,000" in "Value" | Il numero resta dentro il riquadro (va a capo o si accorcia), non esce dal bordo                                                                                                                       |

**Da guardare:**

- Con TalkBack o VoiceOver (C5) un riquadro si legge come "Revenue, €48,230, 12.5%": segnala se le parti si leggono separate.

### Tree

`/components/Tree` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                                              | Atteso                                                                                                                                                                                          |
| ------ | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TRE-01 | Guarda la cartella "Documents"                                                                      | È aperta con quattro file; "Meeting notes.txt" è spuntato; la casella di "Documents" ha un trattino (spuntata solo in parte); "Payroll.pdf" è grigio con un lucchetto; sotto "1 file selected." |
| TRE-02 | Tocca la riga "Budget 2026.xlsx"                                                                    | Si spunta; sotto "2 files selected."                                                                                                                                                            |
| TRE-03 | Tocca la riga "Documents"                                                                           | Si spuntano "Budget 2026.xlsx", "Contract.pdf" e "Meeting notes.txt", non "Payroll.pdf"; "Documents" ha la spunta piena; sotto "3 files selected."                                              |
| TRE-04 | Tocca "Payroll.pdf", poi "Clear"                                                                    | "Payroll.pdf" non si spunta; dopo "Clear" non è spuntato niente, sotto c'è "Nothing selected." e "Clear" è grigio                                                                               |
| TRE-05 | Tocca la freccia accanto a "Photos", poi quella accanto a "Screenshots"                             | Sotto "Photos" compare per un attimo "Loading…", poi "Team offsite.jpg", "Logo.png" e "Screenshots"; sotto "Screenshots", più rientrati, "Home.png" e "Settings.png"                            |
| TRE-06 | In Properties, "Selection Mode" → "None (rows open and close)"; tocca la riga "Documents" due volte | Le caselle spariscono; il primo tocco chiude la cartella, il secondo la riapre                                                                                                                  |

**Da guardare:**

- Ha la stessa correzione di Collapse (26/10), mai vista sul telefono: una cartella che si apre ma resta vuota o tagliata è quel difetto.

### WeekStrip

`/components/WeekStrip` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                  | Atteso                                                                                                               |
| ------ | ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| WKS-01 | Guarda la striscia dei giorni                           | Cinque giorni, da lunedì 2 a venerdì 6; martedì 3 è scelto; sotto c'è "11:00 · Demo for Northgate Ltd"               |
| WKS-02 | Tocca lunedì 2                                          | Il riquadro colorato passa sul 2; sotto "09:30 · Call with Brightside Studio" e "15:00 · Contract review"            |
| WKS-03 | Scorri la striscia verso sinistra con un dito           | Compare la settimana dopo (9–13) con lunedì 9 scelto; sotto "Nothing planned."                                       |
| WKS-04 | Scorri la striscia verso destra                         | Torna la settimana 2–6 con lunedì 2 scelto e i suoi due impegni                                                      |
| WKS-05 | Appoggia il dito su un giorno e trascina in su          | Scorre la pagina; il giorno scelto non cambia                                                                        |
| WKS-06 | In Properties, "Locale override" → "it-IT", poi "ja-JP" | Con it-IT i nomi dei giorni sono in italiano abbreviato (lun, mar, mer, gio, ven); con ja-JP in caratteri giapponesi |

**Da guardare:**

- Uno scorrimento di lato che sceglie anche il giorno sotto il dito: non deve, deve solo cambiare settimana.
- In Safari (web) ai lati ci sono due frecce: provale al posto dello scorrimento (WKS-03 e WKS-04).

### Pagination

`/components/Pagination` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                       | Atteso                                                                                                                                                                   |
| ------ | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PAG-01 | Tocca "2"                                                                                    | Il "2" si evidenzia; la lista inizia con "Lena Fischer", "Order #4804"; sotto "5-8 of 96 orders"                                                                         |
| PAG-02 | Tocca la freccia a destra                                                                    | Si passa alla pagina 3: "9-12 of 96 orders", la lista inizia con "Mara Quinn", "Order #4808"                                                                             |
| PAG-03 | Tocca il pulsante "3 / 24", scrivi 17 e tocca "17"                                           | Si apre un riquadro con il campo "Search page" e la tastiera dei numeri; scrivendo resta solo "17"; dopo il tocco il riquadro si chiude e sotto c'è "65-68 of 96 orders" |
| PAG-04 | Riapri il riquadro e tocca un punto vuoto fuori. Su Android riaprilo e fai il gesto indietro | Il riquadro si chiude e la pagina resta la 17; con l'indietro si chiude solo il riquadro                                                                                 |
| PAG-05 | In Properties accendi "First/Last Arrows" e tocca la doppia freccia a destra                 | Ci sono due frecce in più; si va all'ultima pagina, "93-96 of 96 orders"; le frecce a destra sono grigie                                                                 |
| PAG-06 | Accendi "Disabled" e tocca un numero                                                         | Non cambia niente                                                                                                                                                        |

**Da guardare:**

- I pulsanti, se non stanno in una riga, vanno a capo: niente esce dal riquadro.
- La tastiera che copre il riquadro "Search page" (PAG-03): segnalalo con il modello del telefono.

### PrevNext

`/components/PrevNext` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                             | Atteso                                                                                     |
| ------ | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------ |
| PNX-01 | Tocca la freccia a sinistra                                        | Si passa a "October 2026", "21 deals closed", "€ 71,300"; la freccia a destra torna attiva |
| PNX-02 | Tocca la freccia a sinistra fino a "July 2026", poi toccala ancora | La freccia a sinistra diventa grigia e il tocco non cambia niente                          |
| PNX-03 | Tocca appena sopra o sotto la freccia a destra, fuori dal cerchio  | Il mese avanza lo stesso: l'area di tocco è più grande del disegno                         |
| PNX-04 | In Properties spegni "Full width", poi "Size" → "Small"            | Frecce ed etichetta vicine, a sinistra; con "Small" le frecce sono più piccole             |
| PNX-05 | Con TalkBack (o VoiceOver) vai sulla freccia a sinistra e attivala | Si sente "Previous", pulsante; dopo il tocco si sente il mese nuovo                        |

**Da guardare:**

- L'etichetta che cambia larghezza (da "July 2026" a "September 2026") non deve spostare le frecce con "Full width" acceso.

### TableHead · TableHeaderCell · TableRow · TableCell

`/components/Table` · `/components/DataGrid` · Priorità 2

Non hanno una pagina loro: sono i pezzi con cui sono fatte Table e DataGrid. Si vedono anche da soli nelle anteprime "Primitives" e "Sorted column" della sezione "Variants" di Table.

**Prima di iniziare:** —

| ID     | Azione                                                                                  | Atteso                                                                                                                                                                          |
| ------ | --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TPR-01 | Su `/components/Table` guarda l'intestazione della tabella "Orders"                     | "Order", "Customer", "Status", "Total" su una riga separata dalle righe sotto; "Total" è allineato a destra come i suoi importi                                                 |
| TPR-02 | Tieni il dito su una riga, poi alzalo                                                   | Mentre premi la riga si scurisce; quando alzi il dito resta evidenziata                                                                                                         |
| TPR-03 | Su `/components/DataGrid` guarda i titoli di colonna                                    | "Client", "Issued" e "Total" hanno una piccola doppia freccia; "Invoice" e "Status" no                                                                                          |
| TPR-04 | Tocca "Client", poi toccalo ancora                                                      | Prima volta: una freccia in su colorata e in cima "Brightside Studio"; seconda volta: freccia in giù e in cima "Tidewater Café"                                                 |
| TPR-05 | Su `/components/Table` scorri fino a "Variants" e guarda "Primitives" e "Sorted column" | Tre colonne "Name", "Role", "City"; le linee fra le celle sono allineate con quelle dell'intestazione; in "Sorted column" "Name" ha la freccia in su e "Role" la doppia freccia |

**Da guardare:**

- Con TalkBack o VoiceOver (C5) una riga che si tocca si legge come pulsante: sul telefono è voluto.

### ListSection

`/components/ListSection` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                   | Atteso                                                                                                                                   |
| ------ | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| LSC-01 | Guarda la sezione                                                        | Titolo "Notifications", tre righe con un interruttore, una linea sottile fra le righe e una sotto la sezione; sotto "2 of 3 settings on" |
| LSC-02 | Spegni "Push notifications", poi tocca l'interruttore di "Weekly digest" | "Mentions" e "Weekly digest" diventano grigie e il loro interruttore non risponde; sotto "1 of 3 settings on"                            |
| LSC-03 | Riaccendi "Push notifications" e accendi "Weekly digest"                 | Le righe tornano normali; sotto "3 of 3 settings on"                                                                                     |
| LSC-04 | In Properties spegni "Dividers between items" e "Divider below"          | Le linee fra le righe e sotto la sezione spariscono                                                                                      |
| LSC-05 | "Gap" → "XL" e scrivi "Privacy" in "Title"                               | Le righe si allontanano fra loro; il titolo dice "Privacy"                                                                               |

### ListSubheader

`/components/ListSubheader` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                    | Atteso                                                                                                            |
| ------ | --------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| LSH-01 | Guarda la lista                                           | "Recent files" piccolo e colorato sopra tre file; la puntina di "Roadmap 2027.pdf" è piena; sotto "1 of 3 pinned" |
| LSH-02 | Tocca la puntina di "Q3 numbers.xlsx", poi toccala ancora | Si riempie e sotto c'è "2 of 3 pinned"; al secondo tocco torna vuota e "1 of 3 pinned"                            |
| LSH-03 | In Properties scrivi un testo lungo in "Text" (due righe) | Il titoletto va a capo, intero; le righe sotto scendono, niente si sovrappone                                     |

**Da guardare:**

- Con TalkBack o VoiceOver (C5) "Recent files" deve dirsi "intestazione" (o "titolo").

### Icon

`/components/Icon` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                   | Atteso                                                                                                                    |
| ------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| ICN-01 | Guarda la scheda "Photo backup" e tocca "Back up now"                                    | Una nuvola con la freccia al centro di un tondo colorato; dopo il tocco "Backed up just now" e il pulsante diventa grigio |
| ICN-02 | In Properties tocca la lente accanto a "Source (glyph)", cerca "heart" e scegli il cuore | Al posto della nuvola c'è un cuore, stessa grandezza e stesso colore                                                      |
| ICN-03 | Scrivi 64 in "Size"                                                                      | Il cuore è grande il doppio; il tondo intorno cresce con lui e niente è tagliato                                          |
| ICN-04 | Scrivi "#E53935" in "Color"                                                              | Il cuore diventa rosso                                                                                                    |

**Da guardare:**

- Per cambiare icona usa la lente e non scrivere il nome lettera per lettera: i nomi a metà non sono icone (vedi le note in fondo).
- "Flip for RTL" si vede solo con il telefono in una lingua da destra a sinistra (arabo, ebraico): non provabile così.

### IconPicker

`/components/Icon` · Priorità 2

Non ha una pagina sua: è il pulsante accanto a ogni campo "icona" del pannello Properties (qui "Source (glyph)").

**Prima di iniziare:** —

| ID     | Azione                                                            | Atteso                                                                                                                                                 |
| ------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| IPK-01 | In Properties tocca il pulsante "Search icons for Source (glyph)" | Si apre un pannello con la casella di ricerca (la tastiera si apre), "All", "Contained" e "Outlined", il numero di icone e una griglia con i loro nomi |
| IPK-02 | Scrivi `heart`                                                    | Il numero scende e la griglia mostra solo icone con "heart" nel nome; "heart" è la prima                                                               |
| IPK-03 | Tocca "Outlined", poi "All"                                       | Con "Outlined" restano solo i nomi che finiscono per "-outline"; con "All" tornano tutti                                                               |
| IPK-04 | Tocca "heart" nella griglia                                       | Il pannello si chiude; nell'esempio la nuvola diventa un cuore; il pulsante porta il nome "heart"                                                      |
| IPK-05 | Riapri il pannello e scrivi `zzzz`                                | Al posto della griglia c'è la scritta "No icon is named like “zzzz”."; il numero è 0                                                                   |
| IPK-06 | Cancella il testo e tocca "No icon"                               | Il pannello si chiude e il pulsante perde il nome dell'icona; nell'esempio l'icona torna quella di partenza                                            |

**Da guardare:**

- Il pannello deve restare tutto visibile con la tastiera aperta, senza finire sotto di essa; un tocco fuori dal pannello lo chiude senza cambiare l'icona.
- Scorrendo la griglia con il dito non deve scegliersi nessuna icona.

### IconGrid

`/icons` · Priorità 2

Non ha una pagina sua: è la griglia della pagina Icons (menu ☰, "Icons").

**Prima di iniziare:** —

| ID     | Azione                                          | Atteso                                                                                                                          |
| ------ | ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| IGD-01 | Apri la pagina Icons e guarda la griglia        | Tante icone, ciascuna con il suo nome sotto; la griglia scorre in verticale e riempie la larghezza dello schermo                |
| IGD-02 | Scorri la griglia fino in fondo e torna su      | Lo scorrimento è fluido, senza riquadri vuoti che restano a lungo; i nomi non escono dai loro riquadri                          |
| IGD-03 | Tocca un'icona                                  | Si apre una finestra con l'icona grande, il suo nome e i pulsanti per copiarlo; l'icona toccata resta evidenziata nella griglia |
| IGD-04 | Chiudi la finestra, scrivi `zzzz` nella ricerca | Al posto della griglia c'è la scritta "No icon is named like “zzzz”."                                                           |
| IGD-05 | Ruota il telefono                               | Il numero di colonne cambia con la larghezza e la griglia non si taglia                                                         |

**Da guardare:**

- Il carattere delle icone ha circa 7.400 simboli: sui telefoni lenti scorrere in fretta può mostrare per un attimo riquadri vuoti; annota se restano vuoti.

### IconStyleFilter

`/icons` · Priorità 2

Non ha una pagina sua: sono le tre scelte sotto la ricerca della pagina Icons (menu ☰, "Icons"), le stesse del pannello di IconPicker.

**Prima di iniziare:** —

| ID     | Azione                                         | Atteso                                                                                                |
| ------ | ---------------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| ISF-01 | Apri la pagina Icons e guarda sotto la ricerca | Tre scelte, "All", "Contained" e "Outlined"; "All" è quella attiva e di fianco c'è il numero di icone |
| ISF-02 | Tocca "Outlined"                               | Restano solo i nomi che finiscono per "-outline"; il numero scende                                    |
| ISF-03 | Tocca "Contained"                              | Restano solo i nomi senza "-outline"; il numero è diverso da quello di "Outlined"                     |
| ISF-04 | Tocca di nuovo la scelta già attiva            | Non si spegne: una scelta resta sempre attiva                                                         |
| ISF-05 | Scrivi `home` nella ricerca, poi tocca "All"   | Il filtro e la ricerca valgono insieme: con "All" compaiono sia "home" sia "home-outline"             |

**Da guardare:**

- Con TalkBack o VoiceOver il gruppo si legge come "Icon style" e la scelta attiva è annunciata come selezionata.

### Typography

`/components/Typography` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                   | Atteso                                                                                              |
| ------ | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| TYP-01 | Tocca il titolo "How we rebuilt checkout in a week"      | Il riassunto sotto si apre su più righe; in fondo "Press the title to fold the summary."            |
| TYP-02 | Tocca di nuovo il titolo                                 | Il riassunto torna su una riga che finisce con "…"; in fondo "Press the title to read the summary." |
| TYP-03 | In Properties, "Variant" → "h1"                          | Il titolo diventa molto grande e va a capo su più righe, intero; toccarlo apre ancora il riassunto  |
| TYP-04 | Accendi "No wrap"                                        | Il titolo sta su una riga sola e finisce con "…"                                                    |
| TYP-05 | Spegni "No wrap"; "Color" → "Error" e "Align" → "Center" | Il titolo è rosso e centrato                                                                        |
| TYP-06 | Scrivi 14 in "Font size"                                 | Il titolo diventa piccolo; le sue righe restano ben distanziate, non si sovrappongono               |

**Da guardare:**

- Con TalkBack o VoiceOver (C5) il titolo si legge come pulsante, perché si tocca.

### Divider

`/components/Divider` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                  | Atteso                                                                                                                                     |
| ------ | --------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| DIV-01 | Guarda la scheda "Sign in"              | Fra "Continue with email" e "Use a passkey" c'è una linea con "or" al centro                                                               |
| DIV-02 | In Properties cancella "Label"          | La linea diventa continua, senza spazio al centro                                                                                          |
| DIV-03 | Scrivi 4 in "Thickness" e 40 in "Inset" | La linea è più spessa e si accorcia rientrando dal bordo                                                                                   |
| DIV-04 | "Orientation" → "Vertical"              | Le due parti stanno una accanto all'altra con una linea verticale in mezzo, alta quanto la scheda; il campo "Label" sparisce da Properties |

**Da guardare:**

- In verticale su un telefono stretto il campo "Email" diventa piccolo: deve restare leggibile e si deve poter scrivere.

### Paper

`/components/Paper` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                             | Atteso                                                                             |
| ------ | -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| PPR-01 | Tocca "Free up space"                              | Il testo passa a "36 GB of 50 GB used" e la barra a "72%"                          |
| PPR-02 | Continua a toccare finché non si ferma             | Arriva a "6 GB of 50 GB used" e il pulsante diventa grigio                         |
| PPR-03 | In Properties scrivi 0 in "Elevation (0-5)", poi 5 | Con 0 il riquadro non ha ombra; con 5 l'ombra è ben visibile                       |
| PPR-04 | Accendi "Outline", poi "Glow"                      | "Outline": compare un bordo sottile; "Glow": intorno al riquadro un alone colorato |

**Da guardare:**

- Su Android l'ombra è diversa da quella di iPhone; deve comunque esserci a 5 e mancare a 0.

### CardTitle · CardContent · CardCover · CardActions

`/components/CardTitle` · `/components/CardContent` · `/components/CardCover` · `/components/CardActions` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                                      | Atteso                                                                                                                                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CDP-01 | Su CardTitle tocca la stella in alto a destra, poi toccala ancora                                           | Avatar a sinistra, "Priya Nair" e sotto il sottotitolo; la stella si riempie, al secondo tocco torna vuota                                                                                                   |
| CDP-02 | Su CardTitle, in Properties scrivi un sottotitolo di quattro righe in "Subtitle", poi 4 in "Subtitle lines" | Prima il sottotitolo si ferma a due righe con "…"; con 4 si legge tutto; stella e avatar restano al loro posto                                                                                               |
| CDP-03 | Su CardContent tocca l'interruttore "Email me when someone joins" e scrivi un testo nuovo in "Content"      | L'interruttore si spegne; il testo sopra l'interruttore cambia, con lo stesso margine del titolo                                                                                                             |
| CDP-04 | Su CardCover guarda la fascia in cima alla scheda e tocca "Save"                                            | La fascia arriva ai bordi della scheda, senza margine sopra e ai lati (nell'app al centro c'è l'icona di immagine rotta, in Safari una sfumatura viola-rosa); "Save" diventa "Saved" con il segnalibro pieno |
| CDP-05 | Su CardCover scrivi 1 in "Ratio (w / h)"                                                                    | La fascia diventa quadrata e la scheda più alta                                                                                                                                                              |
| CDP-06 | Su CardActions tocca "Upgrade", poi in Properties "Align" → "Start"                                         | Dopo il tocco: titolo "You are on Pro", testo "You now have 500 GB…", pulsante "Upgraded" grigio. Con "Start" i due pulsanti vanno entrambi a sinistra (prima erano ai due estremi)                          |

**Da guardare:**

- Come per Image, nell'app la copertina dell'esempio non si disegna (CDP-04): l'icona è prevista; un riquadro grigio che pulsa per sempre invece è un difetto.

## Finestre e navigazione

### Dialog

`/components/Dialog` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                                                                                                    | Atteso                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| DLG-01 | Tocca "Manage storage"                                                                                                                                                    | Si apre la finestra "Storage almost full", con la X in alto e i pulsanti "Not now" e "Upgrade to 200 GB"; dietro la pagina si scurisce |
| DLG-02 | Tocca "Not now"; riapri e tocca la parte scura fuori dalla finestra; riapri e tocca la X                                                                                  | Ogni volta la finestra si chiude; sotto "Storage" resta "14.1 of 15 GB used"                                                           |
| DLG-03 | Solo Android: riapri e fai il gesto indietro                                                                                                                              | Si chiude solo la finestra; la pagina resta aperta                                                                                     |
| DLG-04 | Riapri e tocca "Upgrade to 200 GB"                                                                                                                                        | La finestra si chiude; si legge "14.1 of 200 GB used", la barra è quasi vuota e compare "Back to the free plan"                        |
| DLG-05 | Tocca "Back to the free plan". In Properties accendi "Disable Backdrop Click" e "Disable Escape Key"; apri e tocca fuori dalla finestra (su Android anche gesto indietro) | La finestra resta aperta; si chiude solo con "Not now" o con la X                                                                      |
| DLG-06 | Spegni i due interruttori, accendi "Full Screen" e tocca "Manage storage"                                                                                                 | La finestra copre tutto lo schermo; la X e il titolo sono sotto l'orologio e la tacca, non coperti; la X la chiude                     |

**Da guardare:** un dialogo con un campo di testo e la tastiera non è provabile da questa pagina (qui il dialogo non ha campi).

### AlertDialog

`/components/AlertDialog` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                                                           | Atteso                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------- |
| ADL-01 | Tocca "Sync now"                                                                                 | Si apre l'avviso "You are offline" con un'icona di attenzione, i pulsanti "Work offline" e "Try again", senza X               |
| ADL-02 | Tocca la parte scura fuori dall'avviso; su Android fai anche il gesto indietro                   | L'avviso resta aperto: si esce solo con i suoi pulsanti                                                                       |
| ADL-03 | Tocca "Work offline"                                                                             | L'avviso si chiude; sotto "Quarterly report" si legge "Working offline. 2 changes waiting."                                   |
| ADL-04 | Tocca "Sync now" e poi "Try again"                                                               | L'avviso si chiude; si legge "Still offline. Trying again in a minute."                                                       |
| ADL-05 | Tocca "Delete report", poi tocca fuori dall'avviso (su Android riprova anche col gesto indietro) | Si apre "Delete the report?" con "Keep it" e "Delete" in rosso; toccando fuori si chiude e "Quarterly report.docx" c'è ancora |
| ADL-06 | Tocca "Delete report" e poi "Delete"                                                             | L'avviso si chiude; "Quarterly report.docx" sparisce e compare "Restore report"                                               |

**Da guardare:**

- Non accendere "Loading" in Properties prima di aprire "Sync now": l'avviso non si chiude più (pulsanti fermi, indietro spento) e bisogna chiudere l'app.

### Tabs

`/components/Tabs` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                    | Atteso                                                                                                         |
| ------ | --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| TAB-01 | Tocca "Shipped"                                           | La riga colorata si sposta sotto "Shipped"; restano solo Mara Quinn, Priya Nair e Omar Haddad, tutti "Shipped" |
| TAB-02 | Tocca "Returned"                                          | Resta solo Jonas Weber, "Returned"                                                                             |
| TAB-03 | Tocca "All"                                               | Tornano tutti e sei gli ordini                                                                                 |
| TAB-04 | In Properties metti "Variant" su "Rounded" e tocca "Open" | Le schede cambiano forma; restano Theo Alvarez e Lena Fischer, "Open"                                          |

**Da guardare:** una scheda disabilitata non è provabile da questa pagina (l'esempio non ne ha).

### NavBar

`/components/NavBar` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                            | Atteso                                                                                                  |
| ------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- |
| NAV-01 | Tocca "Starred" nella barra in basso del riquadro                 | "Starred" si evidenzia; il titolo diventa "Starred" con un solo messaggio, Jonas Weber                  |
| NAV-02 | Tocca "Trash"                                                     | Il titolo diventa "Trash" e sotto si legge "Nothing here."                                              |
| NAV-03 | Tocca "Inbox"                                                     | Tornano i tre messaggi; il "3" su "Inbox" è rimasto visibile per tutto il tempo                         |
| NAV-04 | In Properties metti "Show Labels" su "Selected", poi tocca "Sent" | Solo la voce scelta ha la scritta: prima "Inbox", poi "Sent"; il titolo diventa "Sent" con due messaggi |

**Da guardare:** la barra che resta sopra la barra dei gesti del telefono non è provabile da questa pagina: qui la barra è dentro un riquadro, non in fondo allo schermo.

### AppBar

`/components/AppBar` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                            | Atteso                                                                                                                                                            |
| ------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| APB-01 | Guarda il riquadro dell'esempio                                                   | In alto la barra "Inbox" con l'icona del menu a sinistra e la lente a destra; sotto otto messaggi, il primo "Lena Fischer"                                        |
| APB-02 | Scorri i messaggi verso l'alto dentro il riquadro, poi torna in cima              | Mentre l'elenco è scorso la barra cambia leggermente colore; tornato in cima riprende il colore di prima. La barra resta ferma in alto                            |
| APB-03 | Tocca "Omar Haddad"                                                               | La barra mostra la freccia indietro a sinistra e il cestino a destra; sotto si legge "Invoice 2049", "From Omar Haddad" e "The PDF is attached, due on the 30th." |
| APB-04 | Tocca la freccia indietro nella barra                                             | Torna l'elenco degli otto messaggi; la barra torna con menu e lente                                                                                               |
| APB-05 | In Properties metti "Variant" su "Large", poi su "Center-aligned"                 | "Large": "Inbox" diventa grande, su una riga sua sotto le icone. "Center-aligned": "Inbox" è al centro, tra menu e lente                                          |
| APB-06 | Scrivi in "Title" `Messages from the whole sales team` e in "Subtitle" `3 unread` | Il titolo resta su una riga e finisce con "…"; menu e lente restano al loro posto; sotto il titolo compare "3 unread"                                             |

**Da guardare:**

- Il menu e la lente non fanno niente: l'esempio non dà loro un'azione, non è un difetto.
- Su Android, uno scorrimento dentro il riquadro che muove tutta la pagina invece dei messaggi.

### BottomSheet

`/components/BottomSheet` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                                             | Atteso                                                                                                                                                                                   |
| ------ | ------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BSH-01 | Tocca "Sort"                                                                                                       | Dal fondo dello schermo sale un pannello con una lineetta grigia in alto, il titolo "Sort by", la X e tre scelte; su "Newest first" c'è scritto "Selected"; dietro la pagina si scurisce |
| BSH-02 | Tocca "Best rated"                                                                                                 | Il pannello scende e si chiude; sotto "Running shoes" si legge "128 results, sorted by best rated"                                                                                       |
| BSH-03 | Riapri e tocca la parte scura sopra il pannello; riapri e tocca la X; solo Android: riapri e fai il gesto indietro | Ogni volta il pannello si chiude; con il gesto indietro si chiude solo il pannello, la pagina resta                                                                                      |
| BSH-04 | Riapri; tira giù di poco la lineetta grigia e lascia; poi tirala giù decisa, per 2–3 cm                            | Spostamento corto: il pannello torna su. Spostamento lungo: il pannello si chiude                                                                                                        |
| BSH-05 | In Properties spegni "Dismiss On Scrim Tap"; tocca "Sort" e poi la parte scura                                     | Il pannello resta aperto; la X lo chiude                                                                                                                                                 |
| BSH-06 | Spegni "Show Handle" e apri                                                                                        | La lineetta grigia non c'è più; il resto è uguale e la X chiude                                                                                                                          |

**Da guardare:**

- iPhone e Android con la barra dei gesti: l'ultima scelta ("Best rated") non deve finire sotto la barretta di sistema in fondo allo schermo.
- Il pannello che si chiude da solo mentre lo trascini, prima di aver lasciato il dito.

### Breadcrumbs

`/components/Breadcrumbs` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                            | Atteso                                                                                                                                                                                             |
| ------ | ----------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BRC-01 | Guarda la riga in cima all'esempio                                | Si legge "Home › … › Design", con la casetta prima di "Home"; sotto ci sono "Icons" (cartella) e "Tokens.json" (file)                                                                              |
| BRC-02 | Tocca "Icons" nell'elenco                                         | La riga diventa "Home › … › Icons"; sotto "bolt.svg" e "ring.svg". Toccare un file non fa niente                                                                                                   |
| BRC-03 | Tocca "Home" nella riga                                           | La riga è solo "Home"; sotto "Projects", "Photos" e "Receipts.pdf"                                                                                                                                 |
| BRC-04 | Tocca "Projects" e poi "Glowup" nell'elenco                       | La riga dice per intero "Home › Projects › Glowup", senza "…"                                                                                                                                      |
| BRC-05 | Tocca "Projects" nella riga, poi tocca l'ultima voce della riga   | Si torna a "Home › Projects"; toccare l'ultima voce (quella dove sei) non fa niente                                                                                                                |
| BRC-06 | In Properties cancella "Max Items", poi tocca "Icons" nell'elenco | L'esempio riparte da "Design" e la riga dice per intero "Home › Projects › Glowup › Design"; con "Icons" le voci sono cinque: se non ci stanno in una riga vanno a capo, niente esce dallo schermo |

**Da guardare:** il "…" non si tocca: non apre le voci nascoste, è voluto.

### Drawer · DrawerItem · DrawerSection

`/components/Drawer` · Priorità 2

DrawerItem e DrawerSection non hanno una pagina loro: sono le voci e i gruppi di questo esempio.

**Prima di iniziare:** —

| ID     | Azione                                                                                                                                                         | Atteso                                                                                                                                                                                                                                            |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| DRW-01 | Tocca "Settings"                                                                                                                                               | Dal bordo sinistro dello schermo entra un pannello alto quanto lo schermo, la pagina dietro si scurisce; titolo "Settings", poi "Profile" evidenziato, "Security", "Notifications", una linea, il titolo "Preferences", "Appearance" e "Language" |
| DRW-02 | Tocca "Appearance"                                                                                                                                             | Il pannello si chiude; nell'esempio si legge "Appearance" e "Theme, colours and density."                                                                                                                                                         |
| DRW-03 | Riapri e tocca la parte scura; riapri e trascina il pannello verso sinistra; riapri, trascinalo di poco e lascia. Solo Android: riapri e fai il gesto indietro | Tocco fuori e trascinamento lungo: si chiude, il pannello segue il dito. Trascinamento corto: torna aperto. Gesto indietro: si chiude solo il pannello, la pagina resta                                                                           |
| DRW-04 | In Properties metti "Position" su "Right" e accendi "Close Button"; tocca "Settings"                                                                           | Il pannello entra da destra, con la X accanto a "Settings"; la X lo chiude; aperto, trascinarlo verso destra lo chiude                                                                                                                            |
| DRW-05 | Rimetti "Position" su "Left", spegni "Close Button", metti "Variant" su "Static" e "Width" a `200`                                                             | Il pulsante "Settings" sparisce; il menu sta fisso a sinistra dentro il riquadro, senza parte scura; toccando "Language" a destra si legge "The language of the app."                                                                             |
| DRW-06 | Accendi "Collapsed" e tocca l'icona dello scudo                                                                                                                | Il menu diventa una colonna stretta di sole icone, senza titoli; toccando lo scudo a destra si legge "Security"                                                                                                                                   |

**Da guardare:**

- Con "Static" e la larghezza dell'esempio (280) il testo a destra resta strettissimo su un telefono: per questo DRW-05 la porta a 200.
- Gruppi che si aprono (una voce con sotto-voci) e sezioni richiudibili: non provabili da questa pagina, l'esempio non ne ha.

### NavigationRail

`/components/NavigationRail` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                                | Atteso                                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NRL-01 | Guarda la colonna a sinistra dell'esempio                                             | Dall'alto: l'icona del menu, un pulsante "+", poi "Files" evidenziato, "Recent", "Shared" con un "2" e "Trash"; a destra "Files" e "128 files in your drive." |
| NRL-02 | Tocca "Shared"                                                                        | "Shared" si evidenzia; a destra "Shared" e "2 files are waiting for your review."; il "2" resta                                                               |
| NRL-03 | Tocca "Trash", poi "Files"                                                            | "Trash": "Files are deleted for good after 30 days."; "Files": torna "128 files in your drive."                                                               |
| NRL-04 | Tocca due volte il pulsante "+"                                                       | Il testo diventa "129 files…" e poi "130 files in your drive."                                                                                                |
| NRL-05 | In Properties metti "Show Labels" su "Selected", poi tocca "Recent"; poi metti "None" | "Selected": solo la voce scelta ha la scritta, prima "Files" poi "Recent". "None": solo icone                                                                 |
| NRL-06 | Metti "Alignment" su "Center"                                                         | Le quattro voci scendono a metà altezza della colonna; menu e "+" restano in alto                                                                             |

### Snackbar

`/components/Snackbar` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                   | Atteso                                                                                |
| ------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| SNK-01 | Tocca il cestino della nota "Groceries"                                                  | La nota sparisce; in fondo all'esempio compare una striscia "Note deleted" con "Undo" |
| SNK-02 | Tocca "Undo"                                                                             | "Groceries" torna al primo posto; la striscia sparisce                                |
| SNK-03 | Cancella di nuovo "Groceries" e non toccare niente                                       | Dopo circa 4 secondi la striscia esce da sola; la nota resta cancellata               |
| SNK-04 | Cancella anche le altre due note                                                         | Al posto delle note si legge "No notes left."                                         |
| SNK-05 | In Properties metti "Severity" su "Error" e "Duration (ms)" a `10000`; cancella una nota | La striscia è rossa, con l'icona di errore, e resta circa 10 secondi                  |
| SNK-06 | Metti "Position" su "Top Center" e cancella una nota                                     | La striscia compare in alto nell'esempio invece che in basso                          |

**Da guardare:**

- iPhone: la striscia lascia sempre lo spazio della barra di sistema (in basso o in alto), anche qui dentro l'esempio, quindi può stare un po' staccata dal bordo. Segnalalo solo se copre una nota in modo che non si possa più toccare.
- Con "Duration (ms)" a `0` la striscia resta finché non tocchi "Undo": voluto.

### TabContent

`/components/TabContent` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                        | Atteso                                                                                                                |
| ------ | --------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| TBC-01 | Guarda l'esempio                              | Titolo "Trail runner X2", schede "Details", "Specs", "Reviews"; sotto il testo "A light shoe for long days…"          |
| TBC-02 | Tocca "Specs"                                 | Il testo lascia posto a "Weight 280 g", "Drop 6 mm", "Sole Rubber, 4 mm lugs"; non resta niente della scheda di prima |
| TBC-03 | Tocca "Reviews"                               | Due recensioni: Priya Nair "5.0" e Jonas Weber "3.5", tutte e due intere dentro il riquadro                           |
| TBC-04 | Scorri di lato con un dito sopra il contenuto | La scheda non cambia: si cambia solo toccando le schede in alto                                                       |

**Da guardare:** la pagina non ha controlli in Properties: è normale.

### Toolbar

`/components/Toolbar` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                          | Atteso                                                                                                                                                                                      |
| ------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| TLB-01 | Guarda il fondo dell'esempio                                                    | Una pillola che galleggia sopra il testo, con i pulsanti grassetto (acceso), corsivo e sottolineato; accanto un pulsante tondo con la gomma; il testo "Book the 9:40 train…" è in grassetto |
| TLB-02 | Tocca corsivo, poi sottolineato                                                 | Ogni pulsante si accende; il testo diventa anche corsivo e poi sottolineato                                                                                                                 |
| TLB-03 | Tocca grassetto                                                                 | Il pulsante si spegne; il testo non è più in grassetto, resta corsivo e sottolineato                                                                                                        |
| TLB-04 | Tocca il pulsante tondo con la gomma                                            | Tutti e tre i pulsanti si spengono; il testo è normale                                                                                                                                      |
| TLB-05 | In Properties metti "Variant" su "Docked"                                       | La barra occupa tutta la larghezza in fondo al riquadro, attaccata al bordo; il pulsante tondo non c'è più                                                                                  |
| TLB-06 | Rimetti "Floating"; metti "Color" su "Vibrant", poi "Orientation" su "Vertical" | "Vibrant": la pillola ha un colore pieno e forte. "Vertical": i pulsanti sono uno sotto l'altro                                                                                             |

**Da guardare:** in "Vertical" la colonna può coprire un pezzo del testo: è la pagina che decide dove metterla, non un difetto. Segnalalo solo se un pulsante esce dal riquadro.

### Portal · PortalHost

`/components/Portal` · Priorità 3

PortalHost (scritto anche `Portal.Host`) non ha una pagina sua: l'esempio ne ha uno attorno a tutto.

**Prima di iniziare:** —

| ID     | Azione                                 | Atteso                                                                                                               |
| ------ | -------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| PRT-01 | Tocca il cestino di "Quarterly report" | La riga diventa sbiadita; compare la striscia "Moved to trash" con "Undo", intera: non tagliata dal bordo della card |
| PRT-02 | Tocca "Undo"                           | La riga torna normale; la striscia sparisce                                                                          |
| PRT-03 | Tocca di nuovo il cestino e aspetta    | Dopo circa 4 secondi la striscia esce; la riga torna normale anche senza "Undo" (vedi sotto)                         |

**Da guardare:**

- PRT-03: tornare normale da sola è come è scritto l'esempio (alla scadenza fa lo stesso di "Undo"), non un difetto del Portal.
- Su ZTE (6/11) questa pagina scriveva nel log `Property 'PointerEvent' doesn't exist`; corretto lo stesso giorno. Se ricompare, segnalalo (C6).

### ScrollArea

`/components/ScrollArea` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                            | Atteso                                                                                                            |
| ------ | --------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| SCA-01 | Scorri in su e in giù con un dito dentro il riquadro grigio "Build log"           | Le righe scorrono dentro il riquadro, la pagina resta ferma; a destra c'è una barretta che segue lo scorrimento   |
| SCA-02 | Scorri verso sinistra sopra una riga lunga                                        | Le righe scorrono di lato e si legge la fine, es. "…Chart.tsx:41"; in basso c'è una seconda barretta, orizzontale |
| SCA-03 | Torna in cima e tocca il pulsante con la freccia in giù accanto a "Errors only"   | Il riquadro scorre da solo fino all'ultima riga, "Finished with 2 errors and 2 warnings"                          |
| SCA-04 | Trascina col dito la barretta di destra; poi tocca un punto vuoto della sua guida | Il contenuto segue la barretta; il tocco sulla guida fa saltare di una pagina in quella direzione                 |
| SCA-05 | Tocca "Errors only"                                                               | Restano solo le due righe rosse; la barretta di destra sparisce (non c'è più niente da scorrere in verticale)     |
| SCA-06 | In Properties metti "Type" su "Scroll (while scrolling)"; scorri e poi fermati    | Le barrette compaiono solo mentre scorri e spariscono poco dopo che ti fermi                                      |

**Da guardare:** su Android, uno scorrimento in verticale dentro il riquadro che muove tutta la pagina invece delle righe (come in DataGrid).

## Drag and drop

Tutto sulla pagina `/drag-and-drop` (☰ → "Drag and drop"). Le anteprime "Variants" delle pagine dei componenti non
servono qui: lì il trascinamento è finto e funziona solo nel browser. Un elemento si **solleva tenendo il dito fermo
per un attimo (un quarto di secondo)**, poi lo si muove senza staccare; uno scorrimento veloce invece fa scorrere la
pagina.

### DragDropProvider

`/drag-and-drop` · Priorità 2

**Prima di iniziare:** scorri finché vedi tutte e tre le colonne di "Between lists" (in verticale sono una sotto l'altra: "To do", "In progress", "Done").

| ID     | Azione                                                                                                                     | Atteso                                                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| DDP-01 | Tieni premuto "Review the pricing page", portalo nella colonna "In progress" sotto "Update the onboarding emails" e lascia | La card si sposta lì; i titoli dicono "To do · 2" e "In progress · 2"; la copia che seguiva il dito sparisce                              |
| DDP-02 | Solleva una card e lasciala fuori da ogni colonna (sul testo sopra le colonne)                                             | La card torna dov'era; i numeri delle colonne non cambiano                                                                                |
| DDP-03 | Porta "Ship the dark theme" da "Done" a "In progress"                                                                      | "Done · 0" e nella colonna vuota compare "Drop a card here."                                                                              |
| DDP-04 | In "Inside a form" tocca "Send ranking" senza scrivere il nome                                                             | Sotto "Your name" compare "This field is required"; non compare nessuna riga "Sent: …"                                                    |
| DDP-05 | Trascina "4. Support" in cima alla lista, scrivi un nome in "Your name" e tocca "Send ranking"                             | Le righe si rinumerano ("1. Support", "2. Price"…); sotto compare "Sent: <il nome> ranked Support, Price, Delivery speed, Build quality." |

**Da guardare:**

- La pagina non scorre da sola quando porti una card vicino al bordo dello schermo: qui è previsto (lo fa solo la lista di "Scroll while dragging", vedi UDS). Se una colonna è fuori schermo non la raggiungi: scegli quella vicina.
- Se il telefono si prende il tocco a metà trascinamento (una chiamata, la tendina delle notifiche), la card deve tornare al suo posto e l'app non deve bloccarsi. Non provabile a comando.

### Draggable

`/drag-and-drop` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                              | Atteso                                                                                                                                  |
| ------ | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| DRG-01 | In "Between lists" fai un tocco breve su "Fix the login redirect"                                   | Sopra le colonne compare "Opened “Fix the login redirect”."; la card non si solleva                                                     |
| DRG-02 | Appoggia il dito su una card e scorri subito in su, veloce                                          | La pagina scorre; la card non si solleva e non si apre                                                                                  |
| DRG-03 | Tieni il dito fermo su "Draft the release notes" per mezzo secondo, poi muovilo senza staccare      | Una piccola vibrazione; la card al suo posto diventa sbiadita e una copia con l'ombra segue il dito; la pagina sotto il dito non scorre |
| DRG-04 | In "Reorder a list" tieni premuto "1. Run the test suite" (quello con il lucchetto) e muovi il dito | Non si solleva niente: nessuna copia, nessuna vibrazione; muovendo il dito scorre la pagina                                             |
| DRG-05 | Trascina "5. Announce it" fino in cima, sopra "Run the test suite", e lascia                        | "Announce it" diventa "1. Announce it" e "Run the test suite" diventa "2."; le altre righe si rinumerano                                |
| DRG-06 | In "Rules for a zone" tieni premuto il chip "Notes" e muovilo                                       | Anche un elemento piccolo come un chip si solleva e segue il dito, senza saltare lontano                                                |

**Da guardare:**

- Su iPhone non è mai stato provato che la pagina resti ferma mentre tieni una card sollevata (DRG-03): se scorre insieme al dito, segnalalo.
- La vibrazione segue l'interruttore di `/device/haptics` e, su Android, la "vibrazione al tocco" di sistema.

### Droppable

`/drag-and-drop` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                                                      | Atteso                                                                                                         |
| ------ | --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| DRP-01 | In "Between lists" solleva una card di "To do" e tienila sopra "In progress" senza lasciarla, muovendola su e giù           | Lo sfondo di "In progress" diventa più scuro; una linea fra le card mostra dove finirà e si sposta con il dito |
| DRP-02 | In "Rules for a zone" trascina "Chat" nella riga in alto, accanto a "Mail" e "Files"                                        | Mentre ci sei sopra la riga si colora; lasciato, "Chat" resta lì e il testo dice "More tools · 3 of 3 pinned"  |
| DRP-03 | Ora trascina "Calendar" nella stessa riga in alto e lascia                                                                  | La riga non si colora; "Calendar" torna fra gli altri sotto; resta "3 of 3 pinned"                             |
| DRP-04 | Trascina "Mail" dalla riga in alto alla fila di sotto                                                                       | "Mail" passa sotto e il testo dice "2 of 3 pinned"                                                             |
| DRP-05 | In "Nested zones" trascina "Email" nella sezione "Shipping"; poi trascina "City" e lascialo nello spazio fra le due sezioni | "Email" finisce sotto "Shipping". "City" non diventa una sezione: torna in "Shipping"                          |
| DRP-06 | Tieni premuto il titolo "Shipping" e portalo sopra "Contact"                                                                | Le due sezioni si scambiano e i loro campi le seguono; una sezione non entra mai dentro un'altra               |

**Da guardare:**

- Su un telefono stretto la fila sotto la riga dei tool ("Calendar", "Notes", "Tasks"…) può uscire dallo schermo a destra: segnala se un chip è tagliato.

### useDragDrop

`/drag-and-drop` · Priorità 3

**Prima di iniziare:** meglio con il telefono in orizzontale: in verticale la bacheca ha 12 colonne strettissime e le note vanno a capo.

| ID     | Azione                                                                  | Atteso                                                                                                        |
| ------ | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| UDD-01 | In "Drop anywhere on a grid" tieni premuto "Send the invites" e muovilo | Compare una griglia di quadratini grigi; un riquadro tratteggiato blu segue il dito a scatti, cella per cella |
| UDD-02 | Portalo in un posto libero (in basso a destra) e lascia                 | La nota si ferma lì, allineata alle celle; la griglia sparisce                                                |
| UDD-03 | Riprendilo e portalo sopra "Book the venue", poi lascia                 | Il riquadro tratteggiato diventa rosso; lasciando, la nota torna dov'era                                      |

**Da guardare:**

- `useDragDrop` non è usato da nessuna pagina: la bacheca usa il suo gemello `useDragState`, che legge lo stesso trascinamento. Se questa scheda è ok, il meccanismo è ok; `useDragDrop` in sé non è provabile da questa pagina.

### useDragScroll

`/drag-and-drop` · Priorità 2

**Prima di iniziare:** scorri la pagina finché il riquadro di "Scroll while dragging" (Row 1 … Row 30) è tutto sullo schermo.

| ID     | Azione                                                                 | Atteso                                                                                                 |
| ------ | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| UDS-01 | Scorri la lista con un dito, veloce, senza tenere premuto              | La lista scorre dentro il suo riquadro; nessuna riga si solleva. Torna in cima                         |
| UDS-02 | Tieni premuto "Row 2" e muovi il dito su e giù nel mezzo del riquadro  | La lista non scorre sotto il dito; la linea di inserimento segue il dito                               |
| UDS-03 | Porta "Row 2" vicino al bordo basso del riquadro e tienilo fermo lì    | La lista scorre da sola verso il basso, più veloce quanto più sei vicino al bordo; si ferma a "Row 30" |
| UDS-04 | Torna un po' su e lascia la riga quando sotto il dito c'è "Row 20"     | "Row 2" finisce lì, dove l'hai lasciata, non qualche riga più su o più giù                             |
| UDS-05 | Riprendila e portala vicino al bordo alto del riquadro                 | La lista scorre da sola verso l'alto fino a "Row 1"                                                    |
| UDS-06 | Riprendi una riga e porta il dito sotto il riquadro, fuori dalla lista | La lista scorre da sola alla velocità massima; la pagina intorno resta ferma                           |

## Layout, tema e provider

### ThemeProvider

`/theming` · Priorità 1 (CRM)

**Prima di iniziare:** il telefono in tema chiaro (Impostazioni → Display / Schermo e luminosità).

| ID     | Azione                                                                                                                               | Atteso                                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| THM-01 | Nella pagina Theming tocca "Switch scheme"                                                                                           | Tutta l'app diventa scura (pagina, barra in alto, menu); il testo dice "Showing the dark scheme."; le icone di ora e batteria in cima diventano chiare |
| THM-02 | Tocca l'icona del sole in alto a destra                                                                                              | Tutto torna chiaro insieme, senza pezzi rimasti scuri; l'icona torna la luna                                                                           |
| THM-03 | In "Colour sets" tocca "Cherry", poi apri dal menu un'altra pagina (es. Button)                                                      | La scheda "Cherry" dice "Selected"; i colori di tutta l'app diventano rossi, anche nell'altra pagina                                                   |
| THM-04 | Chiudi del tutto l'app e riaprila                                                                                                    | I colori sono ancora quelli di "Cherry"                                                                                                                |
| THM-05 | Senza toccare la luna, metti il telefono in tema scuro dalle impostazioni e torna nell'app                                           | L'app è diventata scura da sola                                                                                                                        |
| THM-06 | Apri `/device/haptics`, accendi l'interruttore in "Every control on this site" e tocca un pulsante qualsiasi; poi spegnilo e ritocca | Acceso: ogni tocco dà una piccola vibrazione; spento: niente vibrazione                                                                                |

**Da guardare:**

- Rimetti "Velvet violet" e il tema del telefono come prima, alla fine.
- Su Android la vibrazione di THM-06 segue l'impostazione di sistema "vibrazione al tocco": se è spenta, niente vibrazione anche con l'interruttore acceso.

### gradientStyle

`/components/WeekStrip` · Priorità 1 (CRM)

Non ha una pagina sua: si vede nel giorno scelto di WeekStrip (l'esempio ha "Brand gradient" acceso).

**Prima di iniziare:** —

| ID     | Azione                                                 | Atteso                                                                                                         |
| ------ | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| GRA-01 | Guarda il giorno scelto nella striscia dei giorni      | Il riquadro del giorno sfuma da un colore all'altro (viola → rosato con il tema base), non è di un colore solo |
| GRA-02 | Tocca un altro giorno (es. giovedì 5)                  | La sfumatura passa sul giorno toccato; sotto compare "10:00 · Branch visit, Riverside"                         |
| GRA-03 | In Properties spegni "Brand gradient", poi riaccendilo | Spento: il giorno è di un colore pieno, senza sfumatura; acceso: la sfumatura torna                            |
| GRA-04 | Su `/theming` scegli "Forest" e torna su WeekStrip     | La sfumatura usa i colori nuovi (verdi)                                                                        |

**Da guardare:**

- Se il telefono non sa disegnare la sfumatura, mostra solo il primo colore: GRA-01 e GRA-03 sembrano uguali. Segnalalo con il modello e la versione del sistema.

### AbsoluteCenter

`/components/AbsoluteCenter` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                        | Atteso                                                                                                                                                |
| ------ | ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| ABC-01 | Guarda la card colorata                                       | Il pulsante tondo ▶ è esattamente al centro della card; "Webinar" in alto a sinistra, "Planning a quarter · 24 min" in basso a sinistra               |
| ABC-02 | Tocca il pulsante ▶, poi toccalo ancora                       | Diventa ⏸ e poi di nuovo ▶; "Webinar" e il titolo non si spostano                                                                                     |
| ABC-03 | In Properties metti "Axis" su "Horizontal", poi su "Vertical" | "Horizontal": il pulsante è al centro in larghezza ma in alto. "Vertical": a metà altezza ma a sinistra. Può coprire "Webinar" o il titolo: è normale |

### AspectRatio

`/components/AspectRatio` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                      | Atteso                                                                                                                                             |
| ------ | ------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| ASR-01 | Guarda la card                              | In alto un riquadro grigio più largo che alto (3 a 2), con l'icona ▶ al centro; sotto "Getting started", "4:12 · 1.2k views" e il pulsante "Watch" |
| ASR-02 | Tocca "Watch"                               | L'icona diventa ⏸; si legge "Playing · 0:42 of 4:12"; il pulsante dice "Pause"                                                                     |
| ASR-03 | In Properties scrivi `1` in "Ratio (w / h)" | Il riquadro diventa quadrato (più alto di prima), l'icona resta al centro                                                                          |
| ASR-04 | Metti "Width" su "50%"                      | Il riquadro è largo metà card e resta quadrato                                                                                                     |

### Box

`/components/Box` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                            | Atteso                                                                                                                                                  |
| ------ | ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BOX-01 | Guarda l'esempio                                                  | Un riquadro con il bordo tratteggiato e gli angoli arrotondati; dentro, centrati: la nuvola, "No files yet", la frase "Drop files here…" e "Add a file" |
| BOX-02 | Tocca "Add a file" cinque volte                                   | Ogni volta compare sotto una pastiglia col nome di un file; vanno a capo su più righe; alla fine il pulsante dice "That's all the samples" ed è grigio  |
| BOX-03 | Tocca la X su una pastiglia                                       | La pastiglia sparisce, il numero scende di uno; il pulsante torna "Add a file"                                                                          |
| BOX-04 | In Properties metti "Padding" a `0` e "Border color" su "primary" | Il contenuto tocca il bordo tratteggiato; il bordo diventa del colore principale                                                                        |

**Da guardare:** con un file si legge "1 files ready" (al plurale): è il testo dell'esempio, non della libreria.

### Break

`/components/Break` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                        | Atteso                                                                                                                                 |
| ------ | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| BRK-01 | Guarda la card grigia                                                         | La striscia colorata "New in version 2.4" arriva fino al bordo sinistro, destro e in alto della card; il testo sotto ha il suo margine |
| BRK-02 | In Properties metti "Inline (both sides)" su "None" e "Block start" su "None" | La striscia si stacca dai bordi: ha lo stesso margine del testo e uno spazio sopra                                                     |
| BRK-03 | Metti "Inline start" su "m"                                                   | La striscia torna a toccare solo il bordo sinistro; a destra resta il margine                                                          |

### Center

`/components/Center` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                   | Atteso                                                                                               |
| ------ | ---------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| CEN-01 | Guarda il riquadro grigio                | Nuvola barrata, "You're offline" e "Try again" uno sotto l'altro, centrati in larghezza e in altezza |
| CEN-02 | Tocca "Try again", poi "Cancel"          | Compare la rotellina, "Syncing notes" e "Cancel", sempre al centro; con "Cancel" torna come prima    |
| CEN-03 | In Properties metti "Direction" su "Row" | Icona, testo e pulsante sono in fila, centrati nel riquadro; niente tagliato ai lati                 |

**Da guardare:** in "Row" su un telefono stretto il pulsante può stringersi o andare a capo: va bene, purché niente esca dal riquadro.

### Grid

`/components/Grid` · Priorità 3

**Prima di iniziare:** il telefono in verticale.

| ID     | Azione                                                      | Atteso                                                                                                                   |
| ------ | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| GRD-01 | Guarda l'esempio                                            | In cima la striscia "Free shipping on orders over €50" a tutta larghezza; sotto sei prodotti, una card per riga          |
| GRD-02 | Tocca il filtro "Audio", poi toccalo ancora                 | Restano solo "Studio headphones" e "Desk speaker" (la striscia resta); al secondo tocco tornano tutti e sei              |
| GRD-03 | Tocca "Add to cart" su "Wireless mouse", poi toccalo ancora | Il pulsante diventa "In cart" con la spunta e in alto si legge "1 in cart"; al secondo tocco "Add to cart" e "0 in cart" |
| GRD-04 | Tocca "720" sopra l'esempio, poi "Full"                     | "720": due card per riga, la striscia sempre a tutta larghezza. "Full": di nuovo una per riga                            |
| GRD-05 | In Properties metti "Auto size" su "Span 4"                 | Tre card per riga anche sul telefono; i testi vanno a capo ma niente esce dalla card                                     |
| GRD-06 | Metti "Spacing" su "xl"                                     | Lo spazio tra le card, in orizzontale e in verticale, diventa più grande                                                 |

**Da guardare:** in orizzontale, con "Full", le card per riga diventano due o tre secondo la larghezza del telefono: è voluto.

### GridLayout · GridCells · GridResizeHandles

`/components/GridLayout` · Priorità 3

GridCells e GridResizeHandles non hanno una pagina loro: sono le celle e le maniglie della modalità di modifica,
provate nella sezione [Editor di layout](#editor-di-layout).

**Prima di iniziare:** il telefono in verticale.

| ID     | Azione                      | Atteso                                                                                                                                                 |
| ------ | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| GLY-01 | Guarda l'esempio            | Sotto "Ada Lovelace" quattro riquadri uno sotto l'altro, a tutta larghezza: "Tax code…", "Last contact…", "No call yet today." con "Call now", "Notes" |
| GLY-02 | Tocca "Call now" due volte  | Il testo diventa "1 call today." e poi "2 calls today."                                                                                                |
| GLY-03 | Tocca "720" sopra l'esempio | Due colonne: i dati a sinistra; "Last contact" e la chiamata a destra, una sopra l'altra; "Notes" sotto, a tutta larghezza, con uno spazio vuoto sopra |

**Da guardare:** qui niente si trascina o si ridimensiona. Le prove vere su telefono (spostare, ridimensionare, scorrere mentre trascini) sono nella sezione [Editor di layout](#editor-di-layout).

### Stack · HStack · VStack

`/components/Stack` · Priorità 3

HStack e VStack non hanno una pagina loro: sono le righe e le colonne dentro questo esempio.

**Prima di iniziare:** —

| ID     | Azione                          | Atteso                                                                                                                                                                                    |
| ------ | ------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| STK-01 | Guarda l'esempio                | Dall'alto: Mara Quinn con la foto, una linea sottile, i tre numeri "Projects 24", "Followers 1,284", "Rating 4.9" separati da linee verticali, una linea, i pulsanti "Follow" e "Message" |
| STK-02 | Tocca "Follow"                  | Il pulsante dice "Following"; "Followers" diventa "1,285"; compare la frase "New projects from Mara…" con una linea sopra e una sotto                                                     |
| STK-03 | Tocca "Following"               | La frase sparisce e resta una sola linea tra i numeri e i pulsanti, non due attaccate                                                                                                     |
| STK-04 | In Properties spegni "Dividers" | Le linee orizzontali spariscono; le linee verticali tra i tre numeri restano                                                                                                              |
| STK-05 | Accendi "Reverse"               | L'ordine si capovolge: i pulsanti in cima, Mara Quinn in fondo                                                                                                                            |
| STK-06 | Metti "Spacing" su "xl"         | Più spazio tra un blocco e l'altro                                                                                                                                                        |

### Spacer

`/components/Spacer` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                         | Atteso                                                                                                                            |
| ------ | ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| SPC-01 | Guarda la card                                 | Mara Quinn a sinistra, "Follow" attaccato al bordo destro, spazio vuoto in mezzo                                                  |
| SPC-02 | Tocca "Follow"                                 | Diventa "Following" e resta sul bordo destro                                                                                      |
| SPC-03 | In Properties metti "Size" su "s", poi su "xl" | "s": il pulsante si avvicina al nome, con un piccolo spazio. "xl": lo spazio è più largo, ma il pulsante non va più fino al bordo |

### Visible

`/components/Visible` · Priorità 3

**Prima di iniziare:** il telefono in verticale; sopra l'esempio scelto "Full".

| ID     | Azione                                                                        | Atteso                                                                                                                                              |
| ------ | ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| VIS-01 | Guarda l'esempio                                                              | La pastiglia accanto a "Storage" dice "compact"; "Used 38.2 GB" sopra "Free 61.8 GB"; sotto solo il pulsante di testo "Upgrade to 1 TB", senza card |
| VIS-02 | Gira il telefono in orizzontale, poi di nuovo in verticale                    | In orizzontale: "medium" o "expanded", "Used" e "Free" affiancati, compare la card "Need more room?". In verticale torna come in VIS-01             |
| VIS-03 | In Properties metti "Above (from this size class up)" su "Off"                | La card "Need more room?" compare anche in verticale                                                                                                |
| VIS-04 | Spegni "When"                                                                 | Resta solo il pulsante di testo "Upgrade to 1 TB", anche girando il telefono                                                                        |
| VIS-05 | Riaccendi "When" e metti "Only" su "compact"; gira il telefono in orizzontale | In verticale c'è la card; in orizzontale torna solo il pulsante di testo                                                                            |

### AlertProvider · AlertProviderWrapper · ToastProvider · ViewportProvider · LinkProvider

`/components/Toast` e `/components/Visible` · Priorità 2

Non hanno una pagina loro. ToastProvider si vede nell'esempio di Toast, che ne ha uno suo; ViewportProvider è il
selettore "360 / 720 / Full" sopra ogni esempio. LinkProvider il playground non lo monta: si vede nell'app che lo usa,
nelle voci di NavBar e NavigationRail con `href`.

**Prima di iniziare:** —

| ID     | Azione                                               | Atteso                                                                                                                                                                                  |
| ------ | ---------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PRV-01 | Su `/components/Toast` tocca "Raise three"           | Compaiono tre avvisi impilati: "Syncing 3 drafts", "Draft 1 synced", "Draft 2 has no title"; escono uno alla volta, "Draft 1…" per primo (circa 4 s), "Syncing…" per ultimo (circa 6 s) |
| PRV-02 | Tocca "Raise three" due volte di fila, veloce        | Sullo schermo mai più di tre avvisi insieme; quando uno esce entra il successivo, finché non sono passati tutti e sei                                                                   |
| PRV-03 | Tocca "Delete draft" e poi "Undo" sull'avviso        | Il testo passa a "2 drafts" e torna a "3 drafts in this folder."; l'avviso sparisce                                                                                                     |
| PRV-04 | Su `/components/Visible` tocca "720" sopra l'esempio | Il riquadro resta largo quanto lo schermo, ma la pastiglia dice "medium", "Used" e "Free" sono affiancati e compare la card "Need more room?"                                           |
| PRV-05 | Tocca "360", poi "Full"                              | "360": "compact" e solo il pulsante di testo. "Full": la pastiglia segue la larghezza vera del telefono ("compact" in verticale)                                                        |

**Da guardare:**

- AlertProvider e AlertProviderWrapper: non provabili da questa app. Nessuna pagina chiama `Alert()`, e su iPhone e Android `Alert()` usa la finestra di sistema, senza il provider; AlertProviderWrapper non fa più niente (è deprecato).
- Un avviso sopra un dialogo o un pannello aperto non è provabile da queste pagine. Noto (30/10): su iPhone con VoiceOver un avviso sopra un dialogo viene letto, ma il suo pulsante non si raggiunge finché il dialogo è aperto.

### Page

`/components/Page` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                       | Atteso                                                                                                                                            |
| ------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| PGE-01 | Guarda il riquadro con la pagina "Customers"                 | In cima la scritta piccola "Contacts", il titolo "Customers" e il pulsante "New" a destra; sotto l'elenco dei clienti, con i margini della pagina |
| PGE-02 | Scorri l'elenco dentro il riquadro                           | Scorre solo il contenuto del riquadro, fino a "Kenji Mori", senza che si muova la pagina del sito                                                 |
| PGE-03 | In Properties spegni "Scroll"                                | L'elenco non scorre più dentro il riquadro: le righe che non entrano restano tagliate in basso                                                    |
| PGE-04 | Riaccendi "Scroll" e cambia "Padding" (prima "xs", poi "xl") | Il margine intorno al contenuto è piccolo con "xs" e grande con "xl"; il titolo e l'elenco si spostano con lui                                    |

**Da guardare:**

- Un elenco che scorre con il dito partendo da una riga non deve aprire la riga.

### PageHeader

`/components/PageHeader` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                      | Atteso                                                                                                                                                                       |
| ------ | ----------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PHD-01 | Guarda l'intestazione "Mario Rossi"                         | Su una scheda in rilievo: la freccia con "Back", la scritta piccola "Customer", il titolo "Mario Rossi" con il suo cerchio e la pillola "Active", i pulsanti "Call" e "Edit" |
| PHD-02 | Tocca "Edit", poi "Call"                                    | Ogni pulsante risponde al tocco con l'effetto di pressione; il titolo e la scheda non si spostano                                                                            |
| PHD-03 | Tocca "Practices", poi "Appointments"                       | La scelta toccata prende il fondo colorato e le altre restano con il solo contorno                                                                                           |
| PHD-04 | Tocca la freccia "Back"                                     | La scelta attiva torna su "Details"                                                                                                                                          |
| PHD-05 | In Properties spegni "Hero"                                 | La scheda in rilievo sparisce: l'intestazione è piatta, con gli stessi contenuti                                                                                             |
| PHD-06 | Cambia "Title" con un nome lungo, di quaranta lettere o più | Il titolo va a capo o finisce con "…": non copre i pulsanti e non esce dallo schermo                                                                                         |

**Da guardare:**

- Su un telefono stretto i pulsanti vanno sotto il titolo e non fuori dallo schermo.

### PageTransition

`/components/PageTransition` · Priorità 3

**Prima di iniziare:** il telefono con le animazioni attive (Android: Impostazioni → Accessibilità → Rimuovi animazioni spento; iPhone: Riduci movimento spento).

| ID     | Azione                                                                          | Atteso                                                                                                             |
| ------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| PTR-01 | Guarda il riquadro: è aperta "Customers" con "Active 1,284"                     | Il titolo e il numero sono nel riquadro, fermi                                                                     |
| PTR-02 | Tocca "Practices"                                                               | Il contenuto cambia in "Practices", "Open 312", comparendo piano piano e salendo un poco, in meno di mezzo secondo |
| PTR-03 | Tocca "Campaigns", poi di nuovo "Campaigns"                                     | La prima volta il contenuto cambia con lo stesso movimento; la seconda non si muove nulla                          |
| PTR-04 | Attiva "Rimuovi animazioni" / "Riduci movimento", torna qui e tocca "Customers" | Il contenuto cambia subito, senza dissolvenza né spostamento                                                       |

**Da guardare:**

- Toccare i pulsanti uno dopo l'altro in fretta non deve lasciare il contenuto a metà trasparente.
- Rimetti le animazioni come erano, alla fine.

## Grafici, PDF e pivot

### BarChart

`/charts` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                              | Atteso                                                                                                      |
| ------ | ------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| BAR-01 | In "Calls by month" tocca le barre di "Mar"                         | Compare una nuvoletta con Answered 134 e Missed 22; sotto il grafico "Selected: Mar"                        |
| BAR-02 | Tocca di nuovo le barre di "Mar"                                    | La nuvoletta sparisce; sotto torna "Tap or hover a month."                                                  |
| BAR-03 | Tocca "Missed" nella legenda, poi toccalo ancora                    | Prima volta: "Missed" è barrato e le sue barre spariscono; seconda: tornano                                 |
| BAR-04 | Accendi "Stacked" e "Horizontal", poi tocca la barra di "Dec"       | Le barre sono orizzontali, una sopra l'altra per mese; sotto compare "Selected: Dec"                        |
| BAR-05 | Tocca "loading", poi "empty", poi "data"                            | "loading": un riquadro grigio al posto del grafico; "empty": la scritta "No data"; "data": il grafico torna |
| BAR-06 | In "Thousands of points" tocca "10000 points", poi tocca il grafico | Il grafico si disegna in pochi secondi; al tocco una nuvoletta mostra il valore di un punto                 |

**Da guardare:**

- Scorrere la pagina partendo con il dito sul grafico deve far scorrere la pagina, non scegliere un mese.
- Sui telefoni lenti, "10000 points" senza "Dense mode" può impiegare molto o bloccare la pagina: annota quanto.

### DonutChart

`/charts` · Priorità 1 (CRM)

**Prima di iniziare:** —

| ID     | Azione                                                         | Atteso                                                                                               |
| ------ | -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| DON-01 | In "Calls by outcome" tocca la fetta di "Missed"               | Al centro, al posto di "174 calls", compaiono "30" e "Missed" nel colore della fetta                 |
| DON-02 | Tocca di nuovo la stessa fetta                                 | Al centro torna "174" con "calls"                                                                    |
| DON-03 | Tocca "Answered" nella legenda                                 | "Answered" è barrato, la sua fetta sparisce e al centro c'è "54"                                     |
| DON-04 | Riattiva "Answered", accendi "Pie (no hole)" e tocca una fetta | Il grafico diventa una torta piena; sulla fetta compare una nuvoletta con nome, valore e percentuale |
| DON-05 | Accendi "Percent on slices"                                    | Accanto alle fette compaiono le percentuali                                                          |
| DON-06 | In "A gauge: 72 of 100" tocca "Less", poi "More" tre volte     | Il centro dice 54%, poi 72%, 90%, 100%; l'anello si accorcia e si allunga e non va oltre il 100%     |

**Da guardare:**

- Su una fetta piccola ("Dropped", 1) il tocco può prendere la fetta vicina: segnala se succede sempre.

### PivotGrid

`/pivot` · Priorità 1 (CRM)

**Prima di iniziare:** per PVT-08, un'app che apra i file .xlsx (Excel o Fogli Google) se vuoi controllare il file.

| ID     | Azione                                                                         | Atteso                                                                                                               |
| ------ | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| PVT-01 | Scorri la tabella verso il basso con un dito                                   | Le righe scorrono; la riga dei titoli in alto resta ferma; la pagina intorno non si muove                            |
| PVT-02 | Scorri la tabella verso sinistra                                               | I numeri scorrono; la colonna con le frecce e i nomi ("Northgate", "Harbour"…) resta ferma                           |
| PVT-03 | Tocca la freccia accanto a "Harbour"                                           | Le quattro categorie sotto Harbour spariscono e la freccia gira; ritoccandola tornano                                |
| PVT-04 | Chiudi "Harbour", poi tocca il pulsante "Reset" (la freccia circolare in alto) | "Harbour" si riapre con le sue categorie                                                                             |
| PVT-05 | Sotto la tabella tocca "Italiano", poi "English"                               | Con "Italiano" i numeri grandi usano il punto per le migliaia (es. 1.234); con "English" la virgola (1,234)          |
| PVT-06 | Tocca "Fullscreen" (il quadrato con le frecce in alto) e scorri nei due sensi  | La tabella riempie lo schermo e scorre come prima; il pulsante diventa "Exit Fullscreen" e la richiude               |
| PVT-07 | Riapri a schermo intero e usa il gesto o il tasto indietro (solo Android)      | Lo schermo intero si chiude; resti sulla pagina Pivot                                                                |
| PVT-08 | Tocca "Export to Excel" (l'icona verde di Excel)                               | Si apre la condivisione del telefono con "pivot-sample.xlsx"; aperto in Excel ha le stesse righe e gli stessi numeri |

**Da guardare:**

- Su un telefono lento, scorrendo veloce le celle possono apparire vuote per un attimo: devono riempirsi appena ti fermi.
- Un tocco su una freccia mentre scorri non deve chiudere il gruppo.

### PdfViewer

`/pdf` · Priorità 1 (CRM)

**Prima di iniziare:** chiedi ad Alice gli indirizzi dei due file di prova, un PDF protetto da password e un PDF di 300 pagine (per PDF-07 e PDF-08); il telefono deve poterli raggiungere.

| ID     | Azione                                                                                              | Atteso                                                                                                                                                 |
| ------ | --------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| PDF-01 | Scorri in verticale dentro il visualizzatore                                                        | Passano le pagine "Glowup PDF sample", "Second page", "Third page"; il numero in alto va da 1 a 3 di "/ 3"; la pagina dell'app intorno resta ferma     |
| PDF-02 | Allarga due dita su una pagina, poi stringile; poi tocca "Fit to width" (le due frecce orizzontali) | La pagina si ingrandisce fino al 300%; dopo il gesto la scritta rossa piccola si legge nitida; stringendo rimpicciolisce; "Fit to width" torna al 100% |
| PDF-03 | Tocca il numero di pagina in alto, scrivi 3 e conferma                                              | Il visualizzatore salta a "Third page"                                                                                                                 |
| PDF-04 | Tocca la lente, scrivi "hello" e conferma, poi tocca la freccia giù dei risultati                   | Compare "1 / 2" e la parola è evidenziata a pagina 1; con la freccia "2 / 2" a pagina 2                                                                |
| PDF-05 | Tocca la stampante                                                                                  | Si apre la finestra di stampa del telefono con le 3 pagine; chiudendola senza stampare non compare nessun errore                                       |
| PDF-06 | Tocca "Save" (la freccia in giù)                                                                    | Android: compare "Saved to Downloads" e "sample.pdf" è nei Download. iPhone: si apre la condivisione con "sample.pdf"                                  |
| PDF-07 | Scrivi l'indirizzo del PDF con password in "Address of a PDF" e tocca "Open the address"            | Compare "The document could not be shown" con "This PDF is protected by a password."; l'app non si blocca; "Back to the sample" riporta il campione    |
| PDF-08 | Apri allo stesso modo il PDF di 300 pagine, poi scrivi 300 nel numero di pagina                     | In pochi secondi compare "/ 300"; salta all'ultima pagina e la disegna                                                                                 |

**Da guardare:**

- La lente manca su Android 11–14 se il telefono non ha l'estensione SDK 13 (previsto, PDF-04 non si fa); su Android 15 e più recenti e su iPhone deve esserci e funzionare.
- Su iPhone lo zoom con due dita non è mai stato provato; su Android il secondo dito deve ingrandire, non far scorrere di lato.

### LineChart

`/charts` · Priorità 2

**Prima di iniziare:** in "Live" tocca "lines" e "data"; lascia acceso solo "Target line" (com'è all'apertura della pagina): spegni "Smooth", "Table" e "Three months only" se sono rimasti accesi dalle prove di BarChart.

| ID     | Azione                                                                                                      | Atteso                                                                                                                                                                                                                                           |
| ------ | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| LIN-01 | Tocca il grafico sopra "Mar"                                                                                | Due linee (Answered e Missed) con un pallino per mese. Al tocco: una linea verticale grigia su Mar, i due pallini di Mar diventano più grandi e compare una nuvoletta "Mar" con "Answered: 134" e "Missed: 22"; sotto il grafico "Selected: Mar" |
| LIN-02 | Tocca di nuovo sopra "Mar", poi tocca sopra "Dec", tutto a destra                                           | Prima: nuvoletta e linea verticale spariscono, sotto torna "Tap or hover a month.". Poi: la nuvoletta "Dec" ("Answered: 117", "Missed: 33") è tutta dentro il grafico, non tagliata a destra                                                     |
| LIN-03 | Accendi "Smooth", poi spegni "Target line"                                                                  | Le linee diventano curve morbide e passano ancora per i pallini; spenta "Target line", sparisce la linea tratteggiata con "150"                                                                                                                  |
| LIN-04 | Tocca "Answered" nella legenda; poi tocca anche "Missed"; poi riaccendi tutti e due                         | Senza Answered resta solo la linea Missed e i numeri a sinistra si accorciano (in alto circa 40–50 invece di 150). Senza tutte e due il grafico dice "No data" ma la legenda resta sotto; riaccese, le linee tornano                             |
| LIN-05 | Gira il telefono in orizzontale, guarda i mesi sotto l'asse, poi torna in verticale                         | Il grafico si ridisegna a tutta la nuova larghezza. In orizzontale ci sono tutti e 12 i mesi; in verticale possono essercene uno sì e uno no. Mai due nomi sovrapposti, niente fuori dal riquadro                                                |
| LIN-06 | In "Thousands of points" tocca "many lines", poi "10000 points" ("Dense mode" acceso), poi tocca il grafico | In pochi secondi due linee con una fascia chiara attorno; al tocco una nuvoletta con il numero del punto (es. "5123") e i valori "Value" e "Other"                                                                                               |

**Da guardare:**

- Scorrere la pagina partendo con il dito sul grafico deve far scorrere la pagina, non scegliere un mese.
- "10000 points" con "Dense mode" spento è molto lento su un telefono economico: annota quanto ci mette, non è un passo.

### AreaChart

`/charts` · Priorità 2

**Prima di iniziare:** in "Live" tocca "area" e "data"; spegni "Table" e "Three months only" se accesi.

| ID     | Azione                                    | Atteso                                                                                                                                         |
| ------ | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| ARE-01 | Guarda il grafico                         | Sotto ogni linea l'area è colorata in trasparenza fino all'asse in basso; la linea di Missed si vede anche dove passa sotto l'area di Answered |
| ARE-02 | Tocca sopra "Jul"                         | Linea verticale su Jul e nuvoletta "Jul" con "Answered: 90" e "Missed: 44"; sotto "Selected: Jul"                                              |
| ARE-03 | Accendi "Smooth"                          | I bordi delle aree diventano curvi; le aree arrivano ancora fino in fondo e non escono sopra il grafico                                        |
| ARE-04 | Accendi "Three months only", poi spegnilo | Restano solo Jan, Feb e Mar, con l'area che va da un bordo all'altro del riquadro; spento, tornano i 12 mesi                                   |
| ARE-05 | Tocca "loading", poi "empty", poi "data"  | "loading": un riquadro grigio al posto del grafico; "empty": la scritta "No data"; "data": il grafico torna                                    |

### PieChart

`/charts` · Priorità 2

**Prima di iniziare:** in "Parts of a whole" accendi "Pie (no hole)"; spegni "Percent on slices" e "Table" se accesi.

| ID     | Azione                                                     | Atteso                                                                                                                                                                                                                    |
| ------ | ---------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PIE-01 | Guarda "Calls by outcome"                                  | Una torta piena, senza buco e senza niente scritto al centro; sotto la legenda Answered, Missed, Busy, Voicemail, Dropped con gli stessi colori delle fette                                                               |
| PIE-02 | Tocca la fetta di "Busy" (il colore lo vedi nella legenda) | Compare una nuvoletta "Busy" con "14 (8%)"                                                                                                                                                                                |
| PIE-03 | Tocca di nuovo la stessa fetta                             | La nuvoletta sparisce                                                                                                                                                                                                     |
| PIE-04 | Accendi "Percent on slices"                                | Sulla fetta grande "69%"; le fette troppo piccole per il numero (Voicemail, Dropped) lo hanno fuori dalla torta, con una lineetta; la torta si rimpicciolisce un po' per fare posto; nessun numero sovrapposto o tagliato |
| PIE-05 | Tocca "Answered" nella legenda, poi riattivalo             | La torta si ridisegna con le altre quattro fette e "Missed" dice "56%" (30 su 54); riattivato, torna "69%" su Answered                                                                                                    |
| PIE-06 | Gira il telefono in orizzontale                            | "Calls by outcome" e "A gauge: 72 of 100" stanno uno accanto all'altro; la torta resta rotonda, non schiacciata                                                                                                           |

**Da guardare:**

- La fetta "Dropped" (1 su 174) è sottilissima: il tocco può prendere la fetta vicina, come per DON.

### Sparkline

`/charts` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                   | Atteso                                                                                                                                                                                             |
| ------ | ---------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SPK-01 | Scorri in fondo a "Parts of a whole" e guarda i riquadri "Answered" e "Missed"           | In ognuno una linea sottile con un'area chiara sotto, senza assi né numeri, e un pallino sull'ultimo valore a destra. In "Answered" il punto più basso è a circa due terzi e il più alto poco dopo |
| SPK-02 | Tocca una sparkline, poi parti da lì con il dito e scorri in su                          | Al tocco non succede niente (nessuna nuvoletta); lo scorrimento muove la pagina                                                                                                                    |
| SPK-03 | Gira il telefono in orizzontale e poi di nuovo in verticale                              | In verticale i due riquadri sono uno sotto l'altro, in orizzontale affiancati; la linea va sempre da un bordo all'altro e il pallino finale non è tagliato                                         |
| SPK-04 | Con TalkBack o VoiceOver acceso tocca la sparkline di "Answered", poi quella di "Missed" | Legge "Trend of 12 values: first 120, lowest 76, highest 149, last 117." e "…first 30, lowest 15, highest 44, last 33.", come immagine                                                             |

### StackedBar

`/charts` · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                                                    | Atteso                                                                                                                                        |
| ------ | ------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| SBR-01 | Guarda "Outcome share, in one bar"                                        | Una barra con gli angoli arrotondati, divisa in 5 pezzi con i colori della legenda sotto; il primo (Answered) prende circa due terzi          |
| SBR-02 | Tocca il pezzo di "Answered"                                              | Gli altri pezzi sbiadiscono; sopra la barra una nuvoletta "Answered" con "120 (69%)", intera e leggibile (può coprire il titolo del riquadro) |
| SBR-03 | Tocca di nuovo lo stesso pezzo                                            | La nuvoletta sparisce e tutti i pezzi tornano a colori pieni                                                                                  |
| SBR-04 | Tocca "Missed" nella legenda, poi tocca il pezzo di "Answered"            | "Missed" è barrato e il suo pezzo sparisce; gli altri riempiono tutta la barra; la nuvoletta dice "120 (83%)"                                 |
| SBR-05 | Riattiva "Missed" e tocca il pezzo di "Voicemail" (stretto, verso destra) | Nuvoletta "Voicemail" con "9 (5%)"; vicino al bordo destro resta tutta dentro lo schermo                                                      |

**Da guardare:**

- "Dropped" (1 su 174) è largo un paio di pixel: non si riesce a toccare. Segnalalo solo se il tocco su "Voicemail" apre "Dropped".

### Chart

`/charts` (indiretto) · Priorità 3

**Prima di iniziare:** —

| ID     | Azione                                             | Atteso                                                                                                   |
| ------ | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| CHT-01 | Nessuna azione: guarda gli esiti di BAR, LIN e ARE | CHT-01 è ok se quelle tre schede sono ok (sono i grafici che `Chart` disegna per "bar", "line" e "area") |
| CHT-02 | Nessuna azione: guarda gli esiti di DON, PIE e SBR | CHT-02 è ok se quelle tre schede sono ok ("donut", "pie" e "stacked")                                    |

**Da guardare:**

- `Chart` non disegna niente di suo: sceglie uno degli altri grafici in base al tipo, e nessuna pagina dell'app lo usa
  direttamente. Il cambio di tipo con lo stesso `Chart` non è provabile da questa pagina (vedi le note per Alice).

### ChartLegend

`/charts` · Priorità 2

**Prima di iniziare:** in "Live" tocca "bars" e "data".

| ID     | Azione                                                                        | Atteso                                                                                                                                                   |
| ------ | ----------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CLG-01 | Tocca "Answered" nella legenda sotto "Calls by month"                         | Il quadratino di Answered diventa vuoto (solo il bordo), la parola è grigia e barrata; le barre di Answered spariscono; Missed tiene il suo colore       |
| CLG-02 | Tocca anche "Missed", poi riaccendi tutti e due                               | Al posto del grafico "No data", ma la legenda resta sotto con le due voci barrate; riaccese, le barre tornano                                            |
| CLG-03 | Tocca il quadratino colorato di "Missed" invece della parola, due volte       | Si spegne e si riaccende come toccando la parola                                                                                                         |
| CLG-04 | Scorri a "Sprint points by team" e guarda la legenda; poi gira in orizzontale | In verticale le cinque voci (Planned, Committed, Done, In review, Blocked) vanno a capo su due righe, niente tagliato; in orizzontale stanno su una riga |
| CLG-05 | Con TalkBack o VoiceOver acceso tocca "Answered", poi doppio tocco            | Dice "Answered", che è una casella di controllo, e che è spuntata; dopo il doppio tocco dice "non spuntata" e le barre di Answered spariscono            |

### ChartTable

`/charts` · Priorità 2

**Prima di iniziare:** in "Live" tocca "bars" e "data" e accendi "Table".

| ID     | Azione                                                                                        | Atteso                                                                                                                                                                                                                                         |
| ------ | --------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CTB-01 | Guarda sotto la legenda di "Calls by month"                                                   | Una tabella con i titoli "Answered" e "Missed" e 12 righe, da "Jan 120 30" a "Dec 117 33"; i numeri allineati a destra                                                                                                                         |
| CTB-02 | Tocca la riga "May", poi toccala ancora                                                       | Prima: la riga diventa grigia, nel grafico compare la nuvoletta di May (Answered 142, Missed 18), sotto "Selected: May". Seconda: riga e nuvoletta tornano normali                                                                             |
| CTB-03 | Tocca "Missed" nella legenda, poi riattivalo                                                  | La colonna "Missed" sparisce dalla tabella e torna quando lo riattivi                                                                                                                                                                          |
| CTB-04 | In "Parts of a whole" spegni "Pie (no hole)", accendi "Table" e tocca la riga "Busy"          | Tabella con un pallino colorato per riga e le colonne "Value" e "Share": Answered 120 69%, Missed 30 17%, Busy 14 8%, Voicemail 9 5%, Dropped 1 1%. Toccando "Busy" la riga diventa grigia e al centro della ciambella compaiono "14" e "Busy" |
| CTB-05 | Scorri a "Sprint points by team" e guarda la tabella, prima in verticale e poi in orizzontale | Colonne Planned, Committed, Done, In review, Blocked, Target, Status. In verticale i testi lunghi sono accorciati con "…", niente si sovrappone; in orizzontale si legge "Commitment met" sulla riga di "Backend"                              |
| CTB-06 | Con TalkBack o VoiceOver acceso tocca la riga "May" della prima tabella                       | Legge tutta la riga in una volta: "May, Answered 142, Missed 18", come pulsante                                                                                                                                                                |

## Device

Serve la build installata come in [`android.md`](android.md) o [`README.md`](README.md), non Expo Go. Le pagine non
chiedono permessi da sole: aspettano il pulsante. Su iPhone, rimettere un permesso a "mai chiesto" quasi sempre vuol dire
reinstallare l'app: conviene fare tutte le schede con permessi in una sola volta, subito dopo un'installazione pulita.

Si apre dal menu ☰ → **Device**, poi la voce con il titolo della scheda. Le pagine non chiedono permessi da sole: il
sistema chiede solo quando tocchi il pulsante indicato. Tutte vanno provate su un'app installata (development o release
build), non in Expo Go.

### Device info

`/device/info` · Priorità 1

**Prima di iniziare:** —

| ID     | Azione                                                                                              | Atteso                                                                                                                                    |
| ------ | --------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| INF-01 | Apri la pagina                                                                                      | Accanto a "Hardware" c'è il bollino verde "Real device"                                                                                   |
| INF-02 | Confronta "Model", "Brand" e "Manufacturer" con Impostazioni → Info telefono (iOS: Generali → Info) | Il modello è quello del telefono (es. "iPhone 13", "Blade A51"); "Type" dice "phone" (su un tablet "tablet")                              |
| INF-03 | Confronta "Platform", "OS" e "OS version" con la versione del sistema                               | "Platform" è "ios" o "android"; "OS version" è la stessa che mostrano le Impostazioni                                                     |
| INF-04 | Guarda il gruppo "App"                                                                              | "Name" è "Glowup", "Version" è "1.0.0", "Identifier" e "Build" hanno un valore (es. `dev.glowup.playground.ci`), non la scritta "Expo Go" |
| INF-05 | Scorri tutta la lista                                                                               | Nessun valore è un trattino "—": su un telefono ogni campo ha una risposta                                                                |

### Location

`/device/location` · Priorità 1

**Prima di iniziare:** posizione del telefono accesa; vicino a una finestra o all'aperto. Permesso mai chiesto: app
appena installata, oppure Android: Impostazioni → App → Glowup → Autorizzazioni → Posizione → "Chiedi ogni volta"; iOS:
Impostazioni → Glowup → Posizione → "Chiedi la prossima volta".

| ID     | Azione                                                                                                                                                                                         | Atteso                                                                                                                                                                                                               |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| LOC-01 | Guarda la sezione "Permission", poi tocca "Use my location"                                                                                                                                    | Prima del tocco il bollino dice "Not asked" e "Locate me" è grigio. Dopo il tocco il telefono chiede il permesso della posizione                                                                                     |
| LOC-02 | Rifiuta ("Non consentire")                                                                                                                                                                     | Il bollino diventa rosso "Denied"; "Locate me", "Follow my position" e "Start the compass" restano spenti; l'app non si chiude. iOS: al posto del pulsante compare "Open settings". Android: resta "Use my location" |
| LOC-03 | Solo Android: tocca di nuovo "Use my location" e rifiuta ancora                                                                                                                                | Al secondo rifiuto il pulsante diventa "Open settings" (Android non chiede più)                                                                                                                                      |
| LOC-04 | Tocca "Open settings", consenti la posizione solo mentre l'app è in uso **con la posizione approssimativa** (Android 12+: "Approssimativa"; iOS: "Posizione esatta" spenta), poi torna all'app | Si apre la pagina delle impostazioni di Glowup. Tornando, senza toccare niente, il bollino è verde "Granted" e accanto c'è "Approximate"                                                                             |
| LOC-05 | Tocca "Locate me"                                                                                                                                                                              | Entro 15 secondi compaiono "Latitude", "Longitude", "Accuracy" (un raggio grande, centinaia o migliaia di metri), "Taken at" con l'ora di adesso                                                                     |
| LOC-06 | Rimetti la posizione precisa nelle impostazioni, torna, scegli "High" e tocca "Locate me"                                                                                                      | Il bollino diventa "Precise"; "Accuracy" scende a pochi metri o decine di metri; le coordinate coincidono con quelle di Google Maps / Mappe (prime 3 cifre dopo la virgola)                                          |
| LOC-07 | Accendi "Follow my position" e cammina per 20–30 metri; poi tocca "Start the compass" e gira su te stesso                                                                                      | Le coordinate si aggiornano da sole mentre cammini. La bussola mostra gradi e lettera (N, NE, E…) e la freccia si gira; rivolto a nord legge circa 0° N. "Stop the compass" la ferma                                 |
| LOC-08 | Tocca "Find" (indirizzo già scritto: "Piazza Venezia, Roma"), poi "What is here?"; infine spegni la posizione dalla tendina rapida e tocca "Locate me"                                         | "Find" dà circa 41.89, 12.48. "What is here?" mostra l'indirizzo di dove sei. Con la posizione spenta compare in rosso "Location is switched off for the whole device…" e l'app non si chiude                        |

**Da guardare:**

- "Solo questa volta" (Android) e "Consenti una volta" (iOS): chiusa l'app per un po', il permesso torna "Not asked".
  Va bene così, ma la pagina deve dirlo da sola al ritorno, senza riavviare.
- "True north" dice "Needs a location fix first" finché non c'è una posizione: su Android deve diventare un numero dopo
  un "Locate me". Non verificato finora su un telefono.
- "What is here?" senza rete: deve comparire un testo rosso ("No answer: offline…"), non un blocco.
- **Il Wi-Fi dell'ufficio blocca "Find" e "What is here?"** (9/11: "No answer: offline…" sul Wi-Fi, risposte giuste con
  l'hotspot di un telefono). Per LOC-08 usa i dati del telefono o un hotspot.
- **Telefoni senza bussola** (il ZTE Blade A51 non ha il magnetometro): oggi "Start the compass" resta su "Waiting for
  the first reading" per sempre. È un difetto della libreria da correggere: deve dire che la bussola non c'è.
- Al chiuso, con la modalità aereo o senza Wi-Fi, un telefono che non ha mai avuto una posizione può non trovarla in 15
  secondi ("No fix within 15 seconds", che è il comportamento giusto). Prima di LOC-05: Wi-Fi acceso, e se serve
  Google Maps aperto finché compare il pallino blu.

### Camera

`/device/camera` · Priorità 1

**Prima di iniziare:** permesso della fotocamera e del microfono mai chiesti (app appena installata; oppure Android:
Impostazioni → App → Glowup → Autorizzazioni → Fotocamera e Microfono → "Chiedi ogni volta"; iOS: reinstallare l'app).
Un codice QR a portata di mano, per esempio sullo schermo di un computer.

| ID     | Azione                                                                                                      | Atteso                                                                                                                                                                            |
| ------ | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CAM-01 | Tocca "Allow the camera" nella sezione "Permission"                                                         | Il telefono chiede il permesso della fotocamera                                                                                                                                   |
| CAM-02 | Rifiuta                                                                                                     | Il bollino diventa "Denied", sotto resta il riquadro "Camera access"; l'app non si chiude. iOS: compare "Open settings"; Android: al secondo rifiuto compare "Open settings"      |
| CAM-03 | Tocca "Open settings", consenti la fotocamera, torna all'app                                                | Il bollino è "Granted" da solo e al posto del riquadro si vede l'anteprima della fotocamera posteriore                                                                            |
| CAM-04 | Con "Scan" scelto, inquadra il codice QR                                                                    | Sotto l'anteprima compare "Scanned qr at <ora>" con il contenuto del codice (es. l'indirizzo web)                                                                                 |
| CAM-05 | Scegli "Photo", tocca il pulsante tondo grande; poi il pulsante del lampo e quello per girare la fotocamera | Sotto compare la foto appena scattata con "Photo" e le dimensioni (es. "3024 × 4032"). Il lampo passa da spento → auto → acceso; l'anteprima passa alla fotocamera frontale       |
| CAM-06 | Scegli "Video"                                                                                              | Il bollino torna giallo e il pulsante diventa "Allow camera and microphone"; toccandolo il telefono chiede solo il microfono. Consenti: bollino "Granted" e "Microphone: granted" |
| CAM-07 | Tocca il pulsante rosso di registrazione, aspetta 5 secondi, toccalo di nuovo                               | In alto a sinistra compare "REC 1s / 30s" che conta; alla fine sotto compare "Video saved to the cache directory" con un percorso                                                 |
| CAM-08 | Vai su un'altra pagina dal menu, poi torna su Camera                                                        | L'anteprima riparte da sola (non resta nera o ferma)                                                                                                                              |

**Da guardare:**

- Dopo un rifiuto definitivo, il pulsante "Allow the camera" nel riquadro "Camera access" resta visibile ma non fa
  niente: l'unico che serve è "Open settings" in alto. Segnalare se confonde.
- La registrazione si ferma da sola a 30 secondi: deve comparire comunque il risultato.
- Il video non si può riguardare dalla pagina: si vede solo il percorso del file.

### Network

`/device/network` · Priorità 1

**Prima di iniziare:** Wi-Fi acceso e collegato, dati mobili accesi.

| ID     | Azione                                                                                           | Atteso                                                                                                              |
| ------ | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| NET-01 | Apri la pagina                                                                                   | Bollino verde "Online"; "Network interface up" Yes, "Internet reachable" Yes, "Type" wifi, "Metered (expensive)" No |
| NET-02 | Spegni il Wi-Fi (dati mobili accesi) e aspetta qualche secondo, senza toccare la pagina          | "Type" diventa cellular, "Cellular generation" mostra 4g o 5g, "Metered (expensive)" Yes; il bollino resta "Online" |
| NET-03 | Accendi la modalità aereo                                                                        | Entro pochi secondi il bollino diventa rosso "Offline", "Network interface up" No, "Type" none; l'app non si chiude |
| NET-04 | Tocca "Check again"                                                                              | Il pulsante gira un attimo; i valori restano quelli di prima (Offline)                                              |
| NET-05 | Spegni la modalità aereo e riaccendi il Wi-Fi                                                    | Senza toccare niente torna "Online" con "Type" wifi                                                                 |
| NET-06 | Collegati a una rete Wi-Fi senza internet (es. l'hotspot di un altro telefono con i dati spenti) | "Network interface up" Yes ma "Internet reachable" No e il bollino "Offline"                                        |
| NET-07 | Con l'app in background spegni il Wi-Fi, poi torna nell'app                                      | La pagina mostra già il nuovo stato (cellular), senza toccare "Check again"                                         |

**Da guardare:**

- "Internet reachable" può restare "Unknown" per qualche secondo dopo un cambio: va bene, non deve mai dire "No" quando
  internet funziona.

### Battery

`/device/battery` · Priorità 1

**Prima di iniziare:** caricabatterie a portata di mano, telefono scollegato. Risparmio energetico spento.

| ID     | Azione                                                                                                                                                 | Atteso                                                                                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------- |
| BAT-01 | Apri la pagina                                                                                                                                         | Una percentuale grande uguale a quella della barra di stato, la barra piena in proporzione e il bollino "On battery"; "Battery available" Yes |
| BAT-02 | Collega il caricabatterie                                                                                                                              | Entro pochi secondi, senza toccare, il bollino diventa verde "Charging" e anche "Charging state" dice Charging                                |
| BAT-03 | Scollega il caricabatterie                                                                                                                             | Torna "On battery"                                                                                                                            |
| BAT-04 | Accendi il risparmio energetico (iOS: Impostazioni → Batteria → Modalità risparmio energetico; Android: tendina rapida → Risparmio energetico) e torna | "Low Power Mode / Battery Saver" dice On; rispegnendolo torna Off                                                                             |
| BAT-05 | Lascia la pagina aperta sotto carica finché la percentuale sale di 1                                                                                   | La percentuale e la barra si aggiornano da sole                                                                                               |
| BAT-06 | Se capita: tieni il telefono in carica al 100%                                                                                                         | Il bollino dice "Full"                                                                                                                        |

**Da guardare:**

- Alcuni Android hanno un loro risparmio energetico "estremo" o "ultra": lì "Low Power Mode" può restare Off. Segnare
  marca e nome della modalità.

### Keep awake

`/device/keep-awake` · Priorità 1

**Prima di iniziare:** blocco automatico dello schermo al minimo (Android: Impostazioni → Display → Spegnimento schermo
→ 30 secondi; iOS: Impostazioni → Schermo e luminosità → Blocco automatico → 30 secondi). Telefono scollegato dal
caricabatterie; su Android, Opzioni sviluppatore → "Rimani attivo" spento.

| ID     | Azione                                                                          | Atteso                                                                                                                                                                                       |
| ------ | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AWK-01 | Apri la pagina                                                                  | "Keep the screen on" è spento, "Wake lock" dice "Released"                                                                                                                                   |
| AWK-02 | Appoggia il telefono e non toccarlo per un minuto                               | Lo schermo si spegne dopo il tempo impostato (prova che il blocco automatico funziona)                                                                                                       |
| AWK-03 | Sblocca, accendi "Keep the screen on", appoggia il telefono e aspetta 2 minuti  | "Wake lock" diventa verde "Holding"; lo schermo resta acceso per tutti i 2 minuti                                                                                                            |
| AWK-04 | Con l'interruttore acceso torna indietro alla pagina Device e aspetta un minuto | Lo schermo si spegne: fuori dalla pagina la richiesta è lasciata                                                                                                                             |
| AWK-05 | Riapri Keep awake                                                               | La pagina riparte da capo: interruttore spento, "Released". Uscendo la pagina si chiude e la scelta non resta (corretto il 10/11: prima la scheda si aspettava l'interruttore ancora acceso) |
| AWK-06 | Spegni "Keep the screen on" e aspetta un minuto                                 | "Released"; lo schermo si spegne dopo il tempo impostato                                                                                                                                     |

**Da guardare:**

- Su iOS lo schermo può abbassare la luminosità poco prima del blocco: con "Holding" non deve nemmeno scurirsi.

### Orientation

`/device/orientation` · Priorità 1

**Prima di iniziare:** rotazione automatica attiva (Android: tendina rapida → "Rotazione automatica"; iOS: Centro di
controllo → lucchetto della rotazione spento).

| ID     | Azione                                                                           | Atteso                                                                                                                                                                                                                              |
| ------ | -------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ORI-01 | Tieni il telefono dritto e apri la pagina                                        | "Interface orientation" dice portrait-up con il bollino "Portrait"; "Lock" dice "Not locked"                                                                                                                                        |
| ORI-02 | Gira il telefono in orizzontale, poi dall'altro lato                             | La pagina ruota; il valore diventa landscape-left o landscape-right (cambia da un lato all'altro) con il bollino "Landscape"                                                                                                        |
| ORI-03 | Torna dritto, tocca "Portrait" e gira il telefono in orizzontale                 | "Lock" diventa verde "Locked"; la pagina resta in verticale anche con il telefono girato                                                                                                                                            |
| ORI-04 | Con il telefono dritto tocca "Landscape"                                         | La pagina si mette subito in orizzontale; girando il telefono dall'altro lato si capovolge, ma non torna mai in verticale                                                                                                           |
| ORI-05 | Con "Landscape" scelto torna indietro alla pagina Device, poi riapri Orientation | Fuori dalla pagina l'app torna a seguire il telefono (verticale se lo tieni dritto); rientrando torna in orizzontale da sola                                                                                                        |
| ORI-06 | Tocca "App's own"                                                                | "Lock" torna "Not locked" e la pagina segue di nuovo il telefono                                                                                                                                                                    |
| ORI-07 | Tocca "Any" e gira il telefono                                                   | "Lock" dice "Locked" ma la pagina ruota lo stesso in tutte le direzioni: "Any" è un blocco che permette ogni orientamento (come "App's own" in questa app, configurata "default"). Serve a battere un altro blocco della stessa app |

**Da guardare:**

- Su iPad i blocchi vengono ignorati (il playground non ha `requireFullScreen`): "Locked" ma la pagina ruota lo stesso.
  Su iPad non è un errore.
- Android 16 su tablet e pieghevoli ignora i blocchi delle app: segnarlo se succede, con il modello.

### Haptics

`/device/haptics` · Priorità 1

**Prima di iniziare:** vibrazione non silenziata. Android: Impostazioni → Suoni e vibrazione → "Vibrazione al tocco"
accesa. iOS: Impostazioni → Suoni e feedback aptico → "Feedback aptico di sistema" acceso. **Il telefono non deve essere in
silenzioso**: tasto del volume → l'icona sopra la barra su vibrazione o suono. In silenzioso molti Android tolgono
anche le vibrazioni dell'app (visto il 10/11 sul ZTE: l'app le chiedeva tutte, il telefono non vibrava).

| ID     | Azione                                                                                                    | Atteso                                                                                                                       |
| ------ | --------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| HAP-01 | Apri la pagina                                                                                            | "Haptics on this platform" ha il bollino verde "Supported"                                                                   |
| HAP-02 | Tocca "Impact light", "Impact medium", "Impact heavy"                                                     | Tre vibrazioni brevi, dalla più leggera alla più forte                                                                       |
| HAP-03 | Tocca "Notify success", "Notify warning", "Notify error", poi "Selection"                                 | Tre vibrazioni diverse fra loro (iOS: due o tre colpetti); "Selection" è un tic piccolissimo                                 |
| HAP-04 | Trascina lo slider "A stepped slider: one tick per step"                                                  | Un tic a ogni scatto (40, 50, 60…), niente tra uno scatto e l'altro                                                          |
| HAP-05 | Spegni "Interaction feedback", poi tocca l'interruttore stesso e un pulsante qualsiasi di un'altra pagina | Con l'interruttore acceso ogni tocco dà un tic; spento, i controlli del sito sono muti. I pulsanti "Impact …" vibrano ancora |
| HAP-06 | Chiudi l'app del tutto (togli dalle app recenti), riaprila e torna su Haptics                             | "Interaction feedback" è ancora spento (la scelta è ricordata). Riaccendilo alla fine                                        |

**Da guardare:**

- Android: con "Vibrazione al tocco" spenta nelle impostazioni, i tic dei controlli non ci sono ma i pulsanti "Impact" e
  "Notify" vibrano lo stesso. È voluto.
- Telefoni economici: light, medium e heavy possono sembrare uguali. Segnare il modello.

### Biometrics

`/device/biometrics` · Priorità 1

**Prima di iniziare:** sul telefono un blocco schermo (PIN) e almeno un'impronta o il volto registrati.

| ID     | Azione                                                                                          | Atteso                                                                                                                                                                                                |
| ------ | ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BIO-01 | Apri la pagina                                                                                  | "Local authentication" Supported; "Sensors" fingerprint o face; "Biometrics" Enrolled; "Strongest method" biometric-strong o biometric-weak                                                           |
| BIO-02 | Tocca "Authenticate" e usa l'impronta o il volto                                                | iOS la prima volta chiede "Consentire a Glowup di usare Face ID?": consenti. Poi la finestra del sistema con "Authenticate on the playground"; dopo il riconoscimento "Last result" è verde "Success" |
| BIO-03 | Tocca "Authenticate" e poi "Cancel" (o "Annulla")                                               | "Last result" è rosso "cancelled"; la pagina resta usabile e "Authenticate" si può toccare di nuovo                                                                                                   |
| BIO-04 | Con "Passcode fallback" scelto tocca "Authenticate" e usa il PIN invece del dito/volto          | La finestra offre il PIN (Android "Usa PIN", iOS "Inserisci codice" dopo un tentativo fallito); con il PIN giusto "Success"                                                                           |
| BIO-05 | Scegli "Biometrics only" e tocca "Authenticate"                                                 | Android: nessuna voce per il PIN, solo annulla. iOS: se scegli "Inserisci password" il risultato è "fallback"                                                                                         |
| BIO-06 | Accendi "Lock the card"                                                                         | La "Protected card" diventa "Locked" con "•••• •••• •••• ••••" e il pulsante "Unlock"                                                                                                                 |
| BIO-07 | Tocca "Unlock" e conferma                                                                       | Finestra con "Unlock the protected card"; dopo il riconoscimento la carta mostra "4242 4242 4242 4242" e "Visible"                                                                                    |
| BIO-08 | Premi Home, riapri l'app; sblocca di nuovo. Solo Android: poi tocca "Authenticate" e usa il PIN | Al ritorno la carta è di nuovo "Locked". Dopo il PIN di "Authenticate" la carta resta "Visible" (il viaggio nella schermata del PIN non la blocca)                                                    |

**Da guardare:**

- Android con solo il riconoscimento del volto: molti telefoni lo considerano "debole"; con "Strong" scelto il risultato
  può essere "not-enrolled" o "unavailable". Segnare quale.
- Troppi tentativi sbagliati danno "lockout": non provarlo apposta, blocca l'impronta per 30 secondi o fino al PIN.

### Secure store

`/device/secure-store` · Priorità 1

**Prima di iniziare:** impronta o volto registrati (per la parte "A protected item"). Nessuna nota salvata da prove
precedenti (se i lettori mostrano un testo, tocca "Remove").

| ID     | Azione                                                                                                                        | Atteso                                                                                                                        |
| ------ | ----------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| SEC-01 | Scrivi "prova 123" in "Note" e tocca "Save"                                                                                   | Il campo si svuota; "First reader" e "Second reader" mostrano subito "prova 123"                                              |
| SEC-02 | Chiudi l'app del tutto (togli dalle app recenti), riaprila e torna su Secure store                                            | Entrambi i lettori mostrano ancora "prova 123"                                                                                |
| SEC-03 | Tocca "Remove" (sotto "Note")                                                                                                 | Entrambi i lettori dicono "Nothing stored"; "Remove" diventa grigio                                                           |
| SEC-04 | Scrivi un testo in "Secret" e tocca "Save protected"                                                                          | Android: compare la finestra con "Open the playground's secret", conferma. iOS: nessuna finestra. "Last outcome" è verde "ok" |
| SEC-05 | Tocca "Read" e conferma con dito o volto                                                                                      | "Last outcome" dice "ok: " seguito dal testo salvato                                                                          |
| SEC-06 | Tocca "Read" e annulla la finestra                                                                                            | "Last outcome" dice "cancelled"; l'app non si chiude                                                                          |
| SEC-07 | Tocca "Remove" (sotto "Secret"), poi "Read"                                                                                   | Dopo "Remove" il risultato sparisce; dopo "Read" dice "missing"                                                               |
| SEC-08 | Salva di nuovo un segreto, aggiungi un'impronta (o un aspetto alternativo del volto) nelle impostazioni, torna e tocca "Read" | "Last outcome" dice "invalidated", non "missing" né "failed". Alla fine togli l'impronta aggiunta                             |

**Da guardare:**

- iOS: il Portachiavi sopravvive alla disinstallazione, quindi dopo una reinstallazione la nota può essere ancora lì. È
  il comportamento di iOS. Su Android la reinstallazione cancella tutto.
- SEC-08 su iOS non è mai stato verificato su un telefono: se esce "failed", fotografare il testo sotto "Last outcome".

### Sensors

`/device/sensors` · Priorità 1

**Prima di iniziare:** un tavolo libero. iOS: permesso "Movimento e fitness" mai chiesto (app appena installata).

| ID     | Azione                                                                                                                    | Atteso                                                                                                                                                                                          |
| ------ | ------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SNS-01 | Apri la pagina                                                                                                            | "Read the sensors" è acceso; "Accelerometer", "Gyroscope" e "Magnetometer" hanno il bollino verde "Live" e numeri che cambiano                                                                  |
| SNS-02 | Appoggia il telefono sul tavolo, schermo in su                                                                            | "How it's held" dice "Lying face up"; nell'accelerometro z è circa 9.8 e x, y vicini a 0; la bolla della livella sta al centro                                                                  |
| SNS-03 | Tienilo dritto, poi girato su un fianco, poi inclinato piano                                                              | Dice "Upright", poi "On its right edge" o "On its left edge"; inclinando, la bolla si sposta verso il lato più alto                                                                             |
| SNS-04 | Giralo velocemente e poi fermalo                                                                                          | "Gyroscope" e "Rotation rate" salgono mentre giri e tornano vicino a 0 da fermo; da fermo "User acceleration" è vicina a 0 e "Gravity" circa 9.8 in tutto                                       |
| SNS-05 | Solo Android: copri con la mano la parte alta dello schermo, poi mettilo sotto una lampada                                | "Light" scende vicino a 0 lx con la mano, sale sotto la lampada. Su iOS "Light" dice "Not here" e "Android only."                                                                               |
| SNS-06 | Barometro. iOS: tocca "Allow motion access" nella sezione "Motion access" e consenti; Android: guarda la riga "Barometer" | iOS: prima "Barometer" dice "Needs motion access"; dopo il consenso diventa "Live" con circa 950–1030 hPa e "m since start". Android: hPa se il telefono ha il barometro, altrimenti "Not here" |
| SNS-07 | Scegli "50 ms", poi "1 s"                                                                                                 | Con 50 ms i numeri corrono molto più veloci; con 1 s cambiano una volta al secondo                                                                                                              |
| SNS-08 | Spegni "Read the sensors"                                                                                                 | Tutte le righe dicono "Paused" e i numeri si fermano; la bolla non si muove più                                                                                                                 |

**Da guardare:**

- iOS: se rifiuti "Movimento e fitness", "Barometer" deve restare "Needs motion access" e il pulsante diventare "Open
  settings", senza chiusure.
- I segni di accelerometro e device motion su iOS non sono mai stati controllati su un telefono: con lo schermo in su z
  deve essere **positivo** (+9.8) su entrambi i sistemi.

### Media picker

`/device/media-picker` · Priorità 1

**Prima di iniziare:** nella galleria del telefono almeno 4 foto e un video.

| ID     | Azione                                                                                                 | Atteso                                                                                                                                  |
| ------ | ------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------- |
| MPK-01 | Con "Photos" scelto tocca "Choose"                                                                     | Si apre il selettore di foto del sistema, **senza** chiedere alcun permesso                                                             |
| MPK-02 | Scegli una foto                                                                                        | Accanto a "Choose" il bollino verde "Picked"; sotto, "Picked (1)" con la foto, il nome e "larghezza × altezza · MB · image/jpeg"        |
| MPK-03 | Tocca "Choose" e chiudi il selettore senza scegliere (indietro o "Annulla")                            | Il bollino dice "Cancelled"; l'app non si chiude                                                                                        |
| MPK-04 | Scegli "Videos", tocca "Choose" e scegli un video                                                      | La scheda mostra un'icona di pellicola e la durata in secondi (es. "12.3 s")                                                            |
| MPK-05 | Accendi "Several at once" e "At most three", scegli "Photos", tocca "Choose" e prova a sceglierne 4    | Il selettore non lascia sceglierne più di 3; la pagina mostra "Picked (3)" nell'ordine in cui le hai toccate                            |
| MPK-06 | Spegni "Several at once", accendi "Crop", scegli una foto                                              | Dopo la scelta compare la schermata per ritagliare; la foto mostrata è quella ritagliata (dimensioni più piccole dell'originale)        |
| MPK-07 | Solo Android: Opzioni sviluppatore → "Non mantenere attività" acceso; tocca "Choose" e scegli una foto | Se l'app riparte dalla home, riapri Media picker: c'è comunque "Picked" con la foto scelta. Alla fine rispegni "Non mantenere attività" |

**Da guardare:**

- iOS, "Crop" acceso: non deve comparire nessuna richiesta di accesso alle foto. Non è mai stato verificato.
- Foto solo su iCloud: la scelta può metterci qualche secondo (scaricamento); "Choose" gira nel frattempo.

### Media library

`/device/media-library` · Priorità 1

**Prima di iniziare:** permesso mai chiesto (app appena installata). Almeno una foto nella galleria.

| ID     | Azione                                                                                                               | Atteso                                                                                                                                                                                               |
| ------ | -------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| MLB-01 | Apri la pagina                                                                                                       | Android 11 e successivi: bollino "Granted" e la frase "Not required on this device: isRequired is false.". iOS e Android 10 o precedenti: "Not asked" e il pulsante "Allow saving"                   |
| MLB-02 | Tocca "Choose a photo" e scegli una foto                                                                             | La foto compare sotto i pulsanti; il pulsante diventa "Choose another" e "Save to Photos" si accende                                                                                                 |
| MLB-03 | Tocca "Save to Photos"                                                                                               | iOS e Android ≤10: la prima volta il telefono chiede il permesso (iOS: solo per **aggiungere** foto); consenti. Android 11+: nessuna domanda. Poi bollino verde "Saved" e "Library id" con un codice |
| MLB-04 | Apri l'app Foto / Galleria                                                                                           | La copia è la foto più recente                                                                                                                                                                       |
| MLB-05 | iOS e Android ≤10: togli il permesso (iOS: Impostazioni → Glowup → Foto → "Nessuno"), torna e tocca "Save to Photos" | Il bollino accanto ai pulsanti dice "Denied", "Outcome" dice Denied, in alto "Denied" con "Open settings"; nessuna domanda e l'app non si chiude                                                     |
| MLB-06 | Tocca "Open settings", rimetti il permesso, torna e salva di nuovo                                                   | Si apre la pagina di Glowup nelle impostazioni; al ritorno il bollino in alto è "Granted" e il salvataggio dà "Saved"                                                                                |

**Da guardare:**

- Su Android 11+ MLB-05 e MLB-06 non sono provabili: non c'è un permesso da togliere.

### Background location

`/device/background-location` · Priorità 1

**Prima di iniziare:** development o release build (non Expo Go); posizione accesa; si esce a camminare (servono 300
metri). Permessi della posizione mai chiesti (app appena installata). Android 13+: notifiche di Glowup permesse (pagina
Notifications, o Impostazioni → App → Glowup → Notifiche), altrimenti la notifica della registrazione non si vede.

| ID     | Azione                                                                                                                         | Atteso                                                                                                                                                                                                         |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BGL-01 | Sotto "Foreground" tocca "Allow" e scegli "Mentre usi l'app" / "Mentre l'app è in uso", precisa                                | "Foreground" diventa "Granted"; sotto "Background" la frase diventa "Also with the app closed"                                                                                                                 |
| BGL-02 | Sotto "Background" tocca "Allow always"                                                                                        | Android 11+: si apre la pagina della posizione di Glowup nelle impostazioni; scegli "Consenti sempre" e torna. iOS: la domanda "Passa a Consenti sempre": accetta. In entrambi i casi "Background" è "Granted" |
| BGL-03 | Tocca "Start recording"                                                                                                        | Il bollino diventa verde "Running" e il pulsante "Stop recording". Android: nella tendina compare la notifica "Glowup playground — Recording positions for the demo page"                                      |
| BGL-04 | Cammina per 50 metri con l'app aperta                                                                                          | In "What the tasks received" compaiono righe con coordinate e "± N m", sotto "Trip · <ora>"                                                                                                                    |
| BGL-05 | Premi Home (app in background), cammina altri 100 metri, torna nell'app                                                        | Ci sono righe nuove con orari di quando l'app era in background. iOS: mentre era in background, in alto c'è l'indicatore della posizione                                                                       |
| BGL-06 | Tocca "Stop recording" e cammina ancora un po'                                                                                 | Bollino "Stopped"; Android: la notifica sparisce; nessuna riga nuova "Trip"                                                                                                                                    |
| BGL-07 | Tocca "Locate me" (sezione "Geofencing"), poi "Watch 150 m around me"                                                          | Compare "Centre: <lat>, <lon>"; il bollino diventa "Running" e poco dopo nel registro compare `Entered "here"` (sotto "Geofence · <ora>")                                                                      |
| BGL-08 | Premi Home, allontanati di almeno 300 metri, aspetta qualche minuto e torna nell'app                                           | Nel registro c'è `Left "here"`; tornando dentro il cerchio arriva di nuovo `Entered "here"`. Poi tocca "Stop watching": bollino "Stopped"                                                                      |
| BGL-09 | Tocca "Start recording", poi chiudi l'app del tutto (togli dalle app recenti) e cammina 100 metri; riapri e torna sulla pagina | Android: la notifica della registrazione resta anche ad app chiusa. Riaprendo, il bollino è "Running" e "Stop recording" la ferma (la notifica sparisce)                                                       |
| BGL-10 | Nelle impostazioni rimetti la posizione su "Solo mentre in uso", torna e tocca "Locate me" e "Watch 150 m around me"           | "Background" non è più "Granted"; sotto i pulsanti compare in rosso "Not allowed yet: grant the permissions above (geofencing needs the background one too)."; l'app non si chiude                             |

**Da guardare:**

- Il registro vive solo in memoria: con l'app chiusa del tutto le posizioni e gli ingressi/uscite arrivati nel frattempo
  non si vedono alla riapertura. La consegna ad app chiusa non è provabile da questa pagina (BGL-09 prova solo che la
  registrazione non si ferma).
- Tocca "Allow always" solo **dopo** "Allow": che cosa succede premendolo prima non è stato provato (potrebbe segnare
  "Denied" senza domanda).
- `Left` / `Entered` possono arrivare con minuti di ritardo a schermo spento: segnare quanto.

## Notifiche

### Notifications

`/notifications` · Priorità 1

Si apre dal menu ☰ → **Notifications**.

**Prima di iniziare:** development o release build (non Expo Go). Permesso mai chiesto: app appena installata (Android
12 e precedenti non chiedono: le notifiche sono già permesse, si parte da NOT-04). Suoneria non silenziata.

| ID     | Azione                                                                                                                                                                     | Atteso                                                                                                                                                                                                                                                        |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NOT-01 | Apri la pagina e tocca "Allow notifications"                                                                                                                               | Prima del tocco il bollino dice "Not asked" e "Send a test notification" è grigio. Dopo il tocco il telefono chiede il permesso delle notifiche                                                                                                               |
| NOT-02 | Rifiuta ("Non consentire")                                                                                                                                                 | Bollino rosso "Denied"; nell'"Event log" una riga "Permission" con "denied"; l'app non si chiude. iOS: compare "Open settings". Android: al secondo rifiuto compare "Open settings"                                                                           |
| NOT-03 | Tocca "Open settings", attiva le notifiche di Glowup, torna all'app                                                                                                        | Si apre la pagina delle notifiche di Glowup. Tornando, senza toccare niente, il bollino è verde "Granted" e nel registro c'è "Permission" con "granted"                                                                                                       |
| NOT-04 | Guarda "Push token" per qualche secondo                                                                                                                                    | Compare un riquadro con il token **oppure** un testo rosso con "Try again". In questa build è atteso il testo rosso (manca la configurazione per il push remoto): fotografarlo. L'app non si chiude                                                           |
| NOT-05 | Con tutti gli interruttori di "Foreground presentation" accesi, tocca "Send a test notification" e resta sulla pagina                                                      | Dopo circa 3 secondi scende in alto "Order #42 shipped" con il suono; nel registro "Received in foreground"                                                                                                                                                   |
| NOT-06 | Spegni "Banner" e "Sound", invia di nuovo                                                                                                                                  | Niente banner e niente suono, ma nel registro arriva "Received in foreground" e la notifica è nella tendina / Centro notifiche. Riaccendi i due interruttori                                                                                                  |
| NOT-07 | Invia e premi subito Home; quando arriva la notifica, toccala                                                                                                              | La notifica arriva fuori dall'app con titolo e testo. Toccandola l'app si riapre sulla pagina Notifications e nel registro c'è "Tapped"                                                                                                                       |
| NOT-08 | Invia, premi Home, apri la notifica allargata (Android: trascinala giù; iOS: tienila premuta), tocca "Reply", scrivi "ok" e invia; poi con un'altra notifica tocca "Track" | Si vedono i pulsanti "Track" e "Reply". "Reply" apre un campo di testo e **non** apre l'app; nel registro c'è `Action “reply”`. "Track" apre l'app e scrive `Action “track”`                                                                                  |
| NOT-09 | Invia, poi entro 3 secondi chiudi l'app del tutto (togli dalle app recenti). Tocca la notifica quando arriva, poi apri ☰ → Notifications                                  | La notifica arriva anche ad app chiusa. Toccandola l'app parte dalla pagina iniziale (non da Notifications); aprendo Notifications il registro mostra "Tapped"                                                                                                |
| NOT-10 | In "Badge and delivered notifications" tocca "Set badge to 3", guarda l'icona dell'app, poi "Dismiss delivered" e "Clear badge"                                            | Il testo dice "Badge 3 · N delivered notifications" e l'icona mostra 3 (Android: un numero o un pallino, dipende dal telefono). "Dismiss delivered" svuota la tendina dalle notifiche di Glowup ("0 delivered notifications"); "Clear badge" toglie il numero |

**Da guardare:**

- Il push remoto (da un server) non è provabile con questa build: si provano solo le notifiche locali. Vedi le note per
  Alice.
- Alcuni Android (Xiaomi, Huawei, Oppo, a volte ZTE) annullano le notifiche programmate quando l'app viene tolta dalle
  recenti: se NOT-09 non arriva, segnare marca e modello.
- Dopo una notifica arrivata, l'icona di iOS mostra 1 (la notifica di prova porta il badge 1): non è un errore.

## Hook nativi

### Alert

`/components/Button` (si usa l'editor del codice) · Priorità 2

**Prima di iniziare:** nessuna pagina della playground chiama `Alert()`, quindi lo si prova incollando un piccolo esempio nell'editor del codice. Apri questo testbook sul telefono e copia il codice qui sotto (tutto, da `import` all'ultima `}`).

```tsx
import { useState } from "react";
import { Alert, Button, Typography } from "@its/glowup-ui";

export default function AlertTest() {
  const [answer, setAnswer] = useState("No answer yet.");
  return (
    <>
      <Button
        onClick={() =>
          Alert("Delete the file?", "This cannot be undone.", [
            {
              text: "Cancel",
              style: "cancel",
              onPress: () => setAnswer("Cancel"),
            },
            {
              text: "Delete",
              style: "destructive",
              onPress: () => setAnswer("Delete"),
            },
          ])
        }
      >
        Show alert
      </Button>
      <Typography>{answer}</Typography>
    </>
  );
}
```

| ID     | Azione                                                                                                                                   | Atteso                                                                                                                                                            |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ALR-01 | Scorri sotto il pannello Properties fino al riquadro del codice ("Button.tsx"). Tieni premuto nel codice → "Seleziona tutto" → "Incolla" | Dopo un attimo l'esempio in cima mostra il pulsante "Show alert" e sotto "No answer yet."; sopra il codice si legge "Button.tsx · edited"                         |
| ALR-02 | Torna su e tocca "Show alert"                                                                                                            | Si apre l'avviso **del telefono** (non disegnato dalla pagina): "Delete the file?", "This cannot be undone.", con "Cancel" e "Delete". Su iPhone "Delete" è rosso |
| ALR-03 | Tocca fuori dall'avviso; su Android fai anche il gesto indietro                                                                          | L'avviso resta aperto                                                                                                                                             |
| ALR-04 | Tocca "Delete"                                                                                                                           | L'avviso si chiude; sotto il pulsante si legge "Delete"                                                                                                           |
| ALR-05 | Tocca di nuovo "Show alert" e poi "Cancel"                                                                                               | Si legge "Cancel"                                                                                                                                                 |
| ALR-06 | Scorri al codice e tocca "Reset to default"                                                                                              | Torna l'esempio "Profile" con "Save changes"                                                                                                                      |

**Da guardare:**

- Su Android le scritte dei pulsanti possono essere in maiuscolo ("CANCEL", "DELETE") e l'ordine è quello del telefono: va bene.
- In Safari (web) l'avviso è disegnato dalla pagina e toccando fuori si chiude rispondendo "Cancel": è diverso dall'app, segnalo se succede anche nell'app. Se dopo l'incolla sotto il codice compare un messaggio d'errore in rosso, fai una foto: l'incolla non è riuscito per intero.

### useClipboard

`/components/Clipboard` (il pulsante "copia" dell'editor del codice; c'è su ogni pagina di componente) · Priorità 2

**Prima di iniziare:** un'app dove incollare (Note, Keep, WhatsApp verso te stesso).

| ID     | Azione                                                                                                                             | Atteso                                                                                                                                                                           |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UCL-01 | Scorri sotto Properties fino al riquadro del codice ("Clipboard.tsx") e tocca l'icona dei due fogli a destra di "Reset to default" | L'icona diventa una spunta verde per circa un secondo e mezzo, poi torna come prima. Su Android 13 e oltre può comparire in basso anche la bolla di sistema "Copiato": è normale |
| UCL-02 | Apri l'app di note e incolla                                                                                                       | Compare il codice dell'esempio, che inizia con `import { useState } from "react";`                                                                                               |
| UCL-03 | Torna nell'app, tocca l'icona due volte a distanza di un secondo                                                                   | La spunta resta circa un secondo e mezzo **dopo il secondo tocco** (non si spegne in anticipo)                                                                                   |
| UCL-04 | Accendi TalkBack o VoiceOver e tocca due volte l'icona (si chiama "Copy code")                                                     | Si sente "Copied"                                                                                                                                                                |

**Da guardare:**

- L'esempio in cima alla pagina Clipboard non copia nell'app (vedi la scheda Clipboard): per questa prova conta solo il pulsante dell'editor del codice.

### useDownload

`/components/Download` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                                                               | Atteso                                                                                                                                                                      |
| ------ | -------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UDW-01 | Tocca "Export CSV" e guarda il pulsante mentre si apre la condivisione                                               | iPhone: finché la condivisione è aperta il pulsante mostra una rotellina; Android: la rotellina compare al massimo per un attimo. Chiusa la condivisione torna "Export CSV" |
| UDW-02 | Tocca "Export CSV" e chiudi la condivisione senza scegliere niente (scorri giù su iPhone, gesto indietro su Android) | La condivisione si chiude, l'app resta sulla pagina, nessun riquadro rosso o giallo                                                                                         |
| UDW-03 | Tocca "Export CSV" e manda il testo a te stesso (mail o WhatsApp)                                                    | Arriva il testo CSV completo, quattro righe, senza caratteri strani al posto di "á" in "Tomás"                                                                              |
| UDW-04 | Tocca "Export CSV" due volte molto in fretta                                                                         | Si apre **una** condivisione sola                                                                                                                                           |

**Da guardare:**

- Dopo UDW-02 sotto il pulsante si legge comunque "Saved orders.csv." anche se hai annullato: oggi è così (vedi le note in fondo), segnalo come _non va_ solo se succede altro.
- Il salvataggio di un file vero (.xlsx, .tsx) si prova con PVT-08 e ED-16.

### useToast

`/components/Toast` · Priorità 2

**Prima di iniziare:** —

| ID     | Azione                                                                             | Atteso                                                                                                                                                                                                                                     |
| ------ | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| UTS-01 | Tocca "Save draft"                                                                 | In basso nel riquadro dell'esempio compare un avviso verde "Draft saved" che sparisce da solo dopo circa 3 secondi                                                                                                                         |
| UTS-02 | Tocca "Delete draft", poi "Undo" sull'avviso                                       | Al primo tocco si legge "2 drafts in this folder." e compare "Moved to trash" con "Undo"; con "Undo" l'avviso si chiude e torna "3 drafts in this folder."                                                                                 |
| UTS-03 | Tocca "Raise three"                                                                | Compaiono tre avvisi uno sopra l'altro: "Syncing 3 drafts", "Draft 1 synced", "Draft 2 has no title". Spariscono uno alla volta: prima "Draft 1 synced" (circa 4 s), poi "Draft 2 has no title", per ultimo "Syncing 3 drafts" (circa 6 s) |
| UTS-04 | In Properties metti "Position" su "Top Center" e tocca "Save draft"                | L'avviso compare in alto nel riquadro dell'esempio                                                                                                                                                                                         |
| UTS-05 | Scorri giù fino a "Variants" → "Variant and position" e tocca "Stays until closed" | In fondo **allo schermo** (non al riquadro) compare "Connection lost" con una X; non sparisce da solo; tocca la X e si chiude                                                                                                              |
| UTS-06 | In "Queueing" tocca "Raise three"                                                  | In fondo allo schermo compaiono "First", "Second" e "Third" **uno alla volta**, ognuno per circa 2 secondi                                                                                                                                 |

**Da guardare:**

- Gli avvisi non devono finire sotto la barra dei gesti o la tacca dell'iPhone (UTS-05, UTS-06).
- iPhone con VoiceOver: un avviso sopra una finestra aperta viene letto ma il suo pulsante non si raggiunge (noto, 30/10). Non provabile da questa pagina: qui non c'è una finestra.

### useReduceMotion

`/components/Blink` · Priorità 2

**Prima di iniziare:** trova l'impostazione senza ancora accenderla. Android: Impostazioni → Accessibilità → (Colore e movimento →) "Rimuovi animazioni". iPhone: Impostazioni → Accessibilità → Movimento → "Riduci movimento".

| ID     | Azione                                                                                                      | Atteso                                                                                                                               |
| ------ | ----------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| URM-01 | Guarda "Recording" accanto a "Front door"                                                                   | Si accende e si spegne piano, di continuo                                                                                            |
| URM-02 | Senza chiudere l'app, accendi "Rimuovi animazioni" (Android) o "Riduci movimento" (iPhone) e torna nell'app | "Recording" è fermo e ben visibile, non lampeggia più; non serve riaprire la pagina                                                  |
| URM-03 | Spegni l'impostazione e torna nell'app                                                                      | "Recording" riprende a lampeggiare                                                                                                   |
| URM-04 | Con l'impostazione accesa apri `/components/ProgressButton` e tocca "Upload report"                         | Alla fine il pulsante passa a "Uploaded" verde di colpo, senza il colore che si allarga dal centro; il resto funziona come in PBT-01 |

**Da guardare:**

- Ricordati di spegnere l'impostazione alla fine: rallenta o toglie le animazioni in tutto il telefono.
- Non tutti i componenti la seguono: per esempio gli avvisi di `useToast` scorrono ancora. Segna quelli che vedi muoversi.

### useBreakpoint

`/components/Visible` · Priorità 2

**Prima di iniziare:** blocco della rotazione spento.

| ID     | Azione                                                       | Atteso                                                                                                                                                                                         |
| ------ | ------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UBP-01 | Telefono in verticale: guarda l'esempio                      | Accanto a "Storage" il chip dice "compact"; "Used" e "Free" sono uno sotto l'altro; sotto c'è solo un pulsante di testo "Upgrade to 1 TB", senza riquadro                                      |
| UBP-02 | Nella barra sopra l'esempio tocca "720" (l'icona del tablet) | Il chip dice "medium"; "Used" e "Free" sono affiancati; compare il riquadro "Need more room?" con il pulsante pieno "Upgrade to 1 TB"                                                          |
| UBP-03 | Tocca "360", poi "Full"                                      | Con "360" torna "compact" com'era in UBP-01; con "Full" resta "compact"                                                                                                                        |
| UBP-04 | Gira il telefono in orizzontale, poi di nuovo in verticale   | In orizzontale il chip dice "medium" o "expanded" (dipende da quanto è largo il telefono) e compare il riquadro; in verticale torna "compact" con il solo pulsante, senza ricaricare la pagina |

**Da guardare:**

- Un telefono pieghevole aperto o un tablet in verticale può dire già "medium": va bene, segna il modello.

## Editor di layout

`/templates/editor` · Priorità 2 · Il lavoro di Gabriele: questa parte la fa lui

Le prove a mano della specifica, §20. Niente di questo gira in CI: il trascinamento, la gestione dei tocchi e lo
scorrimento durante un trascinamento si comportano davvero solo su un telefono. Si fa su **un iPhone e un telefono
Android**, ognuno **in verticale e in orizzontale**. Per ogni passo: _ok_, _non va_ (cosa si è visto), oppure ➖ (non
previsto in quell'orientamento).

**Prima di iniziare:**

- Cancella i dati dell'app (o disinstalla e reinstalla), così l'editor apre "Pagina di dettaglio" da zero.
- In verticale un telefono è sotto i 600 dp: l'editor segue le **regole del telefono** (l'avviso "Turn the phone sideways
  to move and resize", niente trascinamento, niente maniglie). In orizzontale quasi tutti i telefoni sono tra 600 e
  900 dp: la disposizione **a fogli** (Add e Properties si aprono sopra la pagina dalla barra degli strumenti).

| ID    | Azione                                                         | In verticale: atteso                                                    | In orizzontale: atteso                                                               |
| ----- | -------------------------------------------------------------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| ED-01 | Apri /templates/editor                                         | La pagina di partenza impilata; l'avviso; niente scelta della larghezza | La pagina sulla sua griglia; Add e Properties nella barra                            |
| ED-02 | Tocca una Typography                                           | Selezionata (contorno, etichetta); niente maniglie                      | Selezionata, otto maniglie                                                           |
| ED-03 | Properties → cambia il suo testo                               | Foglio dal basso; la pagina mostra il testo nuovo                       | Foglio a destra; lo stesso                                                           |
| ED-04 | Annulla, poi Ripeti                                            | Il testo torna com'era, poi di nuovo quello nuovo                       | Lo stesso                                                                            |
| ED-05 | Add → tocca Input                                              | Aggiunto in fondo alla pagina impilata, selezionato                     | Aggiunto nella prima cella libera, selezionato                                       |
| ED-06 | Add → tieni premuto Input e trascinalo sulla pagina            | ➖ (niente trascinamento)                                               | Il foglio si nasconde, si vedono le celle e dove atterra; al rilascio viene aggiunto |
| ED-07 | Tieni premuto un Paper e spostalo                              | ➖                                                                      | Si solleva dopo un attimo; la pagina non scorre sotto il dito; celle; rilascio       |
| ED-08 | Trascina un elemento vicino al bordo in basso                  | ➖                                                                      | La pagina scorre da sola; il rilascio atterra dove indicato                          |
| ED-09 | Tira una maniglia d'angolo del Paper selezionato               | ➖                                                                      | Si ridimensiona cella per cella, spingendo in giù quello che copre                   |
| ED-10 | Trascina un'etichetta da un Paper all'altro                    | ➖                                                                      | Atterra sulla griglia dell'altro Paper; il Paper si allunga se serve                 |
| ED-11 | Trascina un Button dentro la pila della Card                   | ➖                                                                      | Compare la linea di inserimento; atterra sulla linea                                 |
| ED-12 | Tocca "Dati aggiuntivi" sul TabbedPanel                        | Si vede quel pannello                                                   | Lo stesso; tenendo un elemento trascinato sull'altra scheda, la scheda cambia        |
| ED-13 | Layers → scegli una riga → "Move into…" un altro contenitore   | Spostato; un solo Annulla lo rimette a posto                            | Lo stesso                                                                            |
| ED-14 | Elimina e Duplica dai pulsanti della selezione                 | Funzionano entrambi; Duplica seleziona la copia                         | Lo stesso                                                                            |
| ED-15 | Layouts → nuovo da "Cruscotto vendite"; chiudi l'app; riaprila | Si riapre il cruscotto                                                  | Lo stesso                                                                            |
| ED-16 | Export → Code → Download                                       | Si apre la condivisione con il file .tsx                                | Lo stesso                                                                            |
| ED-17 | Export → Preview                                               | L'anteprima si disegna, oppure dice che non può valutarla               | Lo stesso                                                                            |
| ED-18 | Gira il telefono con un elemento selezionato                   | La selezione resta; la disposizione segue                               | Lo stesso                                                                            |

**Da guardare:**

- La pagina che scorre invece di sollevare un elemento, o che lo solleva invece di scorrere (ED-07, ED-08).
- Un rilascio che atterra una cella più in là di dove era indicato.
- Campi di testo: la tastiera che copre il campo di Properties in cui si scrive.
- Già visto sul ZTE (6/11): in verticale, e ancora di più con il testo grande, il titolo del layout nella barra in alto
  va a capo ogni due o tre lettere.
