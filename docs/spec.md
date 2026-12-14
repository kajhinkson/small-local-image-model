# Keepsake — small local image model: encoding, not editing

Spec, Dec 13, 2026. Written the night the first prototype was built;
the prototype was already running (see §5).

## The answer first

The idea is buildable now, and a working v0 exists tonight: a 3.7 MB
model plus classical measurements, running locally, that encodes what an
image **is** — type, content, text, quality, duplicate cluster, and
unused-ness signals with reasons — and derives one light charm edit from
that encoding. It runs as a CLI here and as a web app an old iPhone can
open in Safari, pick photos from the roll, and encode on-device. A demo page with real outputs was generated the same night.

Three findings shape everything below:

1. **The charm-camera market is real but small.** Constraint sells
   (Camp Snap claims over 1M units cumulative, company claim, Dec 2026;
   Kodak Charmera sold out in 24 hours, Sept 2025), but the incumbent is
   Fujifilm Instax at ¥200B a year (FY2025, ended Mar 2026), and the
   whole compact-camera category is 2.44M units (CIPA, 2025) against a
   2010 peak of 121.46M. Durable money pairs constraint with a
   consumable or premium build, not disposable novelty. This is a niche
   with a decade of evidence, not a mass reversal of phone imaging.
2. **Model capability is not the constraint.** A fixed-label classifier
   is a solved 1–10 MB component running in single-digit milliseconds.
   The real encoder is distilled CLIP: MobileCLIP2-S2 (Apple, Aug 2025)
   does zero-shot text-prompt tagging at 77.2% ImageNet accuracy,
   3.6 ms/image on an iPhone 12 Pro Max, ~36 MB INT8 for the image
   encoder alone (estimate). Arbitrary categories — "receipt",
   "whiteboard", "photo of a screen" — need a prompt, not training data.
   OCR and face counting are free OS framework calls on Apple hardware.
3. **The unproven parts are calibration and retention, not technology.**
   Nobody has published accuracy for these models on personal-photo
   categories, and nobody publishes return or repeat-use rates for charm
   cameras. The prototype's type heuristics are calibrated on 13 sample
   images. The next real step is measuring against a labelled slice of
   an actual camera roll, and the product risk is that nobody opens a
   second app to organize photos.

Position, in one line: the superpower services do generative editing in
the cloud under vendor terms, and fixed-function on-device APIs with
closed taxonomies. The gap is **user-defined encoding with a hard
locality guarantee** — your categories, your device, no account, capture
that feels like credit rather than surveillance.

---

## 1. Charm-camera market evidence

Every figure carries a source and date. Labels: **[verified]** primary or
reputable reporting of a primary source; **[company claim]** asserted by
the company, unaudited; **[estimate]** third-party/aggregator, directional
only. A large volume of SEO "market report" content in this category
circulates precise numbers with no provenance; those were excluded.

### Camp Snap (screen-free digital)

- Founded by Brian and Melanie Waldman; origin story is kids' summer camp
  banning screens, disposable film yielding few usable shots (Digital
  Camera World review, c. Jan 2025). **[verified as reported]**
- Price: $65 at review time (c. Jan 2025); standard model $69.99 through
  2026, Pro $99, CS-8 camcorder $199 (retail checks, Dec 2026).
  **[verified retail]**
- Sales: the company's own store pages simultaneously claim "over
  500,000", "over 750,000", and "over 1,000,000 cameras sold" (crawled
  Dec 2026) — banners updated at different times; highest current claim
  is >1M cumulative. **[company claim]** CS-8 claimed $20M sales in its
  first 11 months (Digital Camera World / Amateur Photographer,
  8 Oct 2026), explicitly unaudited. **[company claim]**
- No funding round, revenue, return rate, or repeat-purchase figure is
  publicly verifiable. Retail presence by Dec 2026 includes Best Buy,
  Target, REI, Urban Outfitters.
- Who buys: launched for kids at camp; dominant 2025–26 framing is
  adult/social — weddings, trips, concerts. The repeated pitch: no
  preview, no deleting, stay present, see photos later.

