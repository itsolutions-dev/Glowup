---
"@its/glowup-device": patch
---

`CameraView` in `mode="video"` on Android: the preview no longer stays black on phones whose back camera has a large sensor. expo-camera gave the preview the sensor's largest size (4160×3120 on a 13 MP camera), which overflowed the surface limit; the preview is now capped at the video's own size (`videoQuality`, 720p by default). Photos keep the full resolution.
