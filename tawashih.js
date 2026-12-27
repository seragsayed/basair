/* =========================================================================
   tawashih.js — قسم «تواشيح وابتهالات»
   -------------------------------------------------------------------------
   بيبني شاشة مستقلة (#view-tawashih) وبيضيف سطر في «المزيد».
   المحتوى في tawashih-data.js (٢٤ مادة + ٥ احتياطي، كلها متحقَّق من لينكاتها).
   التشغيل بيستخدم عنصر الصوت الرئيسي بتاع التطبيق (window.QRA.audio) عشان
   زرار الإيقاف والعدادات الموجودة تشتغل معاه، وبيوقف أي حاجة شغالة قبله.
   ========================================================================= */
(function () {
  var D = window.AX_TAWASHIH;
  if (!D || !D.tracks || !D.tracks.length) return;

  var CATS = [
    { k: "all", t: "الكل" },
    { k: "tawashih", t: "تواشيح" },
    { k: "ibtehalat", t: "ابتهالات" },
    { k: "adhkar_anasheed", t: "أذكار وأناشيد" }
  ];
  var cur = "all";

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ------------------------------- ستايل ------------------------------- */
  var st = document.createElement("style");
  st.textContent = [
    "#view-tawashih .tw-cats{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 14px}",
    "#view-tawashih .tw-cat{font-size:12.5px;padding:9px 14px;border-radius:999px;border:1px solid var(--line);",
    "  background:var(--card2);color:var(--text);font-family:inherit;cursor:pointer;min-height:38px}",
    "#view-tawashih .tw-cat.sel{font-weight:700;box-shadow:inset 0 0 0 1px var(--gold)}",
    "#view-tawashih .tw-list{display:flex;flex-direction:column;gap:10px}",
    "#view-tawashih .tw-row{display:flex;align-items:center;gap:11px;padding:12px;border-radius:16px;",
   tawashih.js — قسم «تواشيح وابتهالات»
   -------------------------------------------------------------------------
   بيبني شاشة مستقلة (#view-tawashih) وبيضيف سطر في «المزيد».
   المحتوى في tawashih-data.js (٢٤ مادة + ٥ احتياطي، كلها متحقَّق من لينكاتها).
   التشغيل بيستخدم عنصر الصوت الرئيسي بتاع التطبيق (window.QRA.audio) عشان
   زرار الإيقاف والعدادات الموجودة تشتغل معاه، وبيوقف أي حاجة شغالة قبله.
   ========================================================================= */
(function () {
  var D = window.AX_TAWASHIH;
  if (!D || !D.tracks || !D.tracks.length) return;

  var CATS = [
    { k: "all", t: "الكل" },
    { k: "tawashih", t: "تواشيح" },
    { k: "ibtehalat", t: "ابتهالات" },
    { k: "adhkar_anasheed", t: "أذكار وأناشيد" }
  ];
   tawashih.js — قسم «تواشيح وابتهالات»
   -------------------------------------------------------------------------
   بيبني شاشة مستقلة (#view-tawashih) وبيضيف سطر في «المزيد».
   المحتوى في tawashih-data.js (٢٤ مادة + ٥ احتياطي، كلها متحقَّق من لينكاتها).
   التشغيل بيستخدم عنصر الصوت الرئيسي بتاع التطبيق (window.QRA.audio) عشان
   زرار الإيقاف والعدادات الموجودة تشتغل معاه، وبيوقف أي حاجة شغالة قبله.
   ========================================================================= */
(function () {
  var D = window.AX_TAWASHIH;
  if (!D || !D.tracks || !D.tracks.length) return;

  var CATS = [
    { k: "all", t: "الكل" },
    { k: "tawashih", t: "تواشيح" },
    { k: "ibtehalat", t: "ابتهالات" },
    { k: "adhkar_anasheed", t: "أذكار وأناشيد" }
  ];
  var cur = "all";

  function el(tag, cls, txt) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  }

  /* ------------------------------- ستايل ------------------------------- */
  var st = document.createElement("style");
  st.textContent = [
    "#view-tawashih .tw-cats{display:flex;gap:8px;flex-wrap:wrap;margin:4px 0 14px}",
    "#view-tawashih .tw-cat{font-size:12.5px;padding:9px 14px;border-radius:999px;border:1px solid var(--line);",
    "  background:var(--card2);color:var(--text);font-family:inherit;cursor:pointer;min-height:38px}",
    "#view-tawashih .tw-cat.sel{font-weight:700;box-shadow:inset 0 0 0 1px var(--gold)}",
    "#view-tawashih .tw-list{display:flex;flex-direction:column;gap:10px}",
    "#view-tawashih .tw-row{display:flex;align-items:center;gap:11px;padding:12px;border-radius:16px;",
    "  border:1px solid var(--line);background:linear-gradient(180deg,var(--card2),var(--card));cursor:pointer;",
    "  text-align:start;color:var(--text);font-family:inherit;min-height:64px}",
    "#view-tawashih .tw-row.on{box-shadow:inset 0 0 0 1.5px var(--gold)}",
    "#view-tawashih .tw-ic{width:42px;height:42px;flex:0 0 auto;border-radius:13px;display:grid;place-items:center;",
    "  background:var(--accentsoft2);border:1px solid var(--line);color:var(--gold-soft)}",
    "#view-tawashih .tw-ic svg{width:18px;height:18px;fill:currentColor}",
    "#view-tawashih .tw-m{min-width:0;flex:1}",
    "#view-tawashih .tw-t{font-size:13.5px;font-weight:600;line-height:1.5;overflow:hidden;",
    "  display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}",
    "#view-tawashih .tw-s{font-size:11.5px;color:var(--muted);margin-top:3px}",
    "#view-tawashih .tw-d{font-size:11px;color:var(--muted);flex:0 0 auto;font-variant-numeric:tabular-nums}",
    "#view-tawashih .tw-note{font-size:11.5px;color:var(--muted);line-height:1.8;margin-top:14px}"
  ].join("\n");
  document.head.appendChild(st);

  /* ------------------------------- الشاشة ------------------------------- */
  var view = el("div", "view");
  view.id = "view-tawashih";
  var head = el("div", "vhead");
  var back = el("button", "vback");
  back.setAttribute("aria-label", "رجوع");
  back.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  back.addEventListener("click", function () {
    view.style.display = "none";
    try { window.QRA.showView("more"); } catch (e) {}
  });
  head.appendChild(back);
  head.appendChild(el("b", null, "تواشيح وابتهالات"));
  head.appendChild(el("span", "vsp"));
  view.appendChild(head);

  var body = el("div");
  view.appendChild(body);
  view.style.display = "none";
  (document.querySelector(".wrap") || document.body).appendChild(view);

  var cats = el("div", "tw-cats");
  var list = el("div", "tw-list");

  function stopAll() {
    try { window.QRA.stopRadio(); } catch (e) {}
    try { window.QRA.stopQuran(); } catch (e) {}
    try { window.QRA.stopStory(); } catch (e) {}
  }

  function play(tr, row) {
    var a = window.QRA && window.QRA.audio;
    if (!a) { try { window.QRA.toast("المشغّل مش جاهز"); } catch (e) {} return; }
    stopAll();
    Array.prototype.forEach.call(list.children, function (c) { c.classList.remove("on"); });
    row.classList.add("on");
    a.src = tr.url;
    a.load();
    var p = a.play();
    if (p && p.catch) p.catch(function () { try { window.QRA.toast("مش قادر أشغّل المادة دي") } catch (e) {} });
  }

  function render() {
    list.innerHTML = "";
    var items = D.tracks.filter(function (t) { return cur === "all" || t.category === cur; });
    items.forEach(function (tr) {
      var row = el("button", "tw-row");
      var ic = el("span", "tw-ic");
      ic.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>';
      var m = el("span", "tw-m");
      m.appendChild(el("span", "tw-t", tr.title));
      m.appendChild(el("span", "tw-s", (tr.performer || "") + " · " + (tr.category_ar || "")));
      row.appendChild(ic); row.appendChild(m);
      row.appendChild(el("span", "tw-d", tr.duration || ""));
      row.addEventListener("click", function () { play(tr, row); });
      list.appendChild(row);
    });
    Array.prototype.forEach.call(cats.children, function (c) {
      c.classList.toggle("sel", c.getAttribute("data-k") === cur);
    });
  }

  CATS.forEach(function (c) {
    var b = el("button", "tw-cat", c.t);
    b.setAttribute("data-k", c.k);
    b.addEventListener("click", function () { cur = c.k; render(); });
    cats.appendChild(b);
  });
  body.appendChild(cats);
  body.appendChild(list);
  body.appendChild(el("div", "tw-note",
    "كل المواد من archive.org ومتحقَّق من لينكاتها. المواد القديمة (النقشبندي · الفشني · طوبار · الكحلاوي · عمران · جزر · أبو شعر) حقوقها متاحة للاستخدام."));

  render();

  /* --------------------------- سطر في «المزيد» --------------------------- */
  function addMoreRow() {
    var host = document.getElementById("sxMoreList");
    if (!host || host.querySelector('[data-tw="1"]')) return;
    var b = el("button", "sx-row");
    b.setAttribute("data-tw", "1");
    b.innerHTML = '<span class="g"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v10.6a3.4 3.4 0 1 0 2 3.1V7h5V3z"/></svg></span>'
      + '<span class="tx"><b>تواشيح وابتهالات</b><i>' + D.tracks.length + ' مادة</i></span>';
    b.addEventListener("click", function () {
      /* بنستخدم راوتر التطبيق نفسه عشان الشاشة تتفعّل زي باقي الشاشات */
      try { window.QRA.showView("tawashih"); } catch (e) {}
      if (view.getBoundingClientRect().height === 0) {
        Array.prototype.forEach.call(document.querySelectorAll(".view"), function (v) { v.style.display = "none"; });
        view.style.display = "";
      }
      try { view.scrollIntoView({ block: "start" }); } catch (e) {}
    });
    host.insertBefore(b, host.firstChild);
  }

  function boot() {
    addMoreRow();
    setTimeout(addMoreRow, 1500);
    setTimeout(addMoreRow, 3500);
    /* «المزيد» بيتبني أول ما تفتحه، فبنحاول تاني مع أي ضغطة على التنقل */
    document.addEventListener("click", function () {
      setTimeout(addMoreRow, 300);
      setTimeout(addMoreRow, 1200);
      setTimeout(addMoreRow, 2500);
    }, true);
    setInterval(addMoreRow, 4000);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
