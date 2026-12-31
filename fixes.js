/* =========================================================================
   fixes.js — تصحيحات صغيرة على الواجهة (تُحمَّل بعد كل الملفات)
   ١) «10 ث» بأرقام عربية-هندية على أزرار مشغّل القصص.
   ٢) عدّاد المسبحة وهو صفر يعرض «ابدأ» بدل «٠» (النقطة اللي بتبان كأنها فراغ).
   ٣) (اتشال) كارت صلاة الجمعة بقى بيتحسب في p26.js من محرك المواقيت المحلي.
   ========================================================================= */
(function () {
  function arNum(v) {
    return String(v == null ? "" : v).replace(/[0-9]/g, function (c) { return "0123456789"[+c]; });
  }

  /* ---------- ١) أرقام عربية-هندية في «10 ث» ---------- */
  function fixDigits(root) {
    var walk = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null);
    var n;
    while ((n = walk.nextNode())) {
      if (n.nodeValue && /10 ث/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace(/10 ث/g, "١٠ ث");
    }
  }


  /* ---------- ٤) رقم النسخة الظاهر: من version.json بس ---------- */
  /* v336: مفيش رقم مكتوب بالإيد هنا. whatsnew.js بيقرا version.json وبيحط
     window.QR_VERSION، وإحنا بنستبدل أي رقم قديم (237) بالرقم الحقيقي. */
  function pinVersion() {
    var v = window.QR_VERSION;
    if (!v) return;
    v = String(v);
    try {
      var w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null), n;
      while ((n = w.nextNode())) {
        if (n.nodeValue && /^\s*v?237\s*$/.test(n.nodeValue)) n.nodeValue = n.nodeValue.replace("237", v);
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

  /* ---------- ٣) وقت الجمعة: اتشال ---------- */
  /* v336: كان بيجبر وقت الجمعة = وقت الظهر المعروض، وده غلط لأنهم يومين مختلفين
     (وقت الظهر بيتحرك دقيقتين بين الأيام). وقت الجمعة بقى بيتحسب من محرك المواقيت
     المحلي في p26.js نفسه. */

  function run() {
    try { fixDigits(); } catch (e) {}
    try { fixTasbih(); } catch (e) {}
  }

  function boot() {
    run();
    try {
      var opts = { childList: true, subtree: true, characterData: true };
      /* إصلاح الأداء: قبل كده كل mutation كانت بتعمل TreeWalker على الصفحة كلها
         (٦١ سكربت بيغيّروا الـDOM باستمرار) → الـmain thread بيقعد مشغول.
         دلوقتي بنمشي على العُقد اللي اتضافت بس، وبفصل المراقب أثناء الكتابة. */
      var mo = new MutationObserver(function (muts) {
        var targets = [];
        for (var i = 0; i < muts.length; i++) {
          var m = muts[i];
          if (m.type === "childList") {
            for (var j = 0; j < m.addedNodes.length; j++) if (m.addedNodes[j].nodeType === 1) targets.push(m.addedNodes[j]);
          } else if (m.target && m.target.nodeType === 1) targets.push(m.target);
        }
        if (!targets.length) return;
        mo.disconnect();
        try {
          for (var k = 0; k < targets.length; k++) { try { fixDigits(targets[k]); } catch (e) {} }
          try { fixTasbih(); } catch (e) {}
        } finally { try { mo.observe(document.body, opts); } catch (e) {} }
      });
      mo.observe(document.body, opts);
    } catch (e) {}
    setInterval(run, 2500);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
