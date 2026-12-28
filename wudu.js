/* ============================================================================
   wudu.js — بند ١٤٣: «الوضوء والصلاة»
   صفحة في «المزيد» بتعرض نص الفتوى الرسمية حرفيًا (wudu-data.js).
   مفيش أي صياغة من عندنا: النص منقول حرفيًا مع رابط المصدر تحت.
   ========================================================================== */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function el(t, c, h) {
    var d = document.createElement(t);
    if (c) d.className = c;
    if (h != null) d.innerHTML = h;
    return d;
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function css() {
    if ($("wdCss")) return;
    var st = document.createElement("style");
    st.id = "wdCss";
    st.textContent =
      "#view-wudu .wd-note{margin:10px 14px 4px;padding:10px 12px;border-radius:12px;font-size:12.5px;line-height:1.7;" +
      "border:1px solid rgba(10,92,97,.25);background:rgba(10,92,97,.06)}" +
      "#view-wudu .wd-card{margin:10px 14px 16px;padding:12px 14px;border-radius:14px;border:1px solid rgba(10,92,97,.18);" +
      "background:var(--card,#fff)}" +
      "#view-wudu .wd-p{font-size:14px;line-height:2;margin:0 0 12px;text-align:justify}" +
      "#view-wudu .wd-p:last-child{margin-bottom:0}" +
      "#view-wudu .wd-src{display:inline-block;margin-top:4px;font-size:11.5px;opacity:.75;text-decoration:underline}";
    (document.head || document.documentElement).appendChild(st);
  }

  function build() {
    css();
    if ($("view-wudu")) return;
    var D = window.WUDU;
    if (!D || !D.paras || !D.paras.length) return;
    var anchor = $("view-companions") || $("view-tajweed") || $("view-adhkar") || document.querySelector(".view");
    if (!anchor) return;

    var view = el("div", "view");
    view.id = "view-wudu";

    var head = el("div", "v2-phead");
    head.innerHTML =
      '<button class="v2-back" id="wdBack" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<b>' + esc(D.title) + '</b><span class="v2-ncnt">من فتاوى ابن باز</span>';
    view.appendChild(head);

    view.appendChild(el("div", "wd-note",
      "النص ده منقول حرفيًا من فتوى رسمية على الموقع الرسمي لسماحة الشيخ عبد العزيز بن باز رحمه الله، " +
      "من غير أي تعديل ولا صياغة. رابط الفتوى تحت."));

    var card = el("article", "wd-card");
    D.paras.forEach(function (p) { card.appendChild(el("p", "wd-p", esc(p))); });
    var a = el("a", "wd-src", "المصدر: binbaz.org.sa/fatwas/4022");
    a.href = D.src; a.target = "_blank"; a.rel = "noopener";
    card.appendChild(a);
    view.appendChild(card);

    anchor.parentNode.insertBefore(view, anchor.nextSibling);

    $("wdBack").addEventListener("click", function () {
      try { if (window.QR && QR.showView) return QR.showView("more"); } catch (e) { }
      var vs = document.querySelectorAll(".view");
      for (var i = 0; i < vs.length; i++) vs[i].classList.toggle("active", vs[i].id === "view-more");
      try { window.scrollTo(0, 0); } catch (e) { }
    });

    var more = document.querySelector("#view-more .morelist");
    if (more && !more.querySelector("[data-qr-wudu]")) {
      var btn = el("button");
      btn.setAttribute("data-qr-wudu", "1");
      btn.innerHTML = 'الوضوء والصلاة<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
      btn.addEventListener("click", function () {
        try { if (window.QR && QR.showView) return QR.showView("wudu"); } catch (e) { }
      });
      var cp = more.querySelector("[data-qr-companions]");
      if (cp && cp.parentNode) cp.parentNode.insertBefore(btn, cp.nextSibling);
      else more.appendChild(btn);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
  setTimeout(build, 1200);
})();
