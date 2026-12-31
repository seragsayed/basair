/* ============================================================================
   companions.js — بند ٩٦: «قصص الصحابة»
   صفحة في «المزيد» بتعرض نبذة مختصرة عن صحابة النبي ﷺ.
   كل نبذة ملخّصة من ملخّص مقالة ويكيبيديا العربية لنفس الاسم، ولينك المصدر
   مكتوب تحت كل واحد — مفيش نص قرآني ولا حديث مكتوب هنا، ومفيش معلومة من غير مصدر.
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

  /* النبذ ملخّصة من ملخّص ويكيبيديا العربية لكل اسم (المصدر في آخر كل كارت) */
  var PEOPLE = [
    {
      n: "أبو بكر الصديق", l: "أول الخلفاء الراشدين",
      d: "عبد الله بن أبي قحافة، أول الخلفاء الراشدين، وصاحب النبي ﷺ ورفيقه في الهجرة إلى المدينة. لقّبه النبي ﷺ بالصدّيق لكثرة تصديقه إياه.",
      u: "https://ar.wikipedia.org/wiki/%D8%A3%D8%A8%D9%88_%D8%A8%D9%83%D8%B1_%D8%A7%D9%84%D8%B5%D8%AF%D9%8A%D9%82"
    },
    {
      n: "عمر بن الخطاب", l: "الفاروق",
      d: "أبو حفص عمر بن الخطاب العدوي، ثاني الخلفاء الراشدين، ومن كبار أصحاب النبي ﷺ. اشتُهر بعدله وإنصافه الناس من المظالم، وتولّى الخلافة بعد أبي بكر سنة 13هـ.",
      u: "https://ar.wikipedia.org/wiki/%D8%B9%D9%85%D8%B1_%D8%A8%D9%86_%D8%A7%D9%84%D8%AE%D8%B7%D8%A7%D8%A8"
    },
    {
      n: "عثمان بن عفان", l: "ذو النورين",
      d: "أبو عبد الله عثمان بن عفان الأموي، ثالث الخلفاء الراشدين، ومن السابقين إلى الإسلام. لُقّب بذي النورين لأنه تزوّج ابنتي النبي ﷺ: رقية ثم أم كلثوم.",
      u: "https://ar.wikipedia.org/wiki/%D8%B9%D8%AB%D9%85%D8%A7%D9%86_%D8%A8%D9%86_%D8%B9%D9%81%D8%A7%D9%86"
    },
    {
      n: "علي بن أبي طالب", l: "ابن عم النبي ﷺ",
      d: "أبو الحسن علي بن أبي طالب الهاشمي، ابن عم النبي ﷺ وزوج ابنته، ومن كتّاب الوحي، ورابع الخلفاء الراشدين.",
      u: "https://ar.wikipedia.org/wiki/%D8%B9%D9%84%D9%8A_%D8%A8%D9%86_%D8%A3%D8%A8%D9%8A_%D8%B7%D8%A7%D9%84%D8%A8"
    },
    {
      n: "بلال بن رباح", l: "مؤذّن النبي ﷺ",
      d: "بلال بن رباح، صحابي ومؤذّن النبي ﷺ ومولى أبي بكر. من السابقين إلى الإسلام، وعُذّب في مكة ليترك دينه فاشتراه أبو بكر وأعتقه، واختاره النبي ﷺ مؤذّنه الأول.",
      u: "https://ar.wikipedia.org/wiki/%D8%A8%D9%84%D8%A7%D9%84_%D8%A8%D9%86_%D8%B1%D8%A8%D8%A7%D8%AD"
    },
    {
      n: "خالد بن الوليد", l: "سيف الله المسلول",
      d: "أبو سليمان خالد بن الوليد المخزومي، صحابي وقائد عسكري، لقّبه النبي ﷺ بسيف الله المسلول. قاد جيوش المسلمين في حروب الردّة وفتح العراق والشام في عهد أبي بكر وعمر.",
      u: "https://ar.wikipedia.org/wiki/%D8%AE%D8%A7%D9%84%D8%AF_%D8%A8%D9%86_%D8%A7%D9%84%D9%88%D9%84%D9%8A%D8%AF"
    }
  ];

  function css() {
    if ($("cpCss")) return;
    var st = document.createElement("style");
    st.id = "cpCss";
    st.textContent =
      "#view-companions .cp-note{margin:10px 14px 4px;padding:10px 12px;border-radius:12px;font-size:12.5px;line-height:1.7;" +
      "border:1px solid rgba(10,92,97,.25);background:rgba(10,92,97,.06)}" +
      "#view-companions .cp-card{margin:10px 14px;padding:12px 14px;border-radius:14px;border:1px solid rgba(10,92,97,.18);" +
      "background:var(--card,#fff)}" +
      "#view-companions .cp-h{display:flex;align-items:baseline;gap:8px;justify-content:space-between;margin-bottom:6px}" +
      "#view-companions .cp-h b{font-size:15px}" +
      "#view-companions .cp-l{font-size:11px;padding:1px 8px;border-radius:999px;border:1px solid rgba(10,92,97,.35);" +
      "background:rgba(10,92,97,.08);white-space:nowrap}" +
      "#view-companions .cp-d{font-size:13.5px;line-height:1.85;opacity:.92}" +
      "#view-companions .cp-src{display:inline-block;margin-top:8px;font-size:11.5px;opacity:.75;text-decoration:underline}";
    (document.head || document.documentElement).appendChild(st);
  }

  function build() {
    css();
    if ($("view-companions")) return;
    var anchor = $("view-tajweed") || $("view-adhkar") || document.querySelector(".view");
    if (!anchor) return;

    var view = el("div", "view");
    view.id = "view-companions";

    var head = el("div", "v2-phead");
    head.innerHTML =
      '<button class="v2-back" id="cpBack" aria-label="رجوع"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button>' +
      '<b>قصص الصحابة</b><span class="v2-ncnt">6 من أصحاب النبي ﷺ</span>';
    view.appendChild(head);

    view.appendChild(el("div", "cp-note",
      "نبذة مختصرة عن كل صحابي، ملخّصة من مقالته في ويكيبيديا العربية ورابط المصدر أسفل كل واحد. " +
      "لا يوجد هنا نص قرآني ولا حديث."));

    PEOPLE.forEach(function (p) {
      var c = el("article", "cp-card");
      c.appendChild(el("div", "cp-h", "<b>" + esc(p.n) + '</b><span class="cp-l">' + esc(p.l) + "</span>"));
      c.appendChild(el("div", "cp-d", esc(p.d)));
      var a = el("a", "cp-src", "المصدر: ويكيبيديا العربية");
      a.href = p.u;
      a.target = "_blank";
      a.rel = "noopener";
      c.appendChild(a);
      view.appendChild(c);
    });

    anchor.parentNode.insertBefore(view, anchor.nextSibling);

    $("cpBack").addEventListener("click", function () {
      try { if (window.QR && QR.showView) return QR.showView("more"); } catch (e) { }
      var vs = document.querySelectorAll(".view");
      for (var i = 0; i < vs.length; i++) vs[i].classList.toggle("active", vs[i].id === "view-more");
      try { window.scrollTo(0, 0); } catch (e) { }
    });

    /* سطر في «المزيد» */
    var more = document.querySelector("#view-more .morelist");
    if (more && !more.querySelector("[data-qr-companions]")) {
      var btn = el("button");
      btn.setAttribute("data-qr-companions", "1");
      btn.innerHTML = 'قصص الصحابة<span class="chev"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></span>';
      btn.addEventListener("click", function () {
        try { if (window.QR && QR.showView) return QR.showView("companions"); } catch (e) { }
      });
      var tj = more.querySelector("[data-qr-tajweed]");
      if (tj && tj.parentNode) tj.parentNode.insertBefore(btn, tj.nextSibling);
      else more.appendChild(btn);
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build);
  else build();
  setTimeout(build, 1200);
})();
