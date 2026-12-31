/* stories-sync.js — تظليل الكلمة اللي بتتقال مع صوت حلقة القصة.
   مستقل تمامًا: بيقرأ audio/stories/<id>.times.json ويلوّن الكلمة المطابقة جوه #storyBody.
   لو مفيش ملف توقيتات للحلقة، مبيعملش أي حاجة. */
(function () {
  "use strict";
  var HL = "#E0B024", INK = "#142848";
  var cache = {}, key = "", map = null, idx = -1, curSpan = null;

  function strip(w) {
    return String(w || "")
      .replace(/[\u064B-\u0652\u0670\u0640\u06D6-\u06ED\u08F0-\u08F2]/g, "")
      .replace(/[^\u0621-\u064A\u0671]/g, "");
  }
  function audioEl() { return document.getElementById("storyAudio"); }
  function bodyEl() { return document.getElementById("storyBody"); }
  function epId(a) {
    var s = (a && (a.currentSrc || a.src)) || "";
    var m = /\/audio\/stories\/([^\/?#]+)\.mp3/i.exec(s);
    return m ? m[1] : "";
  }
  function wrapWords(root) {
    var spans = [];
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(function (tn) {
      if (!tn.nodeValue || !tn.nodeValue.trim()) return;
      var parts = tn.nodeValue.split(/(\s+)/);
      var frag = document.createDocumentFragment();
      parts.forEach(function (p) {
        if (!p) return;
        if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
        var sp = document.createElement("span");
        sp.className = "ss-w";
        sp.textContent = p;
        frag.appendChild(sp);
        spans.push(sp);
      });
      tn.parentNode.replaceChild(frag, tn);
    });
    return spans;
  }
  function align(spans, words) {
    var out = [], i = 0, j = 0;
    while (i < spans.length && j < words.length) {
      var a = strip(spans[i].textContent), b = strip(words[j].w);
      if (!a) { i++; continue; }
      if (!b) { j++; continue; }
      if (a === b) { out.push({ span: spans[i], t: words[j].t }); i++; j++; continue; }
      if (b.indexOf(a) === 0 || a.indexOf(b) === 0) { out.push({ span: spans[i], t: words[j].t }); i++; j++; continue; }
      /* مش متطابقين: نجرّب نتخطى كلمة من النص المكتوب الأول */
      var k = i + 1, found = -1;
      while (k < spans.length && k < i + 6) { if (strip(spans[k].textContent) === b) { found = k; break; } k++; }
      if (found >= 0) { i = found; continue; }
      j++;
    }
    return out;
  }
  function clear() {
    if (curSpan) { curSpan.style.backgroundColor = ""; curSpan.style.color = ""; curSpan.style.borderRadius = ""; }
    curSpan = null;
  }
  function build() {
    var body = bodyEl();
    if (!body || !map || !map.length) return;
    var spans = wrapWords(body);
    var aligned = align(spans, map);
    window.__SS = { spans: spans, aligned: aligned };
    idx = -1;
    clear();
  }
  function tick() {
    var a = audioEl(), al = window.__SS && window.__SS.aligned;
    if (!a || !al || !al.length) return;
    var t = a.currentTime, n = -1;
    for (var i = 0; i < al.length; i++) { if (al[i].t <= t + 0.02) n = i; else break; }
    if (n === idx) return;
    idx = n;
    clear();
    if (n < 0) return;
    var sp = al[n].span;
    sp.style.backgroundColor = HL;
    sp.style.color = INK;
    sp.style.borderRadius = "4px";
    curSpan = sp;
    try {
      var r = sp.getBoundingClientRect();
      if (r.top < 90 || r.bottom > innerHeight - 120) sp.scrollIntoView({ block: "center", behavior: "smooth" });
    } catch (e) { }
  }
  function load(id) {
    if (!id) return;
    if (key === id) return;
    key = id; map = null; idx = -1; clear();
    if (cache[id]) { map = cache[id]; build(); return; }
    fetch("./audio/stories/" + id + ".times.json", { cache: "force-cache" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.words || key !== id) return;
        cache[id] = j.words;
        map = j.words;
        build();
      })
      .catch(function () { });
  }
  /* Cloudflare Pages بيرجّع 206 لكن من غير Accept-Ranges، وكروم بيعتبر الملف غير قابل للسحب.
     الحل: نحمّل الملف blob محلي ونبدّل src — الـblob دايمًا قابل للسحب. */
  function ensureSeekable(a) {
    if (!a || a.__ssBlob) return;
    var src = a.currentSrc || a.src || "";
    if (!src || /^blob:/i.test(src)) return;
    if (a.seekable && a.seekable.length && a.seekable.end(0) > 0) return;
    a.__ssBlob = true;
    var t0 = a.currentTime || 0, wasPlaying = !a.paused;
    fetch(src, { cache: "force-cache" })
      .then(function (r) { return r.ok ? r.blob() : null; })
      .then(function (b) {
        if (!b) { a.__ssBlob = false; return; }
        var url = URL.createObjectURL(b);
        var onMeta = function () {
          a.removeEventListener("loadedmetadata", onMeta);
          try { if (t0 > 0) a.currentTime = t0; } catch (e) { }
          if (wasPlaying) { try { a.play(); } catch (e) { } }
        };
        a.addEventListener("loadedmetadata", onMeta);
        a.src = url;
        try { a.load(); } catch (e) { }
      })
      .catch(function () { a.__ssBlob = false; });
  }
  function check() {
    var a = audioEl();
    if (!a) return;
    var id = epId(a);
    if (id && id !== key) load(id);
    if (id) ensureSeekable(a);
  }
  setInterval(check, 700);
  setInterval(tick, 120);
  document.addEventListener("timeupdate", tick, true);
  if (window.MutationObserver) {
    var mo = new MutationObserver(function () { check(); });
    try { mo.observe(document.body, { childList: true, subtree: true }); } catch (e) { }
  }
})();
