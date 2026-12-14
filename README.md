# Keepsake

A tiny distilled vision model that runs locally in the browser and encodes
what an image is: type, scene, text signals, quality, duplicates, and
unused-ness with reasons attached. No upload, no account, nothing leaves
the device.

Phones are full of unused images, and the superpower services answer with
generative editing in the cloud. Keepsake is the counterpoint:
maximization over frontier. Squeeze a 3.7 MB model on commodity hardware
that is already paid for — the drawer iPhone — and personalize it with a
sample size of one: your vocabulary in plain English, your categories as
a constellation you can point at, your corrections accumulating toward
custom weights. Constraint is the aesthetic and the privacy posture, not
the product. The encoding layer is the product.

**Live:** https://kajhinkson.github.io/small-local-image-model/

Open the page, pick photos from the roll, read the encodings, correct the
guesses in your own words. Works offline after first load (service worker
caches the shell and model). Designed for old iPhones: single-threaded
WASM, no cross-origin isolation needed. Everything you teach it stays on
the phone, exportable as JSON, wipeable anytime.

## The thinking

The research and design reasoning live in [`docs/`](docs/README.md):
the founding spec (charm-camera market, small on-device models, the
measurement taxonomy, product shape, kill criteria) and the design notes
(onboarding, persistence toward custom weights, distillation, eras).
Start there if you want to know why this exists.

## Files

- `index.html` — app and UI
- `encoder-core.js` — measurement logic
- `labels.js` — ImageNet labels, translated to plain words in the UI
- `mobilenetv2-12-int8.onnx` — the model (MobileNetV2, INT8 quantized)
- `ort.wasm.min.js`, `ort-wasm-simd-threaded.*` — ONNX Runtime Web
- `manifest.json`, `sw.js` — PWA shell and offline cache
- `docs/` — spec, design notes, build history

Build v4, Dec 14, 2026. Named Keepsake from a blind design test;
constellation geometry, never-silent save ladder, story-first onboarding.
Unverified on A12-era Safari memory behaviour; the target phone is the
field test.