### Kodak Charmera (keychain digital, Sept 2025)

- Made by Reto Production (Hong Kong) under Kodak licence, styled after
  the 1987 Fling, sold blind-box (6 designs + 1 secret, 1-in-48 odds).
  1.6MP, 30 g, microSD not included (PetaPixel, 18 Sept 2025;
  Engadget, 13 Sept 2025). **[verified]**
- Launch $29.99; first batch sold out in 24 hours at 10× expectations,
  units undisclosed (PetaPixel, 18 Sept 2025). B&H's most popular camera
  of 2025 by units, ahead of Sony A7 V and Ricoh GR IV (B&H list via
  Digital Camera World, 16 Jan 2026) — one retailer's unit list, where a
  $30 impulse item structurally tops the chart. **[verified retailer list]**
- Millennium Edition June 2026 at $34.99; shortage over by Dec 2026
  (retail checks). Total units never disclosed; "biggest-selling camera
  of 2025" claims trace only to the B&H list. **[unverified beyond that]**
- Reviewer consensus is blunt: poor image quality by design, gift/novelty
  framing, expectation that many users tire of it quickly (TechRadar,
  Jan 2026; PetaPixel summary, Dec 2026).

### The rest of the cheap end

- "Kodak" is a licensing umbrella, not a company: Reto (Charmera, film),
  JK Imaging (PixPro compacts, $99.99–$129.99 street, Dec 2026; two
  models on B&H's 2025 list), C+A Global (Printomatic, $69.99), Prinics
  (Mini Shot, $99.99). No unit sales disclosed for any of them.
- Paper Shoot (Taiwan, since 2013): screen-free, stone-paper case, from
  $158.50 (own store, Dec 2026) — constraint sustained at premium price
  for over a decade. Sales +69% in four months after a Shopify change
  (Shopify case study, 2024), base undisclosed. **[company claim]**
- Generic Amazon kids'/Y2K digicams at $20–$50: listings are numerous and
  gift-titled; reliable volume data does not exist in public sources.

### Y2K digicam resale revival

- eBay "digital camera" searches +10% and "Nikon COOLPIX" +90%,
  2021→2022, bases undisclosed (NYT, 7 Jan 2023). BBC (6 Feb 2023)
  reported similar rises. Retailer-commissioned percentages since
  (Coolpix +8,507%, musicMagpie via PetaPixel, 19 Mar 2024) are
  hype-grade; direction is real.
- Resale prices, late 2026 aggregators **[estimate]**: most working
  2000s compacts $20–$60; popular CCD models (Canon ELPH/SD, Sony
  Cyber-shot T) $80–$190. The median Y2K camera is still cheap; only a
  thin tier commands real money.
- Buyers consistently reported as Gen Z, motivated by harsh flash, CCD
  colour, and a device not attached to the phone (NYT Jan 2023;
  BBC Feb 2023). No credible dollar market-size for resale exists.

### The measurable revival, and its scale

- CIPA built-in-lens (compact) shipments: 1.88M (2024) → 2.44M (2025),
  +~30% (CIPA via PetaPixel, 3 Feb 2026). **[verified]** Canon compact
  sales doubled in 2025 on young-buyer demand; further production
  increases planned (Canon FY2025 results via PetaPixel, Feb 2026).
  **[verified]**
- Context: total camera shipments peaked at 121.46M in 2010 (CIPA).
  Today's entire compact category is ~2% of that. Growth off a
  collapsed base, led by premium models (X100VI, GR, G7 X), not $30 toys.

### Fujifilm Instax, the incumbent

- Over 100M cumulative Instax cameras/printers since 1998 (Fujifilm,
  8 Apr 2025). **[verified]** Instax business ¥200B in FY2025 (ended
  Mar 2026), fifth consecutive record year, up from ¥150B in FY2023
  (Fujifilm announcements, Oct 2026 / May 2024). **[verified]**
- Film capacity expansion continues through 2028 — the consumable
  annuity is the business. Annual unit sales and demographic splits are
  not published; circulating estimates could not be verified.

### Thesis test: constraint as the product

Supported as a durable niche: products literally remove capability and
charge for it; buyers articulate the mechanism (authenticity vs phone
perfection, presence, anticipation); two majors are moving factory
decisions against the same demand (Canon compacts, Fujifilm film).

Counter-evidence that matters for this build:

- Volumes are tiny next to phones; nothing shows substitution.
- Cheap-end demand is gift/collectible-led (blind-box odds,
  stocking-filler framing), seasonal and one-off, with **no public
  return-rate or repeat-use data for any brand**. Constraint delights in
  week one; retention is unmeasured.
- The winning formula is constraint *aesthetic* plus digital convenience
  (Camp Snap still has USB-C and 2,000-photo storage; Instax growth
  includes hybrid digital), not pure limitation.
- Brand licensing and scarcity mechanics do much of the work at the
  cheap end — hard to replicate without equivalent brand.

Read for the encoder: don't build disposable hardware and don't bet on
novelty retention. The encoding layer is software that makes the photos
people already take — on phones and charm cameras alike — legible.
Constraint is the aesthetic and the privacy posture, not the product.

---

## 2. Small on-device vision models, late 2026

Sizes marked (est.) are parameter-count arithmetic (INT8 = 1 byte/weight),
not measured files. Latencies are as reported, device named; paper/vendor
numbers are best-case and harness-dependent.

### Fixed-label classifiers: solved, boring, nearly free

| Model | Params | INT8 MB (est.) | ImageNet top-1 | Latency (reported) |
|---|---|---|---|---|
| MobileNetV2 (2018) | 3.4M | 3.4 | 72.0% | 0.8 ms iPhone 13 Mini NPU |
| MobileNetV3-Large (2019) | 5.4M | 5.4 | 75.2% (73.8% INT8) | 31.7 ms Pixel 3 INT8 |
| EfficientNet-Lite4 (2019) | 13.0M | 13 | 81.5% (80.6% INT8) | — |
| MobileNetV4-Conv-M (2024) | 9.2M | 9.2 | 79.9% (82.7% distilled) | 11.4 ms Pixel 6 CPU; 1.1 ms Pixel 8 EdgeTPU |
| FastViT-SA12 (2023) | 10.9M | 10.9 | 80.9% (81.9% distilled) | 1.6 ms iPhone 12 Pro |

Sources: MobileNetV3 (arXiv:1905.02244, 2019); EfficientNet-Lite via
FrostNet table (arXiv:2006.09679, 2020); MobileNetV4 (arXiv:2404.10518,
2024); FastViT (arXiv:2303.14189, 2023) + Apple ml-fastvit model zoo.
INT8 quantization cost is small and measured (roughly 0.7–1.4 points).

These classify into a closed 1000-class label set. Useful as a cheap
scene/object prior and as backbones; they do not do open-vocabulary
encoding. Tonight's prototype uses INT8 MobileNetV2 (3.7 MB measured
file) for exactly this role.

