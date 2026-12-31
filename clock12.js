/* clock12.js — نظام الوقت ١٢/٢٤ ساعة.
   الافتراضي ١٢ ساعة، والإعداد في «الإعدادات» ويطبّق على كل وقت في التطبيق. */
(function () {
  "use strict";
  var KEY = "qr_h24";
  function is24() { try { return localStorage.getItem(KEY) === "1"; } catch (e) { return false; } }
  function set24(v) { try { localStorage.setItem(KEY, v ? "1" : "0"); } catch (e) { } }
  function hm(h, m) {
    h = Number(h); m = Number(m);
    if (!isFinite(h)) return "—";
    if (!isFinite(m)) m = 0;
    var mm = (m < 10 ? "0" : "") + m;
    if (is24()) return (h < 10 ? "0" : "") + h + ":" + mm;
    var suffix = h >= 12 ? "م" : "ص";
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ":" + mm + " " + suffix;
  }
  window.QR12 = { is24: is24, set24: set24, hm: hm };

  /* إعادة كتابة الأوقات المعروضة نفسها — لأن بعض القوايم بتترسم قبل تحميل الملف ده */
  var SEL = "#plist .pitem .t, #nextTime, .p26-j-time, .vf-stamp-time, #qiblaDeg";
  function norm(txt) {
    var t = String(txt || "").trim();
    var m = /^(\d{1,2}):(\d{2})(?:\s*(ص|م))?$/.exec(t);
    if (!m) return null;
    var h = Number(m[1]);
    if (m[3]) { h = h % 12; if (m[3] === "م") h += 12; }
    return { h: h, m: Number(m[2]) };
  }
  function retime() {
    var nodes = document.querySelectorAll(SEL);
    Array.prototype.forEach.call(nodes, function (el) {
      /* نحفظ الأصل ٢٤ ساعة مرة واحدة، وأي إعادة تحويل تقرأ الأصل لا الناتج */
      if (!el.dataset.qr12src) {
        var v0 = norm(el.textContent);
        if (!v0) return;
        el.dataset.qr12src = v0.h + ":" + v0.m;
      }
      var sp = String(el.dataset.qr12src).split(":");
      var v = { h: Number(sp[0]), m: Number(sp[1]) };
      if (!isFinite(v.h)) return;
      var out = hm(v.h, v.m);
      /* في شريط المواقيت المساحة ضيقة: من غير مسافة قبل ص/م */
      if (el.closest && el.closest("#hmPrayers")) out = out.replace(/\s([\u0635\u0645])$/, "$1");
      if (el.textContent !== out) el.textContent = out;
    });
  }
  var obs = null;
  function watch() {
    if (obs || !window.MutationObserver) return;
    obs = new MutationObserver(function () { retime(); });
    obs.observe(document.body, { childList: true, subtree: true });
  }
  window.QR12.retime = retime;


  function $(id) { return document.getElementById(id); }
  function paint() {
    try { document.documentElement.classList.toggle("t12", !is24()); } catch (e) { }
    var b12 = $("clock12Btn12"), b24 = $("clock24Btn24");
    if (b12) b12.classList.toggle("on", !is24());
    if (b24) b24.classList.toggle("on", is24());
  }
  function apply() {
    paint();
    try { if (window.QR12 && QR12.retime) QR12.retime(); } catch (e) { }
    /* نجبر كارت الصلاة يتبني من جديد بالأرقام الجديدة */
    try {
      var pr = document.getElementById("hmPrayers");
      if (pr) pr.setAttribute("data-sig", "");
      var vp = document.getElementById("view-prayer");
      if (vp) vp.setAttribute("data-sig", "");
    } catch (e) { }
    /* إعادة رسم الشاشات اللي فيها أوقات */
    try { if (window.QR && QR.showView) { QR.showView("home"); } } catch (e) { }
    try { if (window.QR && QR.showView) { QR.showView("settings"); } } catch (e) { }
  }
  function build() {
    var host = $("view-settings");
    if (!host || $("clockCard")) return;
    var card = document.createElement("div");
    card.className = "card";
    card.id = "clockCard";
    card.innerHTML =
      '<div class="shead"><div class="stitle">نظام الوقت</div><div class="smeta" id="clockMeta">' +
      (is24() ? "٢٤ ساعة" : "١٢ ساعة") + '</div></div>' +
      '<div class="seg" role="group" aria-label="نظام الوقت">' +
        '<button type="button" id="clock12Btn12">١٢ ساعة</button>' +
        '<button type="button" id="clock24Btn24">٢٤ ساعة</button>' +
      '</div>' +
      '<div class="noterow">يطبّق على المواقيت وعدّاد الصلاة القادمة وقائمة الاستماع وأي وقت في التطبيق.</div>';
    var f = host.querySelector("footer");
    if (f) host.insertBefore(card, f); else host.appendChild(card);
    $("clock12Btn12").addEventListener("click", function () { set24(false); var m = $("clockMeta"); if (m) m.textContent = "١٢ ساعة"; apply(); });
    $("clock24Btn24").addEventListener("click", function () { set24(true); var m = $("clockMeta"); if (m) m.textContent = "٢٤ ساعة"; apply(); });
    paint();
  }
  setInterval(function () { build(); retime(); watch(); }, 1200);
  setTimeout(function(){ retime(); watch(); }, 1500);
  document.addEventListener("DOMContentLoaded", build);
  setTimeout(build, 500);
})();
