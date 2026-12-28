/* ============================================================================
   polish.js — بند ١١٨: اتساق الشكل العام
   تنسيق ومسافات وخطوط وأحجام — مش هوية جديدة ومش إعادة تصميم.
   مفيش لون جديد: نفس التيل #0a5c61 والعاجي والذهبي الموجودين.
   مستثنى صريح: شاشة المصحف (#view-quran) وكارت مواقيت الصلاة في الرئيسية.
   ========================================================================== */
(function () {
  "use strict";

  var VIEWS = [
    "#view-home", "#view-more", "#view-settings", "#view-stories", "#view-adhkar",
    "#view-duas", "#view-worship", "#view-companions", "#view-tajweed",
    "#view-sira", "#view-recitations", "#view-queue", "#view-about"
  ];

  /* بنبني المحدّدات واحدة واحدة — مفيش دمج قايمة بفاصلة مع سيلكتور نازل */
  function each(suffix, onlyCards) {
    return VIEWS.map(function (v) {
      if (onlyCards) return v + " .card:not(:has(#plist))" + (suffix || "");
      return v + " " + suffix;
    }).join(",");
  }

  function css() {
    if (document.getElementById("polishCss")) return;
    var st = document.createElement("style");
    st.id = "polishCss";
    st.textContent = [
      /* ١) إيقاع المسافات بين الكروت */
      each("", true) + "{margin-bottom:12px !important}",
      each(" .card", true) + "{margin-bottom:10px !important}",
      /* ٢) عناوين الأقسام */
      each(".secttl") + "{font-size:13px !important;font-weight:700;letter-spacing:.2px;margin:16px 14px 8px !important;opacity:.9}",
      each(".shead", true) + "{margin-bottom:10px !important}",
      each(".stitle", true) + "{font-size:15px !important;font-weight:700;letter-spacing:.1px}",
      each(".smeta", true) + "{font-size:11.5px !important;opacity:.62}",
      /* ٣) صفوف القوايم */
      each(".morelist > button") + "{min-height:46px !important;padding:12px 14px !important;font-size:14px !important;line-height:1.5 !important}",
      each(".morelist > button .chev") + "{opacity:.45}",
      /* ٤) النصوص */
      each(".noterow") + "," + each(".note") + "," + each(".card p", true) + "{line-height:1.75}",
      /* ٥) حواف الأزرار جوه الكروت */
      each(" button", true) + "{border-radius:12px}",
      /* ٦) توحيد العرض: كل الشاشات بنفس عمود الرئيسية (٤٦٠px في النص).
         الهيدر وشريط التنقل والمسجّل بيفضلوا مفرودين لأنهم مش جوه .view.
         المصحف مستثنى: بيفضل بعرضه الكامل. */
      "body > .view{max-width:460px !important;margin-left:auto !important;margin-right:auto !important}",
      "body > #view-quran{max-width:none !important;margin-left:0 !important;margin-right:0 !important}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(st);
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", css);
  else css();
  setTimeout(css, 1200);
})();
