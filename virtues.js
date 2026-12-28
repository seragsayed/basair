/* ============================================================================
   virtues.js — بند ١٥١: «فضائل السور»
   صفحة في «المزيد» بتعرض أحاديث فضائل السور منقولة حرفيًا (virtues-data.js)
   مع حكم المحدّث والمصدر ورقمه والتخريج ورابط كل حديث.
   ========================================================================== */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, h) { var d = document.createElement(t); if (c) d.className = c; if (h != null) d.innerHTML = h; return d; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function css() {
    if ($("vf2Css")) return;
    var st = document.createElement("style");
    st.id = "vf2Css";
    st.textContent =
      "#view-virtues .fv-note{margin:10px 14px 4px;padding:10px 12px;border-radius:12px;font-size:12.5px;line-height:1.7;" +
      "border:1px solid rgba(10,92,97,.25);background:rgba(10,92,97,.06)}" +
      "#view-virtues .fv-card{margin:10px 14px;padding:12px 14px;border-radius:14px;border:1px solid rgba(10,92,97,.18);" +
      "background:var(--card,#fff)}" +
      "#view-virtues .fv-h{display:flex;align-items:baseline;gap:8px;justify-content:space-between;margin-bottom:8px}" +
      "#view-virtues .fv-h b{font-size:15px}" +
      "#view-virtues .fv-ok{font-size:11px;padding:1px 8px;border-radius:999px;border:1px solid rgba(10,92,97,.35);background:rgba(10,92,97,.08)}" +
      "#view-virtues .fv-t{font-size:14.5px;line-height:2;margin:0 0 8px}" +
      "#view-virtues .fv-m{font-size:11.5px;line-height:1.9;opacity:.8}" +
      "#view-virtues .fv-src{display:inline-block;margin-top:6px;font-size:11.5px;opacity:.75;text-decoration:underline}";
    (document.head || document.documentElement).appendChild(st);
  }

  function build() {
    css();
    if ($("view-virtues")) return;
    var D = window.SURAH_FAZ;
    if (!D || !D.items || !D.items.length) return;
    var anchor = $("view-wudu") || $("view-companions") || $("view-tajweed") || document.querySelector(".view");
    if (!anchor) return;

    var view = el("div", "view");
    view.id = "view-virtues";

    var head = el("div", "v2-phead");
    head.innerHTML =
      '<button class="v2-back" id="fvBack" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<b>' + esc(D.title) + '</b><span class="v2-ncnt">' + D.items.length + ' أحاديث</span>';
    view.appendChild(head);
    view.appendChild(el("div", "fv-note", esc(D.note)));

    D.items.forEach(function (it) {
      var c = el("article", "fv-card");
      c.appendChild(el("div", "fv-h", "<b>" + esc(it.s) + "</b><span class=\"fv-ok\">" + esc(it.h) + "</span>"));
      c.appendChild(el("p", "fv-t", esc(it.t)));
      var meta = "الراوي: " + it.raw + " · المحدّث: " + it.m + " · المصدر: " + it.src + " · الصفحة أو الرقم: " + it.no;
      if (it.tk) meta += " · التخريج: " + it.tk;
      c.appendChild(el("div", "fv-m", esc(meta)));
      var a = el("a", "fv-src", "المصدر");
      a.href = it.u; a.target = "_blank"; a.rel = "noopener";
      c.appendChild(a);
      view.appendChild(c);
    });

    anchor.parentNode.insertBefore(view, anchor.nextSibling);

    $("fvBack").addEventListener("click", function () {
      try { if (window.QR && QR.showView) return QR.showView("more"); } catch (e) { }
      var vs = document.querySelectorAll(".view");
      for (var i = 0; i < vs.length; i++) vs[i].classList.toggle("active", vs[i].id === "view-more");
      try { window.scrollTo(0, 0); } catch (e) { }
    });

    var more = document.querySelector("#view-more .morelist");
    if (more && !more.querySelector("[data-qr-virtues]")) {
      var btn = el("button");
      btn.setAttribute("data-qr-virtues", "1");
      btn.innerHTML = 'فضائل السور<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
      btn.addEventListener("click", function () {
        try { if (window.QR && QR.showView) return QR.showView("virtues"); } catch (e) { }
      });
      var wd = more.querySelector("[data-qr-wudu]");
      if (wd && wd.parentNode) wd.parentNode.insertBefore(btn, wd.nextSibling);
      else more.appendChild(btn);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
  setTimeout(build, 1200);
})();
