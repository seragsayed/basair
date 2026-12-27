/* =========================================================================
   fixes.js — تصحيحات صغيرة على الواجهة (تُحمَّل بعد كل الملفات)
   ١) «10 ث» بأرقام عربية-هندية على أزرار مشغّل القصص.
   ٢) عدّاد المسبحة وهو صفر يعرض «ابدأ» بدل «٠» (النقطة اللي بتبان كأنها فراغ).
   ٣) كارت «صلاة الجمعة» ياخد نفس وقت الظهر المعروض على الشاشة بالظبط.
   ========================================================================= */
(function () {
  function arNum(v) {
   fixes.js — تصحيحات صغيرة على الواجهة (تُحمَّل بعد كل الملفات)
   ١) «10 ث» بأرقام عربية-هندية على أزرار مشغّل القصص.
   ٢) عدّاد المسبحة وهو صفر يعرض «ابدأ» بدل «٠» (النقطة اللي بتبان كأنها فراغ).
   ٣) كارت «صلاة الجمعة» ياخد نفس وقت الظهر المعروض على الشاشة بالظبط.
   ========================================================================= */
(function () {
  function arNum(v) {
    return String(v == null ? "" : v).replace(/[0-9]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩"[+c]; });
  }

  /* ---------- ١) أرقام عربية-هندية في «10 ث» ---------- */
  function fixDigits(root) {
    var walk = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walk.nextNode())) {
      if (n.nodeValue && /10 ث/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/10 ث/g, "١٠ ث");
    }
  }


  /* ---------- ٤) رقم النسخة الظاهر = ٣٢٨ ---------- */
  /* whatsnew.js بيحط window.QR_VERSION وبيتحمّل بعد الملف ده، فبنعيد التثبيت بعد التحميل. */
  function pinVersion() {
    try { window.QR_VERSION = "328"; } catch (e) {}
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        if (n.nodeValue && /^\s*v?237\s*$/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace("237", "328");
      }
    } catch (e) {}
  }
  pinVersion();
  setTimeout(pinVersion, 0);
  setTimeout(pinVersion, 800);
  setTimeout(pinVersion, 2500);
  document.addEventListener("click", function () { setTimeout(pinVersion, 60); }, true);


  /* ---------- ٥) «مشاركة التطبيق» متبقى في «حول التطبيق» (مكانها «المزيد» بس) ---------- */
  function dropAboutShare() {
    var v = document.getElementById("view-about");
    if (!v) return;
    Array.prototype.forEach.call(v.querySelectorAll("button,a"), function (b) {
      var t = (b.textContent || "").replace(/\s+/g, " ").trim();
      if (t === "مشاركة التطبيق" && b.parentNode) b.parentNode.removeChild(b);
    });
  }
  dropAboutShare();
  setTimeout(dropAboutShare, 700);
  setTimeout(dropAboutShare, 2200);
  document.addEventListener("click", function () { setTimeout(dropAboutShare, 120); }, true);

  /* ---------- ٢) المسبحة: «ابدأ» مكان الصفر ---------- */
  function fixTasbih() {
    var c = document.getElementById("sxCount");
    if (!c) return;
    if (c.textContent === "٠" || c.textContent === "0") {
      c.textContent = "ابدأ";
      c.style.fontSize = "30px";
      c.style.fontWeight = "600";
      c.style.opacity = ".55";
    } else {
      c.style.fontSize = "";
      c.style.fontWeight = "";
      c.style.opacity = "";
    }
  }

  /* ---------- ٣) وقت الجمعة = وقت الظهر ---------- */
  function dhuhrText() {
    var list = document.getElementById("plist");
    if (!list) return null;
    var rows = list.querySelectorAll(".pitem, .prayer, li, .prow");
    for (var i = 0; i < rows.length; i++) {
      var t = (rows[i].textContent || "");
      if (/الظهر|الظهر/.test(t)) {
        var m = t.match(/(\d{1,2}:\d{2})/);
        if (m) return m[1];
      }
    }
    return null;
  }
  function fixJumu() {
    var el = document.getElementById("p26JumuTime");
    if (!el) return;
    var d = dhuhrText();
    if (!d) return;
    var cur = (el.textContent || "").trim();
    var norm = function (s) { var m = s.match(/(\d{1,2}):(\d{2})/); return m ? (+m[1]) + ":" + m[2] : ""; };
    if (norm(cur) !== norm(d)) el.textContent = d;
  }

  function run() {
    try { fixDigits(); } catch (e) {}
    try { fixTasbih(); } catch (e) {}
    try { fixJumu(); } catch (e) {}
  }

  function boot() {
    run();
    try {
      new MutationObserver(function () { run(); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    } catch (e) {}
    setInterval(run, 2500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
