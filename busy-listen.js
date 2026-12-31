/* =========================================================================
   busy-listen.js — بند ٦٤: «اسمع وأنت مشغول»
   بياخد أقصر القصص الصوتية الظاهرة، يضيفها لقائمة «استمع لاحقًا»، ويشغّل
   القائمة على طول — مناسب للمشي/القيادة (مفيش شاشة تتفرج عليها).
   ========================================================================= */
(function () {
  "use strict";
  var MAX = 8, TRY = 16;

  function $(id) { return document.getElementById(id); }

  function rows() {
    var v = $("view-stories");
    if (!v) return [];
    return Array.prototype.slice.call(v.querySelectorAll(".trow"));
  }

  /* أرقام عربية-هندية ← لاتينية، عشان ترتيب المدة يشتغل */
  function toEn(s) {
    return String(s || "").replace(/[\u0660-\u0669]/g, function (d) {
      return String(d.charCodeAt(0) - 0x0660);
    });
  }

  function durOf(txt) {
    var m = /(\d+):(\d+)/.exec(toEn(txt));
    return m ? Number(m[1]) * 60 + Number(m[2]) : 1e9;
  }

  function qLen() {
    try {
      var o = JSON.parse(localStorage.getItem("qr_axq_v1") || "{}");
      return (o.queue || []).length;
    } catch (e) { return 0; }
  }

  function toast(m) { try { if (window.QR && QR.toast) QR.toast(m); } catch (e) { } }

  function addOf(row) {
    var bs = row.querySelectorAll("button");
    for (var i = 0; i < bs.length; i++) {
      if ((bs[i].textContent || "").trim() === "＋") return bs[i];
    }
    return null;
  }

  /* إضافة قصة: زر الصف لو موجود، وإلا ننده addItem مباشرة (الزر بيتحط بعد الرسم) */
  function addStory(r) {
    var b = r.querySelector(".ax-add") || addOf(r);
    if (b) { b.click(); return true; }
    if (window.AX && window.AX.add) {
      var id = r.getAttribute("data-story") || "";
      if (!id) return false;
      var before = qLen();
      try { window.AX.add({ k: "story", id: id }); } catch (e) { return false; }
      return qLen() > before;
    }
    return false;
  }

  function start() {
    var list = rows().filter(function (r) { return /صوت/.test(r.textContent || ""); });
    /* لو شاشة القصص لسه ما اترسمتش (بنفتح من الرئيسية) نفتحها ونستنى رسمها */
    if (!list.length && !(window.__blWait > 0)) {
      window.__blWait = 1;
      try { QR.showView("stories"); } catch (e) { }
      setTimeout(function () { window.__blWait = 0; start(); }, 700);
      return;
    }
    if (!list.length) { toast("لا توجد قصص صوتية ظاهرة الآن"); return; }
    list.sort(function (a, b) { return durOf(a.textContent) - durOf(b.textContent); });

    /* أزرار «＋» بتتحط بعد الرسم — بنطلبها ونستنى شوية قبل ما نحكم إن مفيش إضافة */
    if (!list[0].querySelector(".ax-add") && window.AX && window.AX.decorate) {
      try { window.AX.decorate(); } catch (e) { }
    }
    var ready = !!(window.AX || list[0].querySelector(".ax-add") || addOf(list[0]));
    if (!ready && !(window.__blT > 9)) {
      window.__blT = (window.__blT || 0) + 1;
      setTimeout(start, 400);
      return;
    }
    window.__blT = 0;

    var before = qLen(), added = 0;
    list.slice(0, TRY).forEach(function (r) {
      if (added >= MAX) return;
      if (!addStory(r)) return;
      added = qLen() - before;
    });

    toast(added ? ("أُضيفت " + added + " قصة — نشغّل القائمة") : "القائمة ممتلئة أو لا يوجد ما يُضاف");
    if (!added) return;

    setTimeout(function () {
      try { QR.showView("queue"); } catch (e) { }
      setTimeout(function () {
        var p = $("axQPlay");
        if (p) p.click();
      }, 600);
    }, 500);
  }

  function css() {
    if ($("busyCss")) return;
    var st = document.createElement("style");
    st.id = "busyCss";
    st.textContent =
      "#busyBtn{display:block;width:calc(100% - 28px);margin:10px 14px 4px;padding:12px;border-radius:14px;" +
      "border:1px solid rgba(46,154,144,.45);background:rgba(46,154,144,.14);color:inherit;font:inherit;" +
      "font-size:14px;font-weight:700;text-align:center}" +
      "#busyBtn small{display:block;font-weight:400;font-size:11px;opacity:.7;margin-top:4px}";
    (document.head || document.documentElement).appendChild(st);
  }

  function build() {
    var v = $("view-stories");
    if (!v || $("busyBtn")) return;
    css();
    var b = document.createElement("button");
    b.id = "busyBtn";
    b.type = "button";
    b.innerHTML = "اسمع وأنت مشغول<small>أقصر ثماني قصص صوتية متتابعة — للمشي أو القيادة</small>";
    b.addEventListener("click", start);
    v.insertBefore(b, v.firstChild);
  }

  setInterval(build, 2000);
  setTimeout(build, 1200);
  window.QR_BUSY = { start: start, durOf: durOf };
})();
