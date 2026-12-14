// Cache the shell + model on first load so the encoder works offline
// from the home screen. Bump VERSION to invalidate.
var VERSION = "encoder-v2";
var ASSETS = ["./", "index.html", "labels.js", "encoder-core.js",
  "ort.wasm.min.js", "ort-wasm-simd-threaded.wasm",
  "ort-wasm-simd-threaded.mjs", "mobilenetv2-12-int8.onnx", "manifest.json"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ASSETS); })
    .then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  e.respondWith(caches.match(e.request).then(function (hit) {
    return hit || fetch(e.request);
  }));
});
