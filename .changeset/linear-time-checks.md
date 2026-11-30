---
"@its/glowup-ui": patch
"@its/glowup-pdf": patch
---

Three checks no longer slow down on long crafted text: the `email` form rule, `PasswordField`'s strength meter and `PdfViewer`'s base64 source each answer in linear time (a 100,000-character input took 5 to 7 seconds). What they accept is unchanged.
