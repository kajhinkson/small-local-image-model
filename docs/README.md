# Keepsake — research and thinking

The code in this repo is small on purpose. These docs are why it exists.

## The thesis

Phones are full of unused images: screenshots meant to come back to, ten
shots of the same moment, photos meant to send someone. The superpower
services answer with generative editing in the cloud, under vendor terms,
and fixed-function on-device APIs with closed taxonomies. Keepsake takes
the other side: a small distilled model that runs locally, on hardware
that is already paid for, and does low-level **encoding** — measuring what
an image is, in categories the user defines — plus one light charm edit
derived from that encoding. Nothing leaves the device. No account.

**Maximization over frontier.** The industry waits for the next model to
unlock a magical capability, and in the waiting, the full envelope of
existing small models goes unexplored. Hadoop did not beat the data
centre at its own game; it ran on commodity hardware, changed who could
compute, and persisted inside the cloud era that followed. The drawer
iPhone is commodity hardware. A 3.7 MB model that knows one person's
pile, in that person's words, integrates with the masses in a way a
frontier subscription never will.

**Sample size of one is the product.** Personalization does not need a
population: your vocabulary asked in plain English, your categories as
geometry you can point at, your corrections accumulating into custom
weights, a frontier teacher labelling once so a tiny student can run
locally forever.

**Eras.** We exist in eras and don't always notice when they shift.
Model versions are eras; weights evolve from corrections; drift in
vocabulary, clusters, and correction rate is how the app notices the
shift with you.

## The docs

- [`spec.md`](spec.md) — Dec 13, 2026. The founding spec: charm-camera
  market evidence (Camp Snap, Kodak Charmera, Instax, the digicam
  revival, every figure sourced and dated), small on-device vision
  models as of late 2026 (MobileNet, distilled CLIP, OCR, runtimes),
  the measurement taxonomy for unused images (the schema is the
  product), product shape iPhone-first, prototype plan with measurable
  success and kill criteria.
- [`design-notes.md`](design-notes.md) — Dec 13, 2026, wave 2. The story
  layer, plain-English vocabulary onboarding, friendly corrections and
  on-device persistence toward custom weights (three rungs), what
  account-based persistence would need, geometry as literal shapes, the
  distillation plan, and evolution/eras made concrete.

## Build history

- **v1 — encoder** (Dec 13, 2026). MobileNetV2 INT8 in the browser,
  classical measurements (palette, text proxy, blur, exposure, pHash
  clustering, EXIF), charm edit derived from the encoding. Published to
  GitHub Pages the same night so it could load on an old iPhone.
- **v2 — story and onboarding** (Dec 13). Plain-English opening,
  "What kinds of photos pile up on your phone?", tap-to-correct guesses
  in plain words, corrections persisted on-device with JSON export,
  geometry map drawing categories as shapes.
- **v3 — save fix** (Dec 13). Field test found long-press highlighting
  page text and a stale service-worker cache trapping the phone on v1.
  Never-silent save ladder (share sheet, else the image alone with
  instructions), visible build stamp, network-first HTML.
- **v4 — Keepsake constellation** (Dec 14). Named Keepsake from a blind
  A/B/C design test; geometry rebuilt as a night-sky constellation,
  categories as star clusters joined by lines, labels that cannot clip
  or collide.

The name, the design direction, and most of the ideas above were picked
by the builder in blind comparisons and field tests on the target phone,
not by roadmap. That is deliberate: playful self-learning A/B tests,
figuring out what works before pushing something.
