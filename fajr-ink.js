/* fajr-ink.js — ضمان التباين في ثيم «الفجر»:
   أي نص على سطح غامق يبقى كريمي، وأي نص على سطح فاتح يبقى كحلي.
   مبيغيّرش لون أي نص نِسْبته ٤٫٥:١ أو أكتر، فاللي شغال مبيتلمسش. */
(function () {
  "use strict";
  var CREAM = [244, 240, 232], NAVY = [20, 40, 72], GOLDDARK = [138, 106, 18];
  function px(c) { var m = String(c || "").match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1] : null; }
  function lum(c) { function f(x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); } return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
  function ratio(a, b) { var la = lum(a), lb = lum(b), hi = Math.max(la, lb), lo = Math.min(la, lb); return (hi + 0.05) / (lo + 0.05); }
  function rgb(c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }
  function isGold(c) { return c[0] > 150 && c[1] > 110 && c[2] < 140 && (c[0] - c[2]) > 60; }
  /* الخلفية الفعلية: لو السطح جراديانت، بنحسب متوسط وقفات اللون —
     لأن backgroundColor وقتها شفاف والقياس عليه بيدّي نتيجة غلط. */
  function hexOrRgb(s) {
    s = String(s).trim();
    if (s.charAt(0) === "#") {
      var h = s.slice(1);
      if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
      return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1];
    }
    return px(s);
  }
  function gradAvg(bi) {
    var stops = String(bi).match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)/g) || [];
    var sum = [0, 0, 0], n = 0;
    for (var i = 0; i < stops.length; i++) {
      var c = hexOrRgb(stops[i]);
      if (!c) continue;
      sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2]; n++;
    }
    return n ? [sum[0] / n, sum[1] / n, sum[2] / n, 1] : null;
  }
  function bgOf(el) {
    var e = el;
    while (e && e !== document.documentElement) {
      var cs = getComputedStyle(e);
      var bi = cs.backgroundImage || "none";
      if (/gradient/i.test(bi)) {
        var g = gradAvg(bi);
        if (g) return g;
      }
      if (/url\(/i.test(bi)) return null; /* صورة: مش قادر أقيسها، منلمسش */
      var c = px(cs.backgroundColor);
      if (c && c[3] > 0.6) return c;
      e = e.parentElement;
    }
    return [255, 255, 255, 1];
  }
  function hasText(el) {
    for (var i = 0; i < el.childNodes.length; i++) {
      var n = el.childNodes[i];
      if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) return true;
    }
    return false;
  }
  var busy = false;
  function run() {
    if (busy) return;
    busy = true;
    var isFajr = document.documentElement.getAttribute("data-mt") === "fajr";
    try {
      var els = document.body.querySelectorAll("*"), fixed = 0;
      /* في «الفجر»: ممنوع أي أسود. أي سطح قريب من الأسود يتحوّل لكحلي التطبيق. */
      if (isFajr) {
        for (var s = 0; s < els.length; s++) {
          var se = els[s], sc = px(getComputedStyle(se).backgroundColor);
          if (!sc || sc[3] < 0.9) continue;
          if (sc[0] < 70 && sc[1] < 70 && sc[2] < 70 && lum(sc) < 0.02) {
            se.style.setProperty("background-color", "rgb(20,40,72)", "important");
          }
        }
      }
      for (var i = 0; i < els.length && fixed < 400; i++) {
        var e = els[i];
        if (e.offsetParent === null && e !== document.body) continue;
        if (!hasText(e) && !(e.children.length === 0 && (e.textContent || "").trim())) continue;
        if (/^(SCRIPT|STYLE|CANVAS|SVG|PATH|IMG|VIDEO|INPUT|TEXTAREA)$/.test(e.tagName)) continue;
        /* الأماكن دي القواعد اليدوية مسؤولة عنها (خلفياتها متدرّجة أو صور، والقياس عليها غلط) */
        if (e.closest && e.closest('.vhshade,.viewhead')) continue;
        var cs = getComputedStyle(e);
        var fs = parseFloat(cs.fontSize); if (!(fs >= 10)) continue;
        var col = px(cs.color); if (!col) continue;
        var bg = bgOf(e);
        if (!bg) continue;
        if (ratio(col, bg) >= 4.5) continue;
        var darkBg = lum(bg) < 0.18;
        var want = darkBg ? CREAM : (isGold(col) ? GOLDDARK : NAVY);
        if (ratio(want, bg) < 4.5) want = darkBg ? [251, 247, 241] : [13, 27, 49];
        e.style.setProperty("color", rgb(want), "important");
        fixed++;
      }
    } catch (err) { }
    busy = false;
  }
  var t = null;
  function soon() { if (t) clearTimeout(t); t = setTimeout(run, 450); }
  function boot() {
    run();
    if (window.MutationObserver) {
      var mo = new MutationObserver(soon);
      mo.observe(document.body, { childList: true, subtree: true });
    }
    setInterval(run, 4000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 800);
  window.FAJR_INK = run;
})();
