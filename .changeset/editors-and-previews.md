---
"@its/glowup-ui": minor
---

Editors and previews: `RecurrenceEditor` (once or repeating, every N days, weeks or months, weekdays, end by date or count; `describeRecurrence` writes the summary sentence from the caller's wording), `TokenTextEditor` (text with `{Entity.Key}` variables as removable pills in the line on the web, inserted at the cursor through a ref; `countCharacters` leaves them out), `RecipientInput` (addresses as chips, with `cc` and `bcc` rows), `EmailComposer`, `MessageView` (a received message with attachments and the replies as a thread), `DevicePreview` (a phone with the SMS bubble, a window with the subject), `EmailBlockRenderer` (the blocks of an email or landing page) and `FlowCanvas` (a flow as a tree: trunk, «+» insert points, forks with branch labels, «no exit» ends, chosen and invalid cards). `Card` takes `hoverOverlay`: a caption over the card while the pointer or the keyboard focus is on it.
