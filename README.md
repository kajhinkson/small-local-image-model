# Small local image model

A tiny distilled vision model that runs locally in the browser and encodes
what an image is: type, scene, people, text, duplicates, quality. No upload,
no account, nothing leaves the device. Built as the counterpoint to
superpower AI services: a brain small enough for cheap hardware that
respects the constraint instead of removing it.

Open the page, pick photos from the roll, read the encodings. Works offline
after first load (service worker caches the shell and model). Designed for
old iPhones: single-threaded WASM, no cross-origin isolation needed.

## Files

- `index.html` — app and UI
- `encoder-core.js` — measurement logic
- `labels.js` — ImageNet labels
- `mobilenetv2-12-int8.onnx` — the model (MobileNetV2, INT8 quantized)
- `ort.wasm.min.js`, `ort-wasm-simd-threaded.*` — ONNX Runtime Web
- `manifest.json`, `sw.js` — PWA shell and offline cache

Prototype v0.2, Dec 13, 2026. Wave 2: plain-English story and onboarding
(your words for your pile), tap-to-correct guesses with on-device
persistence and JSON export, and a geometry map that draws your
categories as shapes. Field test on an old iPhone: encoding works;
wave 2 fixes saving (share-sheet button, no text highlighting).
