/* =========================================================================
   busy-listen.js — بند ٦٤: «اسمع وأنت مشغول»
   بياخد أقصر القصص الصوتية الظاهرة، يضيفها لقائمة «استمع لاحقاً»، ويشغّل
   القائمة على طول — مناسب للمشي/القيادة (مفيش شاشة تتفرج عليها).
   ========================================================================= */
(function () {
  "use strict";
  var MAX = 8;

  function $(id) { return document.getElementById(id); }

  function rows() {
    var v = $("view-stories");
    if (!v) return [];
    return Array.prototype.slice.call(v.querySelectorAll(".trow"));
  }

  function durOf(txt) {
    var m = /(\d+):(\d+)/.exec(txt || "");
    return m ? Number(m[1]) * 60 + Number(m[2]) : 1e9;
  }

  function toast(m) { try { if (window.QR && QR.toast) QR.toast(m); } catch (e) { } }

  function start() {
    var list = rows().filter(function (r) { return /صوت/.test(r.textContent || ""); });
    if (!list.length) { toast("مفيش قصص صوتية ظاهرة دلوقتي"); return; }
    list.sort(function (a, b) { return durOf(a.textContent) - durOf(b.textContent); });
    var pick = list.slice(0, MAX), added = 0;
    pick.forEach(function (r) {
      var bs = r.querySelectorAll("button");
      for (var i = 0; i < bs.length; i++) {
        if ((bs[i].textContent || "").trim() === "＋") { bs[i].click(); added++; break; }
      }
    });
    toast(added ? ("اتضاف " + added + " قصة — بنشغّل القائمة") : "مقدرتش أضيف حاجة");
    setTimeout(function () {
      try { QR.showView("queue"); } catch (e) { }
      setTimeout(function () {
        var p = $("axQPlay");
        if (p) p.click();
      }, 600);
    }, 700);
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
    b.innerHTML = "اسمع وأنت مشغول<small>أقصر ٨ قصص صوتية ورا بعض — للمشي أو السواقة</small>";
    b.addEventListener("click", start);
    v.insertBefore(b, v.firstChild);
  }

  setInterval(build, 2000);
  setTimeout(build, 1200);
  window.QR_BUSY = { start: start };
})();