### Distilled CLIP: the actual encoder

Mechanism: image and text encoders share an embedding space. Encode a
prompt once ("a screenshot of a phone screen"), encode each image once,
tag by cosine similarity. New categories need a prompt, not training
data. The 512-d image embedding doubles as the similarity-search and
burst-grouping key.

| Model | Params img+txt | INT8 MB total / img-only (est.) | Latency img+txt, iPhone 12 Pro Max | Zero-shot ImageNet |
|---|---|---|---|---|
| MobileCLIP2-S0 | 11.4M + 63.4M | 74.8 / 11.4 | 1.5 + 3.3 ms | 71.5% |
| MobileCLIP2-S2 | 35.7M + 63.4M | 99.1 / 35.7 | 3.6 + 3.3 ms | 77.2% |
| MobileCLIP2-B | 86.3M + 63.4M | 149.7 / 86.3 | 10.4 + 3.3 ms | 79.4% |
| TinyCLIP ViT-45M (2023) | 63M total | 63 | no phone latency reported | 61.4% |
| SigLIP 2 B/16 (2025) | 86M vision + large text tower | not phone-sized | none published | 78.2% |

Sources: MobileCLIP (arXiv:2311.17049, CVPR 2024); MobileCLIP2
(arXiv:2508.20691, TMLR Aug 2025) + Apple ml-mobileclip repo table
(2025-08-28); TinyCLIP (arXiv:2309.12314, 2023); SigLIP 2
(arXiv:2502.14786, Feb 2025).

