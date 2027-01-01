/* contrast-ink.js (fajr-ink.js) — حرس التباين:
   أي نص نِسْبته أقل من ٤٫٥:١ ضد الخلفية الفعلية بيتقلب لكريمي على الغامق أو كحلي على الفاتح.
   بيشتغل على كل الثيمات، وبيتابع الشاشات اللي بتترسم بعد التحميل بـMutationObserver. */
(function () {
  "use strict";
  var CREAM = [244, 240, 232], NAVY = [20, 40, 72], GOLDDARK = [138, 106, 18], WHITEC = [251, 247, 241], DARK = [13, 27, 49];

  function px(c) { var m = String(c || "").match(/[\d.]+/g); return m ? [+m[0], +m[1], +m[2], m.length > 3 ? +m[3] : 1] : null; }
  function lum(c) { function f(x) { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); } return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
  function ratio(a, b) { var la = lum(a), lb = lum(b), hi = Math.max(la, lb), lo = Math.min(la, lb); return (hi + 0.05) / (lo + 0.05); }
  function rgb(c) { return "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")"; }
  function isGold(c) { return c[0] > 150 && c[1] > 110 && c[2] < 140 && (c[0] - c[2]) > 60; }
  function hexOrRgb(s) {
    s = String(s).trim();
    if (s.charAt(0) === "#") { var h = s.slice(1); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16), 1]; }
    return px(s);
  }
  function gradAvg(bi) {
    var stops = String(bi).match(/#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)/g) || [];
    var sum = [0, 0, 0], n = 0;
    for (var i = 0; i < stops.length; i++) { var c = hexOrRgb(stops[i]); if (!c) continue; sum[0] += c[0]; sum[1] += c[1]; sum[2] += c[2]; n++; }
    return n ? [sum[0] / n, sum[1] / n, sum[2] / n, 1] : null;
  }
  /* الخلفية الفعلية: أول سطح معتم في السلسلة؛ الجراديانت بنحسب متوسط وقفاته. */
  function bgOf(el) {
    var e = el;
    while (e && e !== document.documentElement) {
      var cs = getComputedStyle(e);
      var bi = cs.backgroundImage || "none";
      if (/gradient/i.test(bi)) { var g = gradAvg(bi); if (g) return g; }
      if (/url\(/i.test(bi)) return null;
      var c = px(cs.backgroundColor);
      if (c && c[3] > 0.6) return c;
      e = e.parentElement;
    }
    return [255, 255, 255, 1];
  }
  function hidden(el) {
    if (el.getAttribute && el.getAttribute("aria-hidden") === "true") return true;
    if (el.closest && el.closest(".sr-only,[hidden]")) return true;
    var cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || parseFloat(cs.opacity) === 0) return true;
    return false;
  }
  function ownText(el) {
    for (var i = 0; i < el.childNodes.length; i++) { var n = el.childNodes[i]; if (n.nodeType === 3 && n.nodeValue && n.nodeValue.trim()) return true; }
    return false;
  }
  var fails = [];
  function fixOne(el) {
    if (/^(SCRIPT|STYLE|CANVAS|SVG|PATH|IMG|VIDEO|INPUT|TEXTAREA|BR|HR)$/.test(el.tagName)) return;
    if (!ownText(el)) return;
    if (el.closest && el.closest(".vhshade,.viewhead")) return;
    var cs = getComputedStyle(el);
    if (!(parseFloat(cs.fontSize) >= 10)) return;
    if (hidden(el)) return;
    var col = px(cs.color); if (!col || col[3] < 0.2) return;
    var bg = bgOf(el); if (!bg) return;
    if (ratio(col, bg) >= 4.5) return;
    var darkBg = lum(bg) < 0.18;
    var want = darkBg ? CREAM : (isGold(col) ? GOLDDARK : NAVY);
    if (ratio(want, bg) < 4.5) want = darkBg ? WHITEC : DARK;
    if (ratio(want, bg) < 4.5) { fails.push({ cls: String(el.className || "").slice(0, 30), c: cs.color, bg: rgb(bg), t: (el.textContent || "").slice(0, 20) }); return; }
    el.style.setProperty("color", rgb(want), "important");
  }

  function fixIcon(el) {
    if (!/^(BUTTON|A)$/.test(el.tagName) && el.getAttribute("role") !== "button") return;
    if (!el.querySelector || !el.querySelector("svg,i,img")) return;
    if (ownText(el)) return;
    if (hidden(el)) return;
    var cs = getComputedStyle(el);
    var col = px(cs.color); if (!col || col[3] < 0.2) return;
    var bg = bgOf(el); if (!bg) return;
    var want = lum(bg) < 0.18 ? CREAM : NAVY;
    if (ratio(want, bg) < 3) return;
    if (ratio(col, bg) < 3) el.style.setProperty("color", rgb(want), "important");
    var svg = el.querySelector("svg");
    if (svg) {
      var nodes = [svg].concat([].slice.call(svg.querySelectorAll("*")));
      for (var k = 0; k < nodes.length; k++) {
        var nd = nodes[k], ns = getComputedStyle(nd);
        var st = px(ns.stroke), fl = px(ns.fill);
        if (st && st[3] > 0.2 && ratio(st, bg) < 3) nd.style.setProperty("stroke", rgb(want), "important");
        if (fl && fl[3] > 0.2 && ratio(fl, bg) < 3) nd.style.setProperty("fill", rgb(want), "important");
      }
    }
  }
  function scrub(root) {
    try {
      var host = root || document.body; if (!host) return;
      var w = document.createTreeWalker(host, NodeFilter.SHOW_TEXT, null, false);
      var n;
      while ((n = w.nextNode())) {
        var v = n.nodeValue;
        if (!v) continue;
        if (v.indexOf("undefined") < 0 && v.indexOf("NaN") < 0) continue;
        var t = v.replace(/\bundefined\b/g, "").replace(/\bNaN\b/g, "");
        if (t !== v) n.nodeValue = t;
      }
    } catch (e) { }
  }
  var busy = false;
  function run(root) {
    if (busy) return;
    busy = true;
    try {
      var els = (root || document.body).querySelectorAll("*");
      for (var i = 0; i < els.length; i++) { fixOne(els[i]); fixIcon(els[i]); }
      scrub(root);
    } catch (e) { }
    busy = false;
  }
  var t = null;
  function soon(muts) {
    if (t) clearTimeout(t);
    t = setTimeout(function () {
      if (!muts || !muts.length) { run(); return; }
      var roots = [];
      muts.forEach(function (m) {
        if (m.type === "attributes") { if (m.target && m.target.nodeType === 1) roots.push(m.target); }
        else { for (var i = 0; i < m.addedNodes.length; i++) { var n = m.addedNodes[i]; if (n.nodeType === 1) roots.push(n); } }
      });
      if (!roots.length) { run(); return; }
      roots.slice(0, 60).forEach(function (r) { run(r); if (r.parentElement) run(r.parentElement); });
    }, 100);
  }
  function boot() {
    run();
    if (window.MutationObserver) {
      var mo = new MutationObserver(soon);
      try { mo.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "style", "data-mt", "hidden", "aria-hidden"] }); } catch (e) { }
    }
    setInterval(function () { run(); }, 5000);
    window.__INKFAIL = function () { return fails.slice(0, 50); };
    window.FAJR_INK = function () { run(); };
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else setTimeout(boot, 500);
})();
