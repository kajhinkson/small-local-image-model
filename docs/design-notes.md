# Keepsake — design notes, wave 2 (Dec 13, 2026)

Live: https://kajhinkson.github.io/small-local-image-model/
Repo: https://github.com/kajhinkson/small-local-image-model (public)

Field test on an old iPhone said: it loads an image and encodes, but
long-press to save highlighted page text, and as a lab-bench site it was
not explainable to someone he knows. Wave 2 answers both, plus the direction set that night: onboarding, plain-English vocabulary, geometry as literal
shapes, friendlier corrections, persistence toward custom weights,
distillation, and evolution across eras. Maximization over frontier
throughout: squeeze the model that already fits on commodity hardware.

## What shipped tonight (two pushes)

1. **Save fix** (commit `54dc3a0`, service worker v1). Real "Save this
   image" button: canvas to blob to the iOS share sheet where supported,
   download fallback. Text selection locked page-wide
   (`-webkit-user-select:none`) so long-press stops highlighting random
   text; the result image itself keeps `-webkit-touch-callout:default`
   so long-press offers Save Image. Charm edit now renders as a real
   `<img>` (iOS cannot long-press-save a canvas).
2. **Story, onboarding, corrections, geometry** (commit `8b94a82`,
   service worker v2). Verified live: Pages serving v2, page 200.

## The story layer

The page now opens in plain English: your phone is full of photos you
never look at again; a tiny model runs right here and measures what each
one is; nothing is uploaded, no account, photos and answers never leave
the device. Each result leads with a sentence, not tags: "This looks
like a screenshot. There's writing in it. The kind of thing that piles
up unused." Technical detail is still there, folded under "The full
encoding, for the curious."

## Onboarding and vocabulary

First question, in plain English: "What kinds of photos pile up on your
phone?" Twelve tappable starter chips ("screenshots I meant to come back
to", "ten shots of the same moment", "photos I meant to send someone",
…) plus free text. Stored in `localStorage` on the phone.

Honesty boundary, stated in the UI: tonight's model is MobileNetV2 with
its 1,000 built-in ImageNet categories. Vocabulary cannot drive
zero-shot sorting until a text-image model (MobileCLIP2, per the
spec in `spec.md`) lands. Tonight the words do two real things: they frame the
correction choices, and they accumulate as the category set a future
model sorts into. No fake capability is claimed.

## Friendly corrections and persistence

Guesses are translated from ImageNet labels to plain words by a rule
table ("Labrador retriever" → "a dog", "cellular telephone" → "a
gadget", "seashore" → "a landscape"). Raw labels stay in the full
encoding. Every card asks "Did it get that right?" — Yes, or Not quite,
then "What is it, in your words?" with vocabulary chips, the model's own
guesses in plain words, and free text.

Every encoding and answer persists in `localStorage`
(`enc.records.v1`, capped at 500 records, no image data stored):
file facts, type call, top-5 guesses raw and plain, the model's sparse
top-40 reaction vector, quality, fingerprint, and the correction or
confirmation. "What this phone has learned" shows the counts. Export
downloads the whole dataset as JSON (share sheet on iOS) so the data belongs to the user. "Forget everything" wipes it. No server, no accounts, no analytics.

### How this becomes custom weights

Three rungs, in order of effort:

1. **Personal head on frozen features.** The stored reaction vectors
   plus corrections are already a labelled dataset. A logistic-regression
   or k-NN head over those vectors, trained on-device or exported and
   trained anywhere, re-sorts photos into the user's words without touching the
   base model. Needs roughly tens of corrections per word to be useful;
   exact numbers depend on category overlap and are not claimed here.
2. **Fine-tune the last layers.** With hundreds of corrections, unfreeze
   the classifier head (or last block) of MobileNetV2 and train on the user's
   labelled photos. The photos themselves are needed for this rung,
   which is why corrections store file identity: re-picking the same
   photos re-attaches labels. Weights stay small; the model remains
   local.
3. **Distilled student** (below), which replaces the base model entirely.

### What account-based persistence would need (not built)

If sign-up ever happens: an identity provider, encrypted-at-rest storage
for records and vocabulary, sync with conflict rules (corrections are
append-mostly, so last-write-wins per record is probably enough), a
deletion path that actually deletes, and a training job that turns a
user's corrections into their personal head or fine-tuned weights and
ships it back to their devices. The local-first design keeps the
account optional: export/import JSON is the bridge, and the product must
keep working with no account at all, or the privacy story collapses.

## Geometry: the shape of your photos

Encoded photos are plotted on a canvas. Likeness is cosine similarity of
the model's sparse reaction vectors; layout is the first two principal
components (power iteration, no libraries), so photos the model reacts
to similarly sit close. Each category with three or more photos gets a
literal shape: a convex hull drawn around its points, labelled with the
user's word and count. Points are shaped by type (● photo, ■ screenshot,
▲ document/receipt) and corrected photos wear a ring, so meaning is
never carried by colour alone. The caption says plainly: closeness is
model likeness, not truth.