Key properties:

- **Drop the text encoder at runtime** if prompts are fixed: pre-encode
  the prompt library offline, ship image encoder + prompt vectors.
  MobileCLIP2-S2 becomes ~36 MB INT8 (est.) with no per-image text cost.
  User-typed prompts require shipping the text tower (+63.4M params,
  mostly token embeddings).
- **Licence flag:** Apple Sample Code License, not Apache/MIT. Terms need
  a read before distribution. Flagged, not legal advice.
- **Accuracy caveat:** zero-shot ImageNet is a proxy. No primary source
  benchmarks these models on personal-photo categories (receipts,
  screenshots, whiteboards). Prompt wording and threshold calibration on
  real data will dominate; that measurement is §5's first job.
- SigLIP 2-B is the laptop/desktop accuracy reference (multilingual
  prompts), not the phone choice. TinyCLIP is dominated by MobileCLIP2
  on accuracy per millisecond.

### OCR and people: free OS layer, sub-megabyte specialists

- **Apple Vision** (iOS 13+): text recognition, face rectangles,
  landmarks, person segmentation, image classification — 0 MB, ships
  with the OS, no published accuracy figures. On Apple hardware, use it;
  don't ship a model. (Apple Developer docs, accessed Dec 2026.)
- **ML Kit** (Google): text recognition bundled ~4 MB/script on Android,
  ~38 MB/script on iOS — a poor iOS trade against free Vision; face
  detection detects, does not recognize. (Google docs, updated Nov 2026.)
- **PaddleOCR mobile**: ~12–15 MB total, open weights, the fallback off
  Apple/Google platforms. **Tesseract**: document-scan tool, weak on
  scene text.
- **BlazeFace** full-range: ~1.08 MB measured file, faces to ~5 m,
  ~145 FPS Pixel 4 CPU (Google model card, 2021; docs updated Nov 2026).
  Counting people is solved; small faces in group shots need tiling, and
  faces ≠ people (backs of heads). Count + box + size, no identity —
  the correct privacy posture.

### Runtimes

- **CoreML**: only path to the Neural Engine at full tilt; FP16 default,
  INT8/palettization compression (4-bit = 4× vs FP16). iPhone/Mac
  shipping runtime.
- **ONNX Runtime**: one artefact across platforms; dynamic/static INT8;
  execution providers incl. CoreML. Tonight's web app uses ONNX Runtime
  Web (WASM, single thread — no cross-origin isolation needed on old
  Safari; SIMD with automatic fallback).
- **LiteRT** (formerly TFLite): Android/embedded; most mature INT8
  tooling; Micro variant for MCUs.
- **MLX**: Apple-silicon research framework, no Neural Engine path.
  Prototyping and Mac bulk-encoding, not app shipping.

### Realistic throughput

Measured anchors: MobileCLIP2-S2 image encoder 3.6 ms on iPhone 12 Pro
Max (Apple, 2025); MobileNetV2 INT8 ~24–38 ms on Raspberry Pi 5 CPU
(independent benchmarks, build-dependent); ESP32-S3 runs ~300 KB INT8
models at 96×96 in ~50–250 ms (TinyML reports, 2025–26).

