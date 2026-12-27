/* qword.js — تظليل الكلمة اللي بتتقرا دلوقتي في صفحة المصحف (بند ٣٨) */
(function(){
  "use strict";
  if (window.__qword) return;
  window.__qword = 1;
  var REC = {"ar.alafasy":7, "ar.husary":6, "ar.minshawi":9, "ar.abdulbasitmurattal":2, "ar.abdurrahmaansudais":3};
  var MAP = {}, WAIT = {}, BOX = null, LAST = null, RAFL = 0;
  function qstate(){ try { return (window.QR && QR.state && QR.state().S.quran) || null; } catch(e){ return null; } }
  function rid(){ var q = qstate(); return (q && REC[q.reciter]) ? REC[q.reciter] : null; }
  function vkey(){ var q = qstate(); if (!q || !q.surah || !q.ayah) return null; return q.surah + ":" + q.ayah; }
  function audio(){ return window.qAudio || null; }
  function load(surah, cb){
    var r = rid(); if (!r) { cb(null); return; }
    var k = r + ":" + surah;
    if (MAP[k]) { cb(MAP[k]); return; }
    if (WAIT[k]) { WAIT[k].push(cb); return; }
    WAIT[k] = [cb];
    var done = function(m){ var q = WAIT[k] || []; delete WAIT[k]; if (m) MAP[k] = m; for (var i = 0; i < q.length; i++) { try { q[i](m); } catch(e){} } };
    try {
      fetch("https://api.qurancdn.com/api/qdc/audio/reciters/" + r + "/audio_files?chapter=" + surah + "&segments=true", {cache:"force-cache"})
        .then(function(x){ return x.json(); })
        .then(function(j){
          var m = {}, af = (j.audio_files || [])[0] || {}, vt = af.verse_timings || [];
          for (var i = 0; i < vt.length; i++){ var v = vt[i]; if (v.segments && v.segments.length) m[v.verse_key] = {f:v.timestamp_from, t:v.timestamp_to, s:v.segments}; }
          done(m);
        })
        .catch(function(){ done(null); });
    } catch(e) { done(null); }
  }
  function box(){ if (BOX && BOX.parentNode) return BOX; BOX = document.createElement("div"); BOX.id = "qword-box"; document.body.appendChild(BOX); return BOX; }
  function hide(){ LAST = null; if (BOX) BOX.style.display = "none"; }
  function paint(key, wi){
    LAST = {key:key, wi:wi};
    var host = document.getElementById("qtext");
    if (!host) { hide(); return; }
    var spans = host.querySelectorAll('[data-ayah="' + key + '"].qrun');
    if (!spans.length) { hide(); return; }
    var idx = wi - 1, node = null, off = 0, acc = 0;
    for (var i = 0; i < spans.length; i++){
      var t = spans[i].textContent || "";
      if (idx < acc + t.length) { node = spans[i].firstChild; off = idx - acc; break; }
      acc += t.length;
    }
    if (!node || node.nodeType !== 3 || off < 0 || off >= node.length) { hide(); return; }
    var rg = document.createRange();
    rg.setStart(node, off); rg.setEnd(node, off + 1);
    var rs = rg.getClientRects();
    if (!rs.length) { hide(); return; }
    var r = rs[0];
    if (!r.width || !r.height) { hide(); return; }
    var b = box();
    b.style.display = "block";
    b.style.left = Math.round(r.left - 2) + "px";
    b.style.top = Math.round(r.top - 1) + "px";
    b.style.width = Math.round(r.width + 4) + "px";
    b.style.height = Math.round(r.height + 2) + "px";
  }
  function tick(){
    var a = audio();
    if (!a || a.paused || !a.duration) { hide(); return; }
    var k = vkey(); if (!k) { hide(); return; }
    var surah = parseInt(k.split(":")[0], 10);
    load(surah, function(m){
      if (!m || !m[k]) { hide(); return; }
      var v = m[k], dq = (v.t - v.f) / 1000;
      if (!(dq > 0)) { hide(); return; }
      var sc = a.duration / dq, t = a.currentTime, wi = 0;
      for (var i = 0; i < v.s.length; i++){
        var s = (v.s[i][1] - v.f) / 1000 * sc, e = (v.s[i][2] - v.f) / 1000 * sc;
        if (t >= s - 0.08 && t < e + 0.02) { wi = v.s[i][0]; break; }
      }
      if (!wi) { hide(); return; }
      paint(k, wi);
    });
  }
  function onScroll(){ if (!LAST || RAFL) return; RAFL = 1; setTimeout(function(){ RAFL = 0; if (LAST) paint(LAST.key, LAST.wi); }, 90); }
  function bind(){
    var a = audio();
    if (!a) { setTimeout(bind, 700); return; }
    if (a.__qwBound) return;
    a.__qwBound = 1;
    a.addEventListener("timeupdate", tick);
    a.addEventListener("seeked", tick);
    a.addEventListener("pause", hide);
    a.addEventListener("ended", hide);
    a.addEventListener("loadedmetadata", tick);
    window.addEventListener("scroll", onScroll, true);
    document.addEventListener("scroll", onScroll, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
