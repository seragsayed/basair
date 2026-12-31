/* =========================================================================
   tawashih.js — قسم «تواشيح وابتهالات»
   -------------------------------------------------------------------------
   بيبني شاشة مستقلة (#view-tawashih) وبيضيف سطر في «المزيد».
   المحتوى في tawashih-data.js (٢٤ مادة + ٥ احتياطي، كلها متحقَّق من لينكاتها).
   التشغيل بيستخدم عنصر الصوت الرئيسي بتاع التطبيق (window.QRA.audio) عشان
   زرار الإيقاف والعدادات الموجودة تشتغل معاه، وبيوقف أي حاجة شغالة قبله.
   ========================================================================= */
(function () {
  function start(){
  var D = window.AX_TAWASHIH;
  if (!D || !D.tracks || !D.tracks.length) return;

  var CATS = [
    { k: "all", t: "الكل" },
    { k: "tawashih", t: "تواشيح" },
    { k: "ibtehalat", t: "ابتهالات" },
    { k: "adhkar_anasheed", t: "أذكار وأناشيد" }
  ];
  var cur = "all";

  function ar(v){ return String(v==null?"":v).replace(/[0-9]/g, function(c){ return "٠١٢٣٤٥٦٧٨٩"[+c]; }); }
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
    if (!a) { try { window.QRA.toast("المشغّل غير جاهز"); } catch (e) {} return; }
    stopAll();
    Array.prototype.forEach.call(list.children, function (c) { c.classList.remove("on"); });
    row.classList.add("on");
    a.src = tr.url;
    a.load();
    var tries = 0;
    function attempt() {
      var p = a.play();
      if (!p || !p.catch) return;
      p.catch(function (err) {
        var name = (err && err.name) || "";
        /* AbortError = المشغّل المشترك اتغيّر تحته · NotAllowedError = المتصفح لسه مستني لمسة */
        if (tries < 2 && (name === "AbortError" || name === "NotAllowedError")) {
          tries++;
          setTimeout(function () { try { a.load(); } catch (e) {} attempt(); }, 450);
          return;
        }
        var why = name === "NotSupportedError" ? "الصيغة غير مدعومة" : name === "NotAllowedError" ? "المتصفح رافض التشغيل" : name === "AbortError" ? "التشغيل اتقطع" : "خطأ شبكة";
        try { window.QRA.toast("تعذّر تشغيل «" + tr.title.slice(0, 28) + "» — " + why + "، اضغط مرة أخرى") } catch (e) {}
      });
    }
    attempt();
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
      row.appendChild(el("span", "tw-d", ar(tr.duration || "")));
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

  /* --------- مربع «تواشيح» في شبكة الرئيسية (من نفس قالب المربعات) --------- */
  function addHomeTile() {
    var host = document.querySelector("#view-home button.v2-t[data-view=reciters]");
    if (!host || document.querySelector("#view-home [data-tw-tile]")) return;
    var b = host.cloneNode(true);
    b.setAttribute("data-tw-tile", "1");
    b.setAttribute("data-view", "tawashih");
    b.setAttribute("aria-label", "تواشيح");
    var ic = b.querySelector(".ic");
    if (ic) ic.innerHTML = '<svg viewBox="0 0 24 24"><path d="M9 18V6l10-2v12"></path><circle cx="6.5" cy="18" r="2.5"></circle><circle cx="16.5" cy="16" r="2.5"></circle></svg>';
    var lb = b.querySelector(".v2-lb");
    if (lb) lb.textContent = "تواشيح";
    b.addEventListener("click", function (e) {
      e.preventDefault(); e.stopPropagation();
      view.style.display = "";
      try { window.QRA.showView("tawashih"); } catch (err) {}
      try { window.scrollTo(0, 0); } catch (err) {}
      try { view.scrollIntoView({ block: "start" }); } catch (err) {}
    }, true);
    host.parentNode.insertBefore(b, host.nextSibling);
  }
  function makeRow(d, label, original) {
    /* بنستخدم نفس زرار التطبيق الأصلي، ونلبسه ستايل صف بعرض الشاشة بمتغيّرات الثيم */
    var b = original;
    b.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;width:100%;" +
      "min-height:56px;padding:12px 14px;border-radius:16px;background:var(--card);color:var(--text);" +
      "border:1px solid var(--line);text-align:start;font-family:inherit;font-size:14.5px;font-weight:700;" +
      "cursor:pointer;margin-top:10px";
    /* ألوان الصف تتنقل من كارت الشاشة نفسها (فاتح/غامق) — مش لون مكتوب بإيد */
    b.setAttribute("data-tw-moved", "1");
    var ref = d.querySelector(".card") || d.querySelector(".dcard");
    if (ref) {
      var cs = getComputedStyle(ref);
      if (cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)") b.style.background = cs.backgroundColor;
      if (cs.borderTopColor) b.style.border = "1px solid " + cs.borderTopColor;
      if (cs.color) b.style.color = cs.color;
      if (cs.borderRadius && cs.borderRadius !== "0px") b.style.borderRadius = cs.borderRadius;
    }
    var tn = null;
    Array.prototype.forEach.call(b.childNodes, function (n) { if (!tn && n.nodeType === 3 && n.nodeValue.trim()) tn = n; });
    if (tn) tn.nodeValue = label + " ";
    return b;
  }
  function reflow() {
    var more = document.querySelector("#view-more");
    if (more) {
      var dest = { "تلاوات كاملة": null, "استمع لاحقًا": null, "المسبحة": "#view-adhkar", "القبلة": "#view-qibla" };
      Array.prototype.forEach.call(more.querySelectorAll("button"), function (b) {
        var t = (b.textContent || "").replace(/\s+/g, " ").trim();
        for (var k in dest) {
          if (t.indexOf(k) === 0) {
            var d = dest[k] ? document.querySelector(dest[k]) : null;
            if (d && !d.contains(b)) {
              var nb = makeRow(d, k, b);
              d.appendChild(nb || b);
            } else if (!d && b.parentNode) b.parentNode.removeChild(b);
            break;
          }
        }
      });
    }
    var ml = more ? more.querySelector(".morelist") : null;
    if (ml) {
      var heads = ml.querySelectorAll(".secttl");
      var last = heads[heads.length - 1];
      if (last && last.textContent.indexOf("أمور أخرى") > -1) last.textContent = "المحتوى";
      var help = null, dupDate = null, appHead = null;
      Array.prototype.forEach.call(ml.querySelectorAll(".secttl"), function (h) {
        if (!appHead && h.textContent.replace(/\s+/g, " ").trim().indexOf("التطبيق") === 0) appHead = h;
      });
      Array.prototype.forEach.call(ml.querySelectorAll("button"), function (b) {
        var t = (b.textContent || "").replace(/\s+/g, " ").trim();
        if (t.indexOf("المساعدة والدعم") === 0) help = b;
        if (t.indexOf("محوّل التاريخ") === 0) dupDate = b;
      });
      if (dupDate && dupDate.parentNode) dupDate.parentNode.removeChild(dupDate);
      if (help && appHead && appHead.parentNode === ml) {
        var nxt = appHead.nextElementSibling;
        if (nxt) ml.insertBefore(help, nxt);
      }
    }
  }
  var ticking = false;
  function syncMoved() {
    Array.prototype.forEach.call(document.querySelectorAll("[data-tw-moved]"), function (b) {
      var v = b.closest(".view");
      var ref = v ? (v.querySelector(".card") || v.querySelector(".dcard")) : null;
      if (!ref) return;
      var cs = getComputedStyle(ref);
      if (cs.backgroundColor && cs.backgroundColor !== "rgba(0, 0, 0, 0)") b.style.background = cs.backgroundColor;
      if (cs.borderTopColor) b.style.border = "1px solid " + cs.borderTopColor;
      if (cs.color) b.style.color = cs.color;
    });
  }
  function apply() {
    if (ticking) return;
    ticking = true;
    setTimeout(function () { ticking = false; try { addHomeTile(); } catch (e) {} try { reflow(); } catch (e) {} try { syncMoved(); } catch (e) {} }, 60);
  }
  function boot() {
    window.__twV = "v18";
    apply();
    setTimeout(apply, 800);
    setTimeout(apply, 2500);
    setTimeout(apply, 6000);
    document.addEventListener("click", function () { setTimeout(apply, 400); }, true);
    var grid = document.querySelector("#view-home");
    if (grid && window.MutationObserver) {
      try { new MutationObserver(apply).observe(grid, { childList: true, subtree: true }); } catch (e) {}
    }
  }
  boot();
  }
  function ready(){
    if (!window.AX_TAWASHIH) { setTimeout(ready, 200); return; }
    if (!document.querySelector(".wrap")) { setTimeout(ready, 200); return; }
    start();
  }
  if (document.readyState === "complete") setTimeout(ready, 0);
  else window.addEventListener("load", function(){ setTimeout(ready, 0); });
})();
