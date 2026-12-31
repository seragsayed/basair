/* ============================================================================
   identity.js — هوية واحدة ثابتة: تيل #142848 + عاجي + ذهبي.
   الذهبي للحالة النشطة والأرقام المهمة بس — مش للعناوين ولا الحدود ولا الأزرار.
   مفيش أي مدخل لتغيير الثيم في التطبيق: نهاري / ليلي بس.
   اللي بيفضل من الإعدادات: الوضع الليلي · خط المصحف · المصحف النصي ·
   إعادة تعيين المظهر · دليل ألوان التجويد.
   ========================================================================== */
(function () {
  "use strict";
  var CSS = "/* هوية واحدة: تيل #142848 + عاجي + ذهبي. الذهبي للحالة النشطة والأرقام بس */\n.stitle,.secttl,.vhtitle,.px-wcalhead b{color:#142848 !important}\nhtml[data-dark] .stitle,html[data-dark] .secttl,html[data-dark] .vhtitle,html[data-dark] .px-wcalhead b,html[data-theme=\"navy\"] .stitle,html[data-theme=\"navy\"] .secttl,html[data-theme=\"navy\"] .vhtitle,html[data-theme=\"navy\"] .px-wcalhead b{color:#F4EEDF !important}\n/* كارت «استكمل آخر حاجة» بنفس لون باقي الكروت */\n#contCard{background:linear-gradient(180deg,var(--card2),var(--card)) !important}\n/* «صفحة +» و«صفحة −» نفس النوع فبنفس الحدود */\n.wbtn,.wbtn.primary{border:1px solid rgba(20,112,106,.5) !important;background-image:none !important}\nhtml[data-dark] .wbtn,html[data-dark] .wbtn.primary,html[data-theme=\"navy\"] .wbtn,html[data-theme=\"navy\"] .wbtn.primary{border-color:rgba(143,216,207,.35) !important}\n/* حدود كروت القصص أرفع وأهدى */\n.story{border-color:rgba(20,112,106,.18) !important}\nhtml[data-dark] .story,html[data-theme=\"navy\"] .story{border-color:rgba(244,238,223,.14) !important}\n/* زر «فوق»: مش ذهبي، ومش قاعد فوق نص */\n#toTop,html[data-dark] #toTop,html[data-theme=\"navy\"] #toTop{background:var(--card) !important;border:1px solid var(--line) !important;color:var(--gold) !important;\n  width:38px !important;height:38px !important;\n  bottom:calc(var(--nav-h) + var(--mini-h) + 64px + env(safe-area-inset-bottom)) !important}\n#toTop svg,html[data-dark] #toTop svg,html[data-theme=\"navy\"] #toTop svg{stroke:currentColor !important}\n/* نفس الزر بمحدّد أقوى من vf.css (اللي فيه #FCB215 !important) */\nhtml body #toTop,html[data-dark] body #toTop,html[data-theme=\"navy\"] body #toTop{background:var(--card) !important;background-image:none !important}\nhtml body #toTop:hover,html[data-dark] body #toTop:hover,html[data-theme=\"navy\"] body #toTop:hover{background:var(--card) !important;background-image:none !important}\n/* الليلي الحقيقي في التطبيق = data-theme=\"navy\" (مش data-dark) */\nhtml[data-theme=\"navy\"] body #toTop,html[data-theme=\"navy\"] body #toTop:hover{background:var(--card) !important;background-image:none !important}\n/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي */\nhtml[data-dark] .smeta,html[data-dark] .noterow,html[data-dark] .note,/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي */\nhtml[data-theme=\"navy\"] .smeta,html[data-theme=\"navy\"] .noterow,html[data-theme=\"navy\"] .note{color:#EDE4D2 !important;opacity:.86 !important}\n/* مفيش أي مدخل لتغيير الثيم */\n#themeRow{display:none !important}\n/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي — الذهبي للأرقام والحالة النشطة بس */\nhtml[data-dark] .grouphead,html[data-dark] .sleepnote,html[data-dark] .station-mode,\nhtml[data-dark] .comphead,html[data-dark] .hijri,html[data-dark] .srow.now .nm,\nhtml[data-dark] .pitem.now .n,html[data-dark] .pitem.now .t,html[data-dark] .readerbar .back,\nhtml[data-dark] .m22-hd b,/* النصوص الصغيرة الذهبية على الكحلي تبقى كريمي — الذهبي للأرقام والحالة النشطة بس */\nhtml[data-theme=\"navy\"] .grouphead,html[data-theme=\"navy\"] .sleepnote,html[data-theme=\"navy\"] .station-mode,html[data-theme=\"navy\"] .comphead,html[data-theme=\"navy\"] .hijri,html[data-theme=\"navy\"] .srow.now .nm,html[data-theme=\"navy\"] .pitem.now .n,html[data-theme=\"navy\"] .pitem.now .t,html[data-theme=\"navy\"] .readerbar .back,html[data-theme=\"navy\"] .m22-hd b{color:#EDE4D2 !important}\n";

  function css() {
    if (document.getElementById("identityCss")) return;
    var st = document.createElement("style");
    st.id = "identityCss";
    st.textContent = CSS;
    (document.head || document.documentElement).appendChild(st);
  }

  /* أي مدخل لتغيير الثيم يتشال من الواجهة (الكود بيفضل، المدخل بيتخفي) */
  function hideThemeEntries() {
    var els = document.querySelectorAll("#themeRow, button, [role=button]");
    for (var i = 0; i < els.length; i++) {
      var t = (els[i].textContent || "").replace(/\s+/g, " ").trim();
      if (t.indexOf("ثيمات زيادة") >= 0) els[i].style.display = "none";
    }
    var row = document.getElementById("themeRow");
    if (row) row.style.display = "none";
  }

  /* كروت تغيير الشكل في الإعدادات: المظهر (تيل/رملي/أخضر) · ثيمات زيادة · خلفية زخرفية */
  function hideLookCards() {
    var cards = document.querySelectorAll("#view-settings .card");
    for (var i = 0; i < cards.length; i++) {
      var c = cards[i];
      if (c.__idHidden) continue;
      var t = (c.textContent || "").replace(/\s+/g, " ").trim();
      var kill = false;
      if (/^المظهر/.test(t) && /(تيل|رملي|أخضر)/.test(t)) kill = true;
      if (/^ثيمات زيادة/.test(t)) kill = true;
      if (/^خلفية زخرفية/.test(t)) kill = true;
      if (kill) { c.style.display = "none"; c.__idHidden = true; }
    }
  }

  /* أي ثيم قديم محفوظ بره نهاري/ليلي بيرجع لتيل */
  function normalizeTheme() {
    var h = document.documentElement;
    var t = h.getAttribute("data-theme");
    if (t && t !== "teal" && t !== "navy") {
      h.setAttribute("data-theme", "teal");
      h.removeAttribute("data-dark");
    }
  }

  function run() { css(); hideThemeEntries(); hideLookCards(); normalizeTheme(); }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
  setTimeout(run, 1200);
  setTimeout(run, 2600);
  if (window.MutationObserver) {
    new MutationObserver(function () { hideThemeEntries(); hideLookCards(); })
      .observe(document.body, { childList: true, subtree: true });
  }
})();
