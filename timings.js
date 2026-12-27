/* =========================================================================
   timings.js — تظليل الآية اللي بتتقرا مع التلاوة (v1)
   -------------------------------------------------------------------------
   بيقرا timings/{reciter}.ayahs.json (مولّد من mp3quran v4: صف لكل آية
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
    return v || "#2E9A90";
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
    document.documentElement.style.setProperty("--qtbg", rgba(a, 0.16));
    document.documentElement.style.setProperty("--qtbd", rgba(a, 0.34));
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
      fetch("timings/" + rid + ".ayahs.json", { cache: "force-cache" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(done).catch(function () { done(null); });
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

  function clear() {
    if (curEl) { try { curEl.classList.remove("qtn"); } catch (e) { } }
    curEl = null; lastKey = "";
  }

  function mark(s, a) {
    var key = s + ":" + a;
    if (key === lastKey && curEl && document.body.contains(curEl)) return;
    clear();
    lastKey = key;
    var el = document.querySelector('#view-quran [data-ayah="' + key + '"]') ||
             document.querySelector('#qtext [data-ayah="' + key + '"]');
    if (el) { el.classList.add("qtn"); curEl = el; }
  }

  function tick() {
    var c = current();
    if (!c) { clear(); return; }
    if (c.ax.paused) { clear(); return; }
    load(c.rid, function (j) {
      if (!j) return;
      var rows = j[String(c.s)];
      if (!rows || !rows.length) return;
      var r = pick(rows, Math.round(c.ax.currentTime * 1000));
      if (r) mark(c.s, r[0]);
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
