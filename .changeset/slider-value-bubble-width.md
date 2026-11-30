---
"@its/glowup-ui": patch
---

`Slider` on phones:

- With `showValueLabel`, the value bubble above the thumb was held to the thumb's 20 dp width on iOS and Android, so a two-digit value wrapped and was cut ("4" over half a "0"). The bubble now sits in a wider box centred on the thumb and takes its own width.
- On Android a thumb being dragged inside a scrolling page stopped following the finger as soon as it drifted up or down: the page took the gesture. A thumb drag (`interaction` `"both"` or `"drag"`) now keeps the page's native scroll out until the finger lifts; a `"click"` slider still lets the page scroll.