Estimates, labelled as such: full encoder stack on a recent iPhone
~5–15 ms/image model compute, decode/resize dominating; sustained
library encoding ~20–100 images/sec, so 10k photos in ~2–8 minutes,
thermal throttling the main uncertainty. Older Intel laptop via ONNX
INT8 ~5–30 images/sec for S2-class models. Pi 5 ~2–8 images/sec for
MobileCLIP2-class (overnight appliance, not real-time). ESP32-S3-class
camera hardware: binary person/scene-change gating only — no CLIP, no
OCR; its interesting role is a privacy gate deciding whether a bigger
device should look at all. All of these need a benchmark spike on target
hardware before speccing tighter; A12-era iPhone numbers do not exist yet
because nobody has measured this stack there. Tonight's prototype
measures its own encode time per image on-device and shows it, which is
the honest way to find out.

### The superpower comparison

Apple: Photos analysis on-device; Apple Intelligence on-device first,
larger requests to Private Cloud Compute under stated no-storage terms;
Enhanced Visual Search sends an encrypted image representation to Apple
(off switch exists); third parties cannot use PCC (Apple Newsroom,
2025-03-31; privacy pages, 2026). Google: Gemini Nano on-device for
narrow features; Google Photos library intelligence is a cloud service;
ML Kit is the genuinely on-device developer piece, fixed-function.

The gap stands: fixed-function APIs have closed taxonomies, generative
features leave the device under vendor terms. User-defined categories
with a hard locality guarantee is unoccupied. The honest trade: a small
local encoder will not match cloud generative editing or large-VLM
understanding, and should not claim to. For measuring and organizing a
personal library, the numbers above say it doesn't need to.

---

## 3. Measurement taxonomy for unused images

The encoding is the product. One JSON record per image, computed locally,
every field carrying its method so a reader can tell measurement from
heuristic. Design rules: count people, never identify them; reasons
before scores; a field that cannot be measured is `null` with the reason,
never a plausible-looking guess.

### The schema

| Field | How a small local model produces it | Expected reliability | What it unlocks |
|---|---|---|---|
| `file` (name, bytes, dimensions, aspect, format) | File metadata | Exact | Library census; storage weight of the unused |
| `file.has_camera_exif`, make/model, datetime | EXIF parse (JPEG tonight; native Photos framework later) | Exact where present; absent on downloads, forwards, screenshots, stripped exports | Provenance: shot by me vs arrived from elsewhere. The single cheapest unused-ness signal |
| `type.label` (photo / screenshot / document / receipt / other) + confidence + signals | v0: heuristics over palette size, flat-colour fraction, text-band score, aspect, EXIF. v1: add MobileCLIP2 zero-shot prompts + Vision OCR density; native app also gets `PHAsset` screenshot subtype and burst identifier free from the OS | v0: 13/13 on calibrated samples, unvalidated on a real roll. No public benchmark exists for screenshot-vs-photo; a trained head likely exceeds 95% (estimate, unmeasured). Hard cases: photos of screens, screenshots containing photos — define by intent | The first cut of the unused: reference shots vs memories. Drives every downstream rule |
| `palette` (unique colours at 128px, flat fraction, saturation, white fraction) | Classical, thumbnail statistics | Exact as measured; implementation-consistent, not bit-identical across Python/JS | The signal under `type`; also a cheap aesthetic descriptor (muted vs saturated, bright vs dark roll) |
| `content.top5` + `scene_bucket` | v0: MobileNetV2 INT8 ImageNet top-5 + hand-written keyword bucket map. v1: MobileCLIP2 zero-shot tags over a prompt library, per-category calibrated thresholds | v0 top-1 is a 1000-class prior, often wrong in detail (dog read as box turtle under one preprocessing), right in bucket. v1 zero-shot 71.5–77.2% ImageNet proxy; personal-category accuracy unmeasured | Search and grouping by what is in the frame; charm-edit recipe choice |
| `content.embedding` (512-d, v1) | MobileCLIP2 image encoder | Deterministic given model version; version the field | Similarity search, burst grouping, near-duplicate detection beyond pHash, "more like this", clustering the roll into moments |
| `people.count` (+ boxes, largest-face fraction) | v0: `null`, not measured. v1: Apple Vision face/person detection (0 MB) or BlazeFace (~1 MB) | Good for visible faces at moderate size; misses small/occluded/profile faces, backs of heads. Count, never identity | People vs place vs thing census; group-shot detection; privacy-aware sharing suggestions |
| `text.presence_score`, `likely_text`; v1 `text.ocr` (string, language) | v0: classical proxy (edge row-band density gated by palette size), not OCR. v1: Vision OCR, free on Apple hardware | v0 proxy separated samples cleanly (photos 0.00, document 0.63, screenshot 0.69, receipt 0.85 in Python run) but is not reading. v1 OCR quality unpublished by Apple; treat as strong | Documents/receipts/screenshots become searchable; "the screenshot with the flight details" becomes findable |
| `quality` (blur Laplacian variance, sharpness label, exposure mean, clip fractions) | Classical: variance of Laplacian; histogram statistics | Blur is robust as a *relative* ranker within a burst, fragile as an absolute gate (sharp photo of a plain wall scores blurry; threshold is scale-dependent). Exposure exact as measured | Pick-the-keeper within bursts; flag the technically failed shots |
| `fingerprint.phash` | 64-bit DCT perceptual hash | Catches resize/recompress/format change at Hamming ≲10; defeated by reframing | Exact-duplicate and re-encode detection at zero model cost |
| `cluster` (id, size, is_sharpest) | pHash Hamming clustering tonight; embedding cosine + time window in v1 | pHash clusters true near-duplicates; same-moment different-framing needs embeddings. False merges are the failure mode — conservative thresholds, human in loop for anything destructive | Burst economics: "1 of 14, not the sharpest" is the unused-ness sentence people recognize |
| `unused.score` + `unused.reasons[]` | v0 heuristic over type/cluster/quality/EXIF. v1 adds library signals only a native app can see: favourite flag, album membership, edit history, share history where the OS exposes it | v0 is a reasoned prior, not a measurement. It must be validated against labelled keep/drop decisions before any score is shown as fact | The headline: which images are probably never looked at again, and why, in words |
| `charm_edit` (applied, recipe, why / reason not) | Deterministic edit parameterized by encoding: warm palette strength by scene bucket, grain, fade, vignette, date stamp from EXIF, instant border. Reference types get none | Exact; it is a recipe, not a model output | The visible payoff; proof the encoding knows what the image is for |
| `encode_ms_total`, model name/bytes | Measured at runtime | Exact on that device | Honesty about cost; the A12 question answered by the phone itself |

