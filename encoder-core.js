/*
 * encoder-core.js — pure measurement functions shared by the web app and
 * the node parity test. Mirrors encoder.py exactly (same rules, same
 * thresholds, calibrated on the same 13 sample images).
 * Input everywhere: {data: Uint8ClampedArray RGBA, width, height}.
 */
(function (global) {
  "use strict";

  function greyArray(img, maxSide) {
    maxSide = maxSide || 512;
    var scale = Math.min(1, maxSide / Math.max(img.width, img.height));
    var w = Math.max(2, Math.round(img.width * scale));
    var h = Math.max(2, Math.round(img.height * scale));
    var out = new Float32Array(w * h);
    for (var y = 0; y < h; y++) {
      var sy = Math.min(img.height - 1, Math.floor(y / scale));
      for (var x = 0; x < w; x++) {
        var sx = Math.min(img.width - 1, Math.floor(x / scale));
        var i = (sy * img.width + sx) * 4;
        out[y * w + x] = 0.299 * img.data[i] + 0.587 * img.data[i + 1] + 0.114 * img.data[i + 2];
      }
    }
    return { data: out, width: w, height: h };
  }

  function blurScore(grey) {
    var w = grey.width, h = grey.height, g = grey.data;
    var n = 0, mean = 0, m2 = 0;
    for (var y = 1; y < h - 1; y++) {
      for (var x = 1; x < w - 1; x++) {
        var i = y * w + x;
        var lap = -4 * g[i] + g[i - w] + g[i + w] + g[i - 1] + g[i + 1];
        n++; var d = lap - mean; mean += d / n; m2 += d * (lap - mean);
      }
    }
    return n ? m2 / n : 0;
  }

  function paletteStats(img) {
    // 128x128 nearest-neighbour sample, same as encoder.py's resize approx.
    var seen = new Set(), codes = new Map(), satSum = 0, white = 0, total = 128 * 128;
    for (var y = 0; y < 128; y++) {
      var sy = Math.min(img.height - 2, Math.floor(y * img.height / 128));
      for (var x = 0; x < 128; x++) {
        var sx = Math.min(img.width - 2, Math.floor(x * img.width / 128));
        // 2x2 block average: closer to PIL's resize in encoder.py, and it
        // keeps near-black photos from collapsing to a UI-sized palette.
        var r = 0, g = 0, b = 0;
        for (var dy = 0; dy < 2; dy++) for (var dx = 0; dx < 2; dx++) {
          var i = ((sy + dy) * img.width + (sx + dx)) * 4;
          r += img.data[i]; g += img.data[i + 1]; b += img.data[i + 2];
        }
        r = Math.round(r / 4); g = Math.round(g / 4); b = Math.round(b / 4);
        seen.add((r << 16) | (g << 8) | b);
        var code = ((r >> 4) << 8) | ((g >> 4) << 4) | (b >> 4);
        codes.set(code, (codes.get(code) || 0) + 1);
        var mx = Math.max(r, g, b), mn = Math.min(r, g, b);
        satSum += (mx - mn) / Math.max(mx, 1);
        if (mn > 235) white++;
      }
    }
    var counts = Array.from(codes.values()).sort(function (a, b) { return a - b; });
    var top8 = counts.slice(-8).reduce(function (s, c) { return s + c; }, 0);
    return {
      unique_colours_128px: seen.size,
      flat_colour_frac: Math.round(top8 / total * 1000) / 1000,
      mean_saturation: Math.round(satSum / total * 1000) / 1000,
      white_frac: Math.round(white / total * 1000) / 1000
    };
  }

  function textPresenceScore(grey, uniqColours) {
    var w = grey.width, h = grey.height, g = grey.data;
    var edgeTotal = 0, edgeInBands = 0;
    for (var y = 0; y < h; y++) {
      var rowEdges = 0;
      for (var x = 0; x < w - 1; x++) {
        if (Math.abs(g[y * w + x + 1] - g[y * w + x]) > 40) rowEdges++;
      }
      var density = rowEdges / (w - 1);
      edgeTotal += rowEdges;
      if (density > 0.01 && density < 0.4) edgeInBands += rowEdges;
    }
    var edgeDensity = edgeTotal / (h * (w - 1));
    var inBands = edgeTotal ? edgeInBands / edgeTotal : 0;
    var paletteFactor = Math.max(0, Math.min(1, 0.95 - uniqColours / 4000));
    var score = paletteFactor * Math.min(1, edgeDensity * 25) * (0.4 + 0.6 * inBands);
    return Math.round(score * 1000) / 1000;
  }

  function phash(img) {
    // 32x32 grey -> DCT-II -> top-left 8x8 vs median -> 64-bit hex.
    var n = 32, g = new Float64Array(n * n);
    for (var y = 0; y < n; y++) {
      var sy = Math.min(img.height - 1, Math.floor(y * img.height / n));
      for (var x = 0; x < n; x++) {
        var sx = Math.min(img.width - 1, Math.floor(x * img.width / n));
        var i = (sy * img.width + sx) * 4;
        g[y * n + x] = 0.299 * img.data[i] + 0.587 * img.data[i + 1] + 0.114 * img.data[i + 2];
      }
    }
    var basis = [];
    for (var k = 0; k < n; k++) {
      basis.push([]);
      for (var t = 0; t < n; t++) basis[k].push(Math.cos((2 * t + 1) * k * Math.PI / (2 * n)));
    }
    // dct = B^T g B  (basis[k][t]); low = top-left 8x8
    var tmp = new Float64Array(n * n), low = [];
    for (var a = 0; a < n; a++) for (var b = 0; b < n; b++) {
      var s = 0; for (var t2 = 0; t2 < n; t2++) s += basis[a][t2] * g[t2 * n + b];
      tmp[a * n + b] = s;
    }
    for (var a2 = 0; a2 < 8; a2++) for (var b2 = 0; b2 < 8; b2++) {
      var s2 = 0; for (var t3 = 0; t3 < n; t3++) s2 += tmp[a2 * n + t3] * basis[b2][t3];
      low.push(s2);
    }
    var sorted = low.slice().sort(function (x, y) { return x - y; });
    var med = (sorted[31] + sorted[32]) / 2;
    var hex = "";
    for (var chunk = 0; chunk < 16; chunk++) {
      var v = 0;
      for (var bit = 0; bit < 4; bit++) v = (v << 1) | (low[chunk * 4 + bit] > med ? 1 : 0);
      hex += v.toString(16);
    }
    return hex;
  }

  function hamming(a, b) {
    var n = 0;
    for (var i = 0; i < 16; i++) {
      var x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
      while (x) { n += x & 1; x >>= 1; }
    }
    return n;
  }

  var SCENE_KEYWORDS = [
    ["landscape", ["valley", "alp", "promontory", "cliff", "volcano", "seashore",
      "lakeside", "geyser", "fountain", "dam", "breakwater", "sandbar", "coral reef", "iceberg"]],
    ["animal", ["dog", "cat", "pug", "retriever", "terrier", "spaniel", "bird", "fish",
      "horse", "turtle", "frog", "butterfly", "bee", "ant", "spider", "snake", "lizard",
      "monkey", "bear", "fox", "wolf", "deer", "rabbit", "squirrel", "elephant", "lion", "tiger"]],
    ["food/drink", ["coffee", "espresso", "pizza", "burger", "sandwich", "cake", "banana",
      "apple", "orange", "lemon", "strawberry", "wine", "beer", "mug", "cup", "plate",
      "bowl", "pretzel", "bagel"]],
    ["vehicle", ["car", "truck", "bus", "bicycle", "motorcycle", "airplane", "ship",
      "boat", "train", "scooter", "minivan", "limousine", "pickup", "sports car", "racer"]],
    ["building/place", ["castle", "church", "mosque", "palace", "library", "restaurant",
      "bakery", "barbershop", "bookshop", "boathouse", "barn", "greenhouse", "lighthouse"]]
  ];

  function sceneBucket(top5) {
    for (var i = 0; i < SCENE_KEYWORDS.length; i++) {
      for (var j = 0; j < top5.length; j++) {
        var label = top5[j].label.toLowerCase();
        for (var k = 0; k < SCENE_KEYWORDS[i][1].length; k++) {
          if (label.indexOf(SCENE_KEYWORDS[i][1][k]) !== -1) return SCENE_KEYWORDS[i][0];
        }
      }
    }
    return "object";
  }

  function imageType(width, height, pal, textScore, hasCameraExif) {
    var aspect = width / height, signals = [];
    var score = { photo: 0, screenshot: 0, document: 0, receipt: 0 };
    if (hasCameraExif) { score.photo += 3; signals.push("camera EXIF present"); }
    var uniq = pal.unique_colours_128px;
    if (uniq > 4000) { score.photo += 3; signals.push(uniq + " unique colours at thumbnail size (continuous-tone)"); }
    else if (uniq > 2000) { score.photo += 2; signals.push(uniq + " unique colours at thumbnail size (in-between, leans photo)"); }
    else { score.screenshot += 2; score.document += 1; signals.push(uniq + " unique colours at thumbnail size (UI/paper palette)"); }
    if (pal.flat_colour_frac > 0.85 && uniq < 2000) {
      score.screenshot += 1; score.document += 1;
      signals.push("flat-colour fraction " + pal.flat_colour_frac.toFixed(2));
    } else if (pal.flat_colour_frac < 0.6) {
      score.photo += 2; signals.push("flat-colour fraction " + pal.flat_colour_frac.toFixed(2) + " (continuous-tone)");
    }
    if (textScore > 0.45) {
      score.document += 1; score.receipt += 1; score.screenshot += 1;
      signals.push("text-band score " + textScore.toFixed(2));
    }
    if (height > width * 1.9 && pal.mean_saturation >= 0.08) {
      score.screenshot += 2; signals.push("tall aspect " + aspect.toFixed(2) + " (phone-screen ratio)");
    }
    if (height > width * 2.4 && pal.mean_saturation < 0.08) {
      score.receipt += 4; signals.push("very tall + near-greyscale (receipt-like)");
    }
    if (pal.white_frac > 0.55 && pal.mean_saturation < 0.08 && aspect > 0.6 && aspect < 1.1) {
      score.document += 3;
      signals.push("white fraction " + pal.white_frac.toFixed(2) + ", page-like aspect " + aspect.toFixed(2));
    }
    if (pal.mean_saturation > 0.12 && uniq < 2000) {
      score.screenshot += 1; signals.push("mean saturation " + pal.mean_saturation.toFixed(2) + " (coloured UI elements)");
    }
    var label = "photo";
    ["photo", "screenshot", "document", "receipt"].forEach(function (k) {
      if (score[k] > score[label]) label = k;
    });
    var total = score.photo + score.screenshot + score.document + score.receipt || 1;
    return { label: label, confidence: Math.round(score[label] / total * 100) / 100, signals: signals };
  }

  function quality(grey) {
    var blur = blurScore(grey), sum = 0, shadow = 0, high = 0, n = grey.data.length;
    for (var i = 0; i < n; i++) {
      var v = grey.data[i]; sum += v;
      if (v < 8) shadow++; if (v > 247) high++;
    }
    var mean = sum / n;
    return {
      blur_laplacian_var: Math.round(blur * 10) / 10,
      sharpness: blur < 60 ? "blurry" : (blur < 200 ? "soft" : "sharp"),
      exposure_mean_0_255: Math.round(mean * 10) / 10,
      exposure: mean < 45 ? "very dark" : mean > 215 ? "blown out" :
        mean < 80 ? "dark" : mean > 180 ? "bright" : "balanced",
      shadow_clip_frac: Math.round(shadow / n * 1000) / 1000,
      highlight_clip_frac: Math.round(high / n * 1000) / 1000
    };
  }

  function cluster(encodings, threshold) {
    threshold = threshold == null ? 10 : threshold;
    var n = encodings.length, parent = [];
    for (var i = 0; i < n; i++) parent.push(i);
    function find(x) { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; }
    for (var a = 0; a < n; a++) for (var b = a + 1; b < n; b++) {
      if (hamming(encodings[a].fingerprint.phash, encodings[b].fingerprint.phash) <= threshold) {
        parent[find(a)] = find(b);
      }
    }
    var groups = {};
    for (var j = 0; j < n; j++) { var r = find(j); (groups[r] = groups[r] || []).push(j); }
    Object.keys(groups).sort().forEach(function (key, cid) {
      var members = groups[key];
      var sharpest = members.reduce(function (best, i) {
        return encodings[i].quality.blur_laplacian_var > encodings[best].quality.blur_laplacian_var ? i : best;
      }, members[0]);
      members.forEach(function (i) {
        encodings[i].cluster = { id: cid, size: members.length, is_sharpest: i === sharpest };
      });
    });
  }

  function unusedSignals(enc) {
    var reasons = [], score = 0;
    if (enc.type.label === "screenshot") { reasons.push("screenshot (usually saved for later, rarely revisited)"); score += 0.35; }
    if (enc.type.label === "document" || enc.type.label === "receipt") {
      reasons.push(enc.type.label + " (reference shot, not a memory)"); score += 0.3;
    }
    if (!enc.file.has_camera_exif) { reasons.push("no camera EXIF (downloaded, forwarded, or captured)"); score += 0.15; }
    if (enc.cluster.size > 1 && !enc.cluster.is_sharpest) {
      reasons.push("burst sibling: 1 of " + enc.cluster.size + " near-duplicates, not the sharpest"); score += 0.4;
    }
    if (enc.quality.sharpness === "blurry") { reasons.push("blurry (Laplacian variance below threshold)"); score += 0.25; }
    if (enc.quality.exposure === "very dark" || enc.quality.exposure === "blown out") {
      reasons.push("exposure: " + enc.quality.exposure); score += 0.15;
    }
    return { score: Math.round(Math.min(score, 1) * 100) / 100, reasons: reasons,
             method: "v0 heuristic over type/cluster/quality/EXIF" };
  }

  var api = { greyArray: greyArray, blurScore: blurScore, paletteStats: paletteStats,
    textPresenceScore: textPresenceScore, phash: phash, hamming: hamming,
    sceneBucket: sceneBucket, imageType: imageType, quality: quality,
    cluster: cluster, unusedSignals: unusedSignals };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.EncoderCore = api;
})(typeof window !== "undefined" ? window : globalThis);
