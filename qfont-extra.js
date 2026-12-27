/* ============================================================================
   qfont-extra.js — بند ٤ (الخطوط): صف اختيار خط النص القرآني في الإعدادات
   ----------------------------------------------------------------------------
   ملف مستقل زي باقي ملفات *-extra: مفيش لمس لمنطق app.js.
   الخطوط نفسها معرّفة في styles.css مع ترخيصها:
     • أميري قرآن ....... Khaled Hosny — SIL OFL 1.1 — fonts/amiri-quran-arabic.woff2
     • نسخ .............. Noto Naskh Arabic (Google Fonts) — SIL OFL 1.1 — noto-naskh-arabic.woff2
     • شيرازادي ......... Scheherazade New (SIL) — SIL OFL 1.1 — scheherazade-new.woff2
   الافتراضي «أميري قرآن» — مفيش أي تغيير في الشكل لحد ما المستخدم يختار.
   الاختيار بيتخزن في localStorage: qr_qfont
   ========================================================================== */
(function () {
  "use strict";
  var K = "qr_qfont";
  var FONTS = [
    { id: "amiri", name: "أميري قرآن" },
    { id: "naskh", name: "نسخ" },
    { id: "scheh", name: "شيرازادي" }
  ];
  function $(id) { return document.getElementById(id); }
  function get() { try { var v = localStorage.getItem(K); return (v === "naskh" || v === "scheh") ? v : "amiri"; } catch (e) { return "amiri"; } }
  function toast(m) { try { if (window.QR && QR.toast) QR.toast(m); } catch (e) { } }

  function apply() {
    var id = get();
    if (id === "amiri") document.documentElement.removeAttribute("data-qfont");
    else document.documentElement.setAttribute("data-qfont", id);
    var nm = $("qfName");
    if (nm) {
      for (var i = 0; i < FONTS.length; i++) if (FONTS[i].id === id) nm.textContent = FONTS[i].name;
    }
    paint();
  }
  function paint() {
    var row = $("qfRow");
    if (!row) return;
    var id = get();
    var bs = row.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      var on = bs[i].getAttribute("data-qf") === id;
      bs[i].classList.toggle("on", on);
      bs[i].setAttribute("aria-pressed", on ? "true" : "false");
    }
  }
  function build() {
    if ($("qfRow")) return;
    var themeRow = $("themeRow");
    if (!themeRow) return;
    var card = themeRow.closest ? themeRow.closest(".card") : null;
    if (!card || !card.parentNode) return;
    var wrap = document.createElement("div");
    wrap.className = "card";
    wrap.id = "qfCard";
    wrap.innerHTML =
      '<div class="shead"><div class="stitle">خط النص القرآني</div><div class="smeta" id="qfName">أميري قرآن</div></div>' +
      '<div class="themes" id="qfRow"></div>' +
      '<p class="smeta" style="margin:8px 2px 0;line-height:1.7">الخطوط الثلاثة بترخيص SIL Open Font License 1.1. الاختيار بيأثر على نص القرآن في القراءة والتلاوة والتفاسير، مش على صفحات المصحف.</p>';
    card.parentNode.insertBefore(wrap, card.nextSibling);
    var row = $("qfRow");
    FONTS.forEach(function (f) {
      var b = document.createElement("button");
      b.className = "themebtn";
      b.setAttribute("data-qf", f.id);
      b.setAttribute("role", "button");
      b.setAttribute("aria-label", "خط " + f.name);
      b.innerHTML = '<span>' + f.name + '</span>';
      b.addEventListener("click", function () {
        try { localStorage.setItem(K, f.id); } catch (e) { }
        apply();
        toast("الخط: " + f.name);
      });
      row.appendChild(b);
    });
    apply();
  }
  function boot() {
    apply();
    build();
    var v = document.getElementById("view-settings");
    if (v) {
      var mo = new MutationObserver(function () { if (!$("qfRow")) build(); else paint(); });
      mo.observe(v, { childList: true, subtree: true });
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
  window.QF = { apply: apply, build: build, get: get };
})();