### What the schema deliberately excludes

Identity (who is in the photo), location inference beyond EXIF the file
already carries, emotion/aesthetic judgment as fact, and any field whose
only source is a cloud model. Aesthetics can enter later as a labelled
opinion layer, never blended into measurement — same discipline as
separate layers elsewhere: divergence is the signal.

### Worked example (real output, Dec 13 2026)

From tonight's run on a sample landscape photo (full record in the demo
page): type `photo` at 100% heuristic confidence, scene `landscape`,
top-1 `promontory` 53%, text score 0.00, sharp, balanced exposure,
cluster size 3 with `is_sharpest: true`, unused 15% with the single
reason "no camera EXIF" (true of the sample source; on a real roll, the owner's
own shots carry EXIF and this reason disappears), charm edit applied
with warm palette because scene=landscape. Its two burst siblings score
unused 55%: same image, not the sharpest. That contrast — keeper vs
siblings, reasons attached — is the product in miniature.

---

## 4. Product shape (iPhone-first)

Design floor, stated as an assumption: **A12-era iPhone (XR/XS, 2018)**
on a current iOS. Exact target model unknown; if it runs there, it runs
anywhere newer.

### Route 1, tonight: web app / PWA (built)

A self-contained static app (the root of this repo).
Open the hosted URL in Safari, pick photos from the roll, encodings
compute in-browser (ONNX Runtime Web, WASM, single thread), charm edit
on canvas, long-press to save. Add to Home Screen; service worker caches
shell + model for offline use. No Xcode, no signing, loadable tonight.

