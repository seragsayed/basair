/* ============================================================================
   polish.js — بند ١١٨: اتساق الشكل العام
   تنسيق ومسافات وخطوط وأحجام — مش هوية جديدة ومش إعادة تصميم.
   مفيش لون جديد: نفس التيل #0a5c61 والعاجي والذهبي الموجودين.
   مستثنى صريح: شاشة المصحف (#view-quran) وكارت مواقيت الصلاة في الرئيسية.
   ========================================================================== */
(function () {
  "use strict";

  var S = [
    "#view-home", "#view-more", "#view-settings", "#view-stories", "#view-adhkar",
    "#view-duas", "#view-worship", "#view-companions", "#view-tajweed",
    "#view-sira", "#view-recitations", "#view-queue", "#view-about"
  ].join(",");

  /* كل الكروت ما عدا كارت مواقيت الصلاة (اللي جواه #plist) */
  var CARD = S.split(",").map(function (v) { return v + " .card:not(:has(#plist))"; }).join(",");

  function css() {
    if (document.getElementById("polishCss")) return;
    var st = document.createElement("style");
    st.id = "polishCss";
    st.textContent =
      /* ١) إيقاع المسافات */
      CARD + "{margin-bottom:12px !important}" +
      CARD + " .card{margin-bottom:10px}" +
      /* ٢) عناوين الأقسام بنفس المقاس والوزن */
      S + " .secttl{font-size:13px !important;font-weight:700;letter-spacing:.2px;margin:16px 14px 8px !important;opacity:.9}" +
      CARD + " .shead{margin-bottom:10px !important}" +
      CARD + " .stitle{font-size:15px !important;font-weight:700;letter-spacing:.1px}" +
      CARD + " .smeta{font-size:11.5px !important;opacity:.62}" +
      /* ٣) صفوف القوايم: نفس الارتفاع ونفس مساحة اللمس */
      S + " .morelist > button{min-height:46px !important;padding:12px 14px !important;font-size:14px !important;line-height:1.5 !important}" +
      S + " .morelist > button .chev{opacity:.45}" +
      /* ٤) النصوص: سطر أريح للقراءة */
      S + " .noterow," + S + " .note," + S + " .card p{line-height:1.75}" +
      /* ٥) الأزرار جوه الكروت: نفس الحواف */
      CARD + " button{border-radius:12px}";
    (document.head || document.documentElement).appendChild(st);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", css);
  else css();
  setTimeout(css, 1200);
})();