## Distillation plan

Frontier teacher labels once, tiny student runs locally forever:

1. Teacher pass (opt-in, explicit): a large vision model labels a batch
   of the user's photos in the user's own vocabulary, with the user
   reviewing a sample. This is the one moment data would leave the
   device, so it must be a deliberate, revocable choice, never a
   default.
2. Student training: distil the teacher's soft labels into a
   MobileNet-class student (or fine-tune MobileCLIP2's image tower),
   quantized to INT8, target the same few-megabyte envelope as tonight.
3. Ship the student as a versioned model file; the page swaps weights
   the way it already swaps service-worker versions. After that,
   inference is local again and the teacher is out of the loop until the
   next era.

The corrections loop is the cheap, continuous version of the same idea:
the user is the teacher, one tap at a time.

## Evolution and eras, made concrete

The frame: we exist in eras and don't always notice when they
shift. Made mechanical:

- **Model versions are eras.** Each shipped weight set is named and
  dated (era 0: stock ImageNet MobileNetV2, Dec 2026). Encodings record
  which era produced them, so old and new readings of the same photo can
  be compared instead of overwritten. Type-2 thinking applied to
  perception: append, never restate.
- **Weights evolve from corrections.** When corrections cross a
  threshold, a personal head (rung 1 above) is trained and becomes the
  next era for that user. The geometry map is the visible fossil record:
  shapes merge, split, and rename as vocabulary drifts.
- **Era-shift detection.** Three signals, all computable from stored
  records: vocabulary drift (new words appearing, old words going
  quiet), cluster drift (a category's shape stretching or splitting in
  the geometry view), and correction-rate drift (the model suddenly
  wrong more often, because the user's life changed before the model
  did). When a signal crosses its bar, the app says so in plain words:
  "Your photos changed this month. Want to teach the model the new
  shape?" That prompt is the product noticing the era shift with you.
- **Maximization as the through-line.** Hadoop on commodity hardware
  did not beat the data centre at its own game; it changed who could
  compute, and it persisted inside the cloud era that followed. The
  drawer iPhone is commodity hardware. A 3.7 MB model that knows one
  person's pile, in that person's words, integrates with the masses in
  a way a frontier subscription never will.

## Accessibility gate

Measured contrast (WCAG relative luminance, shipped hex values):
dark theme ink/background 15.61:1, ink/card 14.33:1, muted/background
6.90:1, muted/card 6.34:1, accent text/card 7.37:1, on-accent/accent
7.96:1. Light theme ink/background 15.47:1, ink/card 16.67:1,
muted/background 7.12:1, muted/card 7.68:1, accent text/card 7.16:1,
on-accent/accent 7.96:1. All above AA 4.5:1 for normal text. Both
themes ship via `prefers-color-scheme`. Meaning never by colour alone:
shapes plus labels in the geometry view, ✓ plus words on chips and
corrections. Tap targets at least 44 px. Percentages that remain are
explained in words in the headline; raw numbers live in the folded full
encoding. Screenshot verification in both themes is still open: no
browser was available in this build environment, so the target phone is
the visual check.

## Verified vs only-the-phone-can-verify

Verified here: JS syntax (`node --check`), plain-label mapping (12
cases), PCA separation on synthetic clusters (within-cluster distance
0.087 vs across 1.274), convex hull, headline copy, both pushes landed,
Pages serving service worker v2 and the new page at 200.

Only the target phone can verify: share-sheet Save actually saving to
Photos, long-press Save Image on the charm result, no more text
highlighting, onboarding chips and correction flow under a thumb,
geometry canvas rendering and legibility on that screen, light/dark
appearance, and whether the story copy is explainable to someone the builder
knows. That last one is the real test.