Costs and limits, plainly: first load ~15 MB (11.2 MB runtime WASM +
3.7 MB model); file-picker access only, no whole-library scan; EXIF
parsing is JPEG-only (HEIC/transcoded files may report no camera EXIF);
no background encoding; Safari memory behaviour with many large photos
is unverified until tried on the phone. Verified here: exact shipped
runtime + model + JS preprocessing run in node (session 580 ms,
inference 91–223 ms/image single-thread); JS/Python type labels agree
8/9 on shared pixels, the miss being a near-black photo on a threshold
boundary.

### Route 2, the real product shape: native SwiftUI + CoreML (scaffold)

What native buys that web cannot: whole-library access via Photos
framework (including OS-provided screenshot subtype, burst identifier,
favourite flag — several schema fields become exact), Vision OCR/face/
person at 0 MB, CoreML on the Neural Engine (MobileCLIP2-S0/S2 converted
via coremltools, FP16 or palettized), background encoding in
charging/idle windows, share-sheet and widget surfaces. Costs: Xcode,
signing/sideload or App Store, Photos permission trust, review risk if
distributed.

Scaffold shape (not built tonight):

```
EncoderApp/            SwiftUI app target
  LibraryScanner.swift   PHAsset enumeration, change observation
  Encoder.swift          schema assembly (mirrors encoder-core.js fields)
  Models/                MobileCLIP2-S0/S2 .mlpackage, prompt vectors
  VisionPass.swift       OCR, face/person count
  CharmEdit.swift        CoreImage recipe from encoding
  Store.swift            local SQLite/JSON encoding store, versioned
```

Model conversion is the long pole: MobileCLIP2 weights → CoreML with
accuracy re-measured after quantization, prompt library pre-encoded
offline, licence terms read before any distribution.

### The encoding layer is the product

