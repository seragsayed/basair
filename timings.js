/* =========================================================================
   timings.js — تظليل الآية اللي بتتقرا مع التلاوة (v1)
   -------------------------------------------------------------------------
   بيقرا data/timings/{bundle}.json.gz (مولّد من mp3quran v4: صف لكل آية
   [رقم الآية, بداية ms, نهاية ms]، والبسملة آية ٠ مدمجة مع الآية ١).
   وبيحرّك التظليل مع صوت «تلاوات كاملة» (#axAudio) على شاشة النص.
   مفيش أي نص ديني مكتوب هنا — أرقام بس.
   ========================================================================= */
(function () {
  "use strict";
  var MEM = {}, ASK = {}, lastKey = "", curEl = null;

  function $(id) { return document.getElementById(id); }

  function accent() {
    var cs = getComputedStyle(document.documentElement);
    var v = cs.getPropertyValue("--acc") || cs.getPropertyValue("--accent") || cs.getPropertyValue("--brand");
    v = (v || "").trim();
    return v || "#142848";
  }
  function rgba(h, a) {
    var m = /^#([0-9a-f]{6})$/i.exec(String(h || "").trim());
    if (!m) return "rgba(46,154,144," + a + ")";
    var n = parseInt(m[1], 16);
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + a + ")";
  }
  function css() {
    if ($("qtCss")) return;
    var a = accent();
    document.documentElement.style.setProperty("--qtbg", rgba(a, 0.42));
    document.documentElement.style.setProperty("--qtbd", rgba(a, 0.62));
    var st = document.createElement("style");
    st.id = "qtCss";
    st.textContent = "#view-quran [data-ayah].qtn{border-radius:8px;background:var(--qtbg);" +
      "box-shadow:inset 0 0 0 2px var(--qtbd);transition:background .15s linear}";
    (document.head || document.documentElement).appendChild(st);
  }

  /* القارئ والسورة من مصدر الصوت نفسه — مش من حالة مخزّنة */
  function current() {
    var ax = $("axAudio");
    if (!ax) return null;
    var src = ax.getAttribute("src") || "";
    if (!src) return null;
    var m = /\/(\d{3})\.mp3(?:\?|$)/.exec(src);
    if (!m) return null;
    var recs = window.AX_RECITERS || [];
    for (var i = 0; i < recs.length; i++) {
      if (src.indexOf(recs[i].server) === 0) return { rid: recs[i].id, s: parseInt(m[1], 10), ax: ax };
    }
    return null;
  }

  /* الحزم محفوظة gzip في data/timings/ — نقرا index.json ونجيب ملف المقرئ ونفكّه */
  var IDX = null, IDXASK = null, BG = {}, BASK = {};
  function bundleIndex(cb) {
    if (IDX) { cb(IDX); return; }
    if (IDXASK) { IDXASK.push(cb); return; }
    IDXASK = [cb];
    var done = function (j) {
      if (j) IDX = j;
      var q = IDXASK || []; IDXASK = null;
      q.forEach(function (f) { try { f(IDX || null); } catch (e) { } });
    };
    try {
      fetch("data/timings/index.json", { cache: "force-cache" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(done).catch(function () { done(null); });
    } catch (e) { done(null); }
  }
  function gunzipJson(buf) {
    if (!("DecompressionStream" in window)) return Promise.resolve(null);
    try {
      var st = new Blob([buf]).stream().pipeThrough(new DecompressionStream("gzip"));
      return new Response(st).json();
    } catch (e) { return Promise.resolve(null); }
  }
  /* يرجّع { "1": [[n,start,end],...], ... } زي اللي tick() بيتوقعه */
  function bundle(rid, cb) {
    if (BG[rid]) { cb(BG[rid]); return; }
    if (BASK[rid]) { BASK[rid].push(cb); return; }
    BASK[rid] = [cb];
    var done = function (j) {
      if (j) BG[rid] = j;
      var q = BASK[rid] || []; delete BASK[rid];
      q.forEach(function (f) { try { f(j || null); } catch (e) { } });
    };
    bundleIndex(function (idx) {
      var e = idx && idx.map ? idx.map[rid] : null;
      if (!e || !e.file) { done(null); return; }
      fetch(e.file, { cache: "force-cache" })
        .then(function (r) { return r.ok ? r.arrayBuffer() : null; })
        .then(function (b) { return b ? gunzipJson(b) : null; })
        .then(function (j) {
          if (!j || !j.surahs) { done(null); return; }
          var out = {};
          for (var k in j.surahs) {
            if (!Object.prototype.hasOwnProperty.call(j.surahs, k)) continue;
            var ay = (j.surahs[k] || {}).ayahs || [];
            var rows = [];
            for (var i = 0; i < ay.length; i++) rows.push([ay[i].n, ay[i].start, ay[i].end]);
            if (rows.length) out[String(k)] = rows;
          }
          done(out);
        }).catch(function () { done(null); });
    });
  }

  function load(rid, cb) {
    if (MEM[rid]) { cb(MEM[rid]); return; }
    if (ASK[rid]) { ASK[rid].push(cb); return; }
    ASK[rid] = [cb];
    var done = function (j) {
      if (j) MEM[rid] = j;
      var q = ASK[rid] || []; delete ASK[rid];
      q.forEach(function (f) { try { f(j || null); } catch (e) { } });
    };
    try {
      bundle(rid).then(done).catch(function () { done(null); });
    } catch (e) { done(null); }
  }

  function pick(rows, ms) {
    var lo = 0, hi = rows.length - 1;
    while (lo <= hi) {
      var mid = (lo + hi) >> 1, r = rows[mid];
      if (ms < r[1]) hi = mid - 1;
      else if (ms >= r[2]) lo = mid + 1;
      else return r;
    }
    return hi >= 0 ? rows[hi] : null;
  }


  /* ================= بند ٤٤: تزامن كلمة بكلمة ================= */
  var V4 = { basit: 51, husary: 113, minshawi: 107, afasy: 118, maher: 97, sudais: 52,
    shuraim: 30, alijaber: 74, ayyub: 104, saadghamdi: 29, ajmi: 5, yaserdosari: 89,
    shatri: 4, banna: 116, mustafaisamil: 120, tablawi: 101 };
  var W = {};          /* rid|surah -> rows */
  var WASK = {};
  var NO = {};         /* rid|surah -> غير مدعوم (مفيش word-timings) — مش بنعيد الطلب */
  var band = null, bandKey = "";

  function loadWords(rid, s, cb) {
    var k = rid + "|" + s;
    if (W[k]) { cb(W[k]); return; }
    if (NO[k]) { cb(null); return; }   /* قارئ/سورة مش مدعومين: بنسكت من غير أي طلب تاني */
    if (WASK[k]) { WASK[k].push(cb); return; }
    WASK[k] = [cb];
    var done = function (rows) {
      if (rows) W[k] = rows; else NO[k] = true;
      var q = WASK[k] || []; delete WASK[k];
      q.forEach(function (f) { try { f(rows || null); } catch (e) { } });
    };
    var id = V4[rid];
    if (!id) { NO[k] = true; done(null); return; }
    try {
      fetch("https://api.mp3quran.net/v4/recitations/" + id + "/surahs/" + s + "/word-timings")
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (j) { done(j && j.data && j.data.words ? j.data.words : null); })
        .catch(function () { done(null); });
    } catch (e) { done(null); }
  }

  /* الشريط بيتحسب من نطاق الكلمة نفسه — مفيش أي تغيير في نص الصفحة أو خطها */
  function bandEl() {
    if (band && document.body.contains(band)) return band;
    band = document.createElement("div");
    band.id = "qtBand";
    band.style.cssText = "position:fixed;pointer-events:none;z-index:5;border-radius:5px;" +
      "background:rgba(46,154,144,.34);box-shadow:inset 0 0 0 1px rgba(46,154,144,.60);display:none";
    document.body.appendChild(band);
    return band;
  }

  function textNodes(el) {
    var out = [], w = document.createTreeWalker(el, 4, null, false), n;
    while ((n = w.nextNode())) out.push(n);
    return out;
  }

  function ayahTokens(els) {
    var toks = [];
    for (var i = 0; i < els.length; i++) {
      var nodes = textNodes(els[i]);
      for (var j = 0; j < nodes.length; j++) {
        var t = nodes[j].nodeValue || "", cur = null;
        for (var c = 0; c < t.length; c++) {
          var ch = t.charAt(c);
          if (/\s/.test(ch)) { if (cur) { toks.push(cur); cur = null; } }
          else {
            if (!cur) cur = { n: nodes[j], s: c, e: c + 1 };
            else cur.e = c + 1;
          }
        }
        if (cur) { toks.push(cur); cur = null; }
      }
    }
    return toks;
  }

  /* بيرجّع نطاق كلمة واحدة بالظبط من الرسم — ولو ترقيم المزوّد مختلف عن تقسيم
     الرسم بنربط بالنسبة عشان الشريط ما يقعش على أكتر من كلمة */
  function wordRangeFrom(els, apiIdx, apiTotal) {
    var toks = ayahTokens(els);
    if (!toks.length) return null;
    var M = toks.length, N = apiTotal || M, k;
    if (N <= 1 || M <= 1) k = 0;
    else if (N === M) k = apiIdx - 1;
    else k = Math.round((apiIdx - 1) * (M - 1) / (N - 1));
    if (k < 0) k = 0;
    if (k > M - 1) k = M - 1;
    var w = toks[k];
    try {
      var r = document.createRange();
      r.setStart(w.n, w.s); r.setEnd(w.n, w.e);
      return r;
    } catch (e) { return null; }
  }

  function paintWord(els, s, a, ms) {
    var c = current(); if (!c) return;
    loadWords(c.rid, s, function (rows) {
      if (!rows) return;
      var idx = -1, total = 0;
      for (var i = 0; i < rows.length; i++) {
        var r = rows[i];
        if (r[0] !== a) continue;
        if (r[1] > total) total = r[1];
        if (idx < 0 && ms >= r[2] && ms < r[3]) idx = r[1];
      }
      if (idx < 0) { if (band) band.style.display = "none"; bandKey = ""; return; }
      var key = s + ":" + a + ":" + idx;
      if (key === bandKey) return;
      var rng = wordRangeFrom(els, idx, total);
      if (!rng) return;
      var rect = rng.getBoundingClientRect();
      if (!rect || !rect.width) return;
      var b = bandEl();
      b.style.display = "block";
      b.style.left = rect.left + "px";
      b.style.top = rect.top + "px";
      b.style.width = rect.width + "px";
      b.style.height = rect.height + "px";
      bandKey = key;
    });
  }

  function clear() {
    if (curEl && curEl.length) {
      for (var ci = 0; ci < curEl.length; ci++) { try { curEl[ci].classList.remove("qtn"); } catch (e) { } }
    } else if (curEl) { try { curEl.classList.remove("qtn"); } catch (e) { } }
    curEl = null; lastKey = "";
    if (band) { band.style.display = "none"; }
    bandKey = "";
  }

  function mark(s, a) {
    var key = s + ":" + a;
    if (key === lastKey && curEl && curEl.length && document.body.contains(curEl[0])) return;
    clear();
    lastKey = key;
    /* التظليل لازم يقع على كل أجزاء الآية: مقاطع النص + وردة الرقم */
    var els = document.querySelectorAll('#view-quran [data-ayah="' + key + '"]');
    if (!els.length) els = document.querySelectorAll('#qtext [data-ayah="' + key + '"]');
    var best = null, bestLen = -1;
    for (var i = 0; i < els.length; i++) {
      els[i].classList.add("qtn");
      var L = (els[i].textContent || "").trim().length;
      if (L > bestLen) { bestLen = L; best = els[i]; }
    }
    curEl = els.length ? els : null;
    if (els.length) { try { paintWord(els, s, a, lastMs); } catch (e) { } }
  }

  var lastMs = 0;
  function tick() {
    var c = current();
    if (!c) { clear(); return; }
    if (c.ax.paused) { clear(); return; }
    load(c.rid, function (j) {
      if (!j) return;
      var rows = j[String(c.s)];
      if (!rows || !rows.length) return;
      lastMs = Math.round(c.ax.currentTime * 1000);
      var r = pick(rows, lastMs);
      if (r) {
        mark(c.s, r[0]);
        if (curEl && curEl.length) { try { paintWord(curEl, c.s, r[0], lastMs); } catch (e) { } }
      }
    });
  }

  function boot() {
    css();
    setInterval(tick, 400);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) tick(); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
