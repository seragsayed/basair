/* adhkar-sections.js — صفحة الأذكار: أقسام بس، والدخول على القسم يفتح محتواه.
   نفس الشاشة بحالتين: حالة «الأقسام» وحالة «قسم مفتوح» بسهم رجوع. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var SEC = [
    { key: "morning", t: "أذكار الصباح", d: "من الفجر إلى الضحى" },
    { key: "evening", t: "أذكار المساء", d: "من العصر إلى المغرب" },
    { key: "sleep", t: "أذكار النوم", d: "قبل ما تنام" }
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
    var secs = $("adhSecs"), seg = v.querySelector(".seg"), src = $("adhkarSrc"), list = $("adhkarList"), pc = progCard();
    if (sec) {
      open = sec;
      v.classList.add("adh-open");
      if (secs) secs.hidden = true;
      if (seg) seg.hidden = true;
      if (pc) pc.hidden = false;
      if (list) list.hidden = false;
      if (src) src.hidden = false;
      var tt = v.querySelector(".v2-phead b");
      if (tt) tt.textContent = sec.t;
    } else {
      open = null;
      v.classList.remove("adh-open");
      if (secs) secs.hidden = false;
      if (seg) seg.hidden = true;
      if (pc) pc.hidden = true;
      if (list) list.hidden = true;
      if (src) src.hidden = true;
      var t2 = v.querySelector(".v2-phead b");
      if (t2) t2.textContent = "الأذكار";
    }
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
        var seg = v.querySelector('.seg button[data-period="' + s.key + '"]');
        if (seg) seg.click();
        setState(s);
        try { window.scrollTo(0, 0); } catch (e) { }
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
