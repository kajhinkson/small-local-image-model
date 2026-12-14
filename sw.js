// Offline shell + model cache, with update discipline:
// - HTML is network-first (cache fallback), so a new build lands on the
//   next load instead of being trapped behind a stale cached page.
// - Model/WASM/JS assets are cache-first; they only change with a
//   VERSION bump.
// Bump VERSION whenever assets change.
var VERSION = "keepsake-v4";
var ASSETS = ["labels.js", "encoder-core.js",
  "ort.wasm.min.js", "ort-wasm-simd-threaded.wasm",
  "ort-wasm-simd-threaded.mjs", "mobilenetv2-12-int8.onnx", "manifest.json"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) {
    return c.addAll(ASSETS.concat(["./", "index.html"]));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; })
      .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function isHtml(req, url) {
  return req.mode === "navigate" ||
    url.pathname.endsWith("/") ||
    url.pathname.endsWith(".html");
}
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;
  if (isHtml(e.request, url)) {
    // Network-first: fresh build when online, cached shell when not.
    e.respondWith(fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(VERSION).then(function (c) { c.put("index.html", copy); });
      return res;
    }).catch(function () {
      return caches.match("index.html").then(function (hit) {
        return hit || caches.match("./");
      });
    }));
    return;
  }
  // Cache-first for model/WASM/JS; fill the cache on a miss.
  e.respondWith(caches.match(e.request).then(function (hit) {
    if (hit) return hit;
    return fetch(e.request).then(function (res) {
      var copy = res.clone();
      caches.open(VERSION).then(function (c) { c.put(e.request, copy); });
      return res;
    });
  }));
});
