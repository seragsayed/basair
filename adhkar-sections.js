/* adhkar-sections.js — صفحة الأذكار: أقسام بس، والدخول على القسم يفتح محتواه.
   نفس الشاشة بحالتين: حالة «الأقسام» وحالة «قسم مفتوح» بسهم رجوع. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var SEC = [
    { key: "morning", t: "أذكار الصباح", d: "من الفجر إلى الضحى" },
    { key: "evening", t: "أذكار المساء", d: "من العصر إلى المغرب" },
    { key: "sleep", t: "أذكار النوم", d: "قبل ما تنام" },
    { key: "post", t: "أذكار بعد الصلاة", d: "بعد كل صلاة مفروضة", panel: "pxPostWrap" },
    { key: "more", t: "أذكار أخرى", d: "حج وعمرة · طعام ونوم · سفر · ختم القرآن", panel: "p26Wrap" }
  ];
  var open = null;

  function view() { return $("view-adhkar"); }
  function progCard() {
    var v = view(); if (!v) return null;
    var p = $("adhkarProgress");
    return p ? p.closest(".card") : null;
  }
  function setState(sec) {
    var v = view(); if (!v) return;
    var secs = $("adhSecs"), list = $("adhkarList"), src = $("adhkarSrc"), pc = progCard();
    var head = v.querySelector(".v2-phead");
    open = sec || null;
    v.classList.toggle("adh-open", !!sec);
    var panel = sec && sec.panel ? $(sec.panel) : null;
    Array.prototype.forEach.call(v.children, function (el) {
      if (el === head) { el.hidden = false; return; }
      if (el === secs) { el.hidden = !!sec; return; }
      if (panel) { el.hidden = el !== panel; return; }
      if (el === list || el === src || el === pc) { el.hidden = !sec; return; }
      el.hidden = true;
    });
    var tt = v.querySelector(".v2-phead b");
    if (tt) tt.textContent = sec ? sec.t : "الأذكار";
  }
  function counts() {
    var out = {};
    var st = null;
    try { st = (window.S && S.adhkar) || null; } catch (e) { }
    if (!st) { try { st = JSON.parse(localStorage.getItem("qr_adhkar") || "{}"); } catch (e) { st = {}; } }
    return st || {};
  }
  function build() {
    var v = view(); if (!v) return;
    if ($("adhSecs")) { if (!open) setState(null); return; }
    var box = document.createElement("div");
    box.id = "adhSecs";
    box.className = "adh-secs";
    SEC.forEach(function (s) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "adh-sec";
      b.setAttribute("data-sec", s.key);
      b.innerHTML = '<b>' + s.t + '</b><span>' + s.d + '</span><i class="adh-sec-go">‹</i>';
      b.addEventListener("click", function () {
        if (s.key === "more") { var po = $("p26Portal"); if (po) po.click(); }
        else { var seg = v.querySelector('.seg button[data-period="' + s.key + '"]'); if (seg) seg.click(); }
        setTimeout(function () { setState(s); try { window.scrollTo(0, 0); } catch (e) { } }, 60);
      });
      box.appendChild(b);
    });
    var head = v.querySelector(".v2-phead");
    if (head && head.nextSibling) v.insertBefore(box, head.nextSibling);
    else v.insertBefore(box, v.firstChild);
    /* سهم الرجوع: لو إحنا جوه قسم، يرجع للأقسام مش للرئيسية */
    var back = v.querySelector(".v2-back");
    if (back && !back.__adhHook) {
      back.__adhHook = 1;
      back.addEventListener("click", function (e) {
        if (open) { e.preventDefault(); e.stopPropagation(); setState(null); try { window.scrollTo(0, 0); } catch (x) { } }
      }, true);
    }
    setState(null);
  }
  setInterval(build, 1200);
  document.addEventListener("DOMContentLoaded", build);
  setTimeout(build, 500);
  window.QR_ADH_SECTIONS = { build: build, setState: setState };
})();