Not another editor, not another gallery. The asset is a local, queryable
layer over the roll: every image measured, reasons attached, categories
the user defines. Surfaces that respect how people actually behave:
a weekly digest ("212 new images, 61 look unused, here are the 9 worth
keeping"), a share-sheet action ("charm this"), a search box over
encodings ("receipts from December"), a duplicates review that never
deletes without a human tap. Light charm editing (grain, date stamp,
warm palette, border — parameterized by scene/type) is the visible
payoff and the shareable artifact, deliberately small: the
constraint-aesthetic lesson from §1 is that the look plus convenience
wins, and here convenience is one tap from the encoding.

Privacy is the wedge, stated as a guarantee rather than a vibe: no
account, no server tier, no upload path in the code, categories invented
by the user, people counted and never identified, encodings exportable
as plain JSON the user owns. Against superpower services that is a real
difference; against Apple's own on-device Photos intelligence the
difference is user-defined categories and an inspectable layer.

### Who it is for, and honest paths

First user: the builder, on an old iPhone, with a roll full of unused images
and a stated interest in proprietary data. That is the design target and
the test bed; anything beyond it is speculation until retention is
measured.

- **Personal tool** (most likely, fully sufficient): encodes one real roll,
  produces the prior-to-measured dataset on what unused actually means,
  feeds the photography thread. Success is use, not revenue.
- **Open-source artifact**: the encoder + schema as a small, legible
  reference implementation. Plausible audience (privacy/photo-tooling
  hobbyists), real maintenance cost, MobileCLIP licence check required.
- **Business**: the evidence in §1 says durable money needs a consumable
  or premium hardware; a paid app competes with free OS features and
  gift-novelty retention. Not impossible (Paper Shoot sustains premium
  constraint), but nothing measured tonight supports it. Do not build
  toward it until the personal tool proves weekly use.

### Strongest reason it fails

Nobody opens a second app to organize photos. The encoding can be
perfect and still die in a folder, the same way charm cameras risk the
drawer after week one — and Apple is one settings toggle from absorbing
the visible parts. Mitigation is surface design (digest, share sheet,
widget — the encoding comes to moments that already exist) and keeping
the personal-tool bar: if it earns a weekly glance from one user, it
has succeeded at the scale the evidence supports.

---

## 5. Prototype plan

### Already built tonight (v0)

- A Python CLI encoder (not published in this repo) + the iPhone web
  app in this repo, same schema, same rules.
  Model: MobileNetV2 INT8 ONNX, 3.7 MB. Classical layer: palette, text
  proxy, blur, exposure, pHash clustering, EXIF. Charm edit derived
  from encoding. Demo page generated from real output only.
- Measured: 13 samples encoded in ~3.1 s wall in the build environment (97–225 ms per
  image, model 2–4 ms of it); type 13/13 on the calibration set;
  web runtime verified in node; JS/Python labels 8/9.
- Explicitly not measured: anything on a real iPhone, anything on a real
  camera roll, people count, OCR, embedding quality.

### Build order from here

1. **Phone check (10 minutes).** Host the app, open on the old
   iPhone, pick 20 mixed photos including bursts and screenshots.
   Record: load time, per-image ms shown by the app, any Safari memory
   failure, HEIC/EXIF behaviour. This answers the A12 question with the
   only instrument that can.
2. **Calibration slice.** Label 200–500 images from a real roll
   keep/drop/reference (owner's labels, owner's roll, exported
   encodings only — images
   stay on device). Measure type accuracy, unused-score separation,
   cluster precision. Tune thresholds from that, not from samples.
3. **MobileCLIP2 swap.** Replace MobileNet top-5 with MobileCLIP2-S0
   image encoder + pre-encoded prompt library (type prompts, scene
   prompts, user categories); add 512-d embedding field; re-measure
   accuracy and latency in-browser (model grows 3.7 MB → ~11 MB INT8
   estimate for S0 image tower; runtime unchanged).
4. **Native scaffold** only if steps 1–3 earn it: SwiftUI + Photos +
   Vision + CoreML per §4 route 2. Evenings/weekends, one builder with
   AI assistance; conversion + library scan is the bulk of the work.

### Success criteria (measurable, written down)

- Phone check: app loads and encodes 20 picked photos on the A12-floor
  device without a Safari tab crash; median encode under 1 s/image.
- Calibration: type accuracy ≥90% on the labelled slice; unused score
  separates keep vs drop with reasons a human agrees with on spot check
  of 30; cluster false-merge rate under 5% of clustered images.
- Use: the first user opens it unprompted at least weekly for four consecutive
  weeks, or the digest surface gets built and read. Personal-tool bar.
- Locality: zero network requests after first load, verifiable in the
  code and by airplane-mode test.

### Kill criteria

- Safari on the target phone cannot hold the runtime + a handful of
  photos (memory crashes) and native sideload is not wanted → park;
  the CLI encoder and schema remain the artifact.
- Calibration shows type/unused heuristics do not separate real
  keep/drop decisions and MobileCLIP2 prompts do not fix it → the
  measurement premise is wrong for his roll; stop, keep the dataset.
- Four weeks without unprompted use after the digest exists → novelty
  churn confirmed, same as the charm-camera risk in §1; archive as a
  finished experiment, do not add features to revive it.
- MobileCLIP licence terms block the intended distribution and no
  substitute encoder measures close → personal-tool only, no release.

No software commitments beyond the prototype are made by this spec.
Route 2 starts only after the phone check earns it.

---

## Appendix: verification ledger

**Verified tonight:** model file size and runtime behaviour in Python
and in node WASM; encoder end-to-end on 13 labelled samples; charm edits
rendered and inspected; JS/Python parity as reported; market and model
figures sourced as cited in §1–2 (full URLs in the research notes).

**Not verified:** Safari behaviour/memory/latency on an A12-era iPhone;
HEIC handling through the file picker; MobileCLIP2 accuracy on
personal-photo categories; laptop/Pi throughput for MobileCLIP2
(estimates by analogy); Camp Snap/Charmera true unit sales; any
return/retention rate in the charm market; MobileCLIP licence suitability
for distribution.

**Sample honesty:** demo images are picsum.photos photos plus generated
stand-ins, labelled as such everywhere they appear. No demo number was
typed by hand; the demo page is generated from encoder JSON.
