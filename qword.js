/* qword.js — تظليل الكلمة اللي بتتقرا دلوقتي في صفحة المصحف (بند ٣٨)
   التوقيتات من quran.com (qdc) لنفس التسجيلات اللي على cdn.islamic.network.
   التظليل بيحصل بتغليف الحرف نفسه في span، فالنص بيبقى فوق الخلفية ومقروء. */
(function(){
  "use strict";
  if (window.__qword) return;
  window.__qword = 1;
  var REC = {"ar.alafasy":7, "ar.husary":6, "ar.minshawi":9, "ar.abdulbasitmurattal":2, "ar.abdurrahmaansudais":3};
  var MAP = {}, WAIT = {}, LAST = null, ON = null;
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
  function clear(){
    if (ON) { try { ON.className = "qw"; } catch(e){} }
    ON = null; LAST = null;
  }
  /* بنقسّم حروف السطر لـ spans مرة واحدة بس؛ النص نفسه ما بيتغيرش */
  function split(sp){
    if (sp.getAttribute("data-qws")) return;
    var t = sp.textContent || "", n = t.length;
    if (!n) return;
    var frag = document.createDocumentFragment();
    for (var i = 0; i < n; i++){
      var e = document.createElement("span");
      e.className = "qw";
      e.textContent = t.charAt(i);
      frag.appendChild(e);
    }
    sp.textContent = "";
    sp.appendChild(frag);
    sp.setAttribute("data-qws", "1");
  }
  function paint(key, wi){
    var host = document.getElementById("qtext");
    if (!host) { clear(); return; }
    var spans = host.querySelectorAll('[data-ayah="' + key + '"].qrun');
    if (!spans.length) { clear(); return; }
    /* حروف QCF متخزّنة بالترتيب البصري (يسار→يمين)، فالكلمة رقم wi
       جوه السطر اللي طوله L وبيبدأ عند الكلمة a+1 = الحرف رقم L-(wi-a) */
    var sp = null, off = 0, a = 0;
    for (var i = 0; i < spans.length; i++){
      var L = (spans[i].textContent || "").length;
      if (wi <= a + L) { sp = spans[i]; off = L - (wi - a); break; }
      a += L;
    }
    if (!sp) { clear(); return; }
    split(sp);
    var target = sp.children[off];
    if (!target) { clear(); return; }
    if (ON === target) { LAST = {key:key, wi:wi}; return; }
    if (ON) ON.className = "qw";
    target.className = "qw qw-on";
    ON = target;
    LAST = {key:key, wi:wi};
  }
  function tick(){
    var a = audio();
    if (!a || a.paused || !a.duration) { clear(); return; }
    var k = vkey(); if (!k) { clear(); return; }
    var surah = parseInt(k.split(":")[0], 10);
    load(surah, function(m){
      if (!m || !m[k]) { clear(); return; }
      var v = m[k], dq = (v.t - v.f) / 1000;
      if (!(dq > 0)) { clear(); return; }
      var sc = a.duration / dq, t = a.currentTime, wi = 0;
      for (var i = 0; i < v.s.length; i++){
        var s = (v.s[i][1] - v.f) / 1000 * sc, e = (v.s[i][2] - v.f) / 1000 * sc;
        if (t >= s - 0.08 && t < e + 0.02) { wi = v.s[i][0]; break; }
      }
      if (!wi) { clear(); return; }
      paint(k, wi);
    });
  }
  function bind(){
    var a = audio();
    if (!a) { setTimeout(bind, 700); return; }
    if (a.__qwBound) return;
    a.__qwBound = 1;
    a.addEventListener("timeupdate", tick);
    a.addEventListener("seeked", tick);
    a.addEventListener("pause", clear);
    a.addEventListener("ended", clear);
    a.addEventListener("loadedmetadata", tick);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bind);
  else bind();
})();
