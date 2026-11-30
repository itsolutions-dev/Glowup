---
"@its/glowup-device": patch
---

`useHeading` on an Android phone without a magnetometer: it no longer waits for a reading forever. expo's compass watch opens there and never emits or fails, so `heading` stayed `null` and `error` too; after 5 seconds without a reading `error` is now `unavailable`. The watch stays open and a late reading clears the error.
